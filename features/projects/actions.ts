"use server";

import { query, pool } from "@/lib/db";
import { getInitialCriteria } from "@/core/workflow/gates-data";
import { Project, ProjectPhase, Gate } from "@/core/workflow/types";

const MOCK_USER_ID = "00000000-0000-0000-0000-000000000000";

// Ensure mock user exists in the database
export async function seedMockUser() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    
    // 1. Insert into auth.users (simulate Supabase Auth user)
    await client.query(`
      INSERT INTO auth.users (id, email, raw_user_meta_data)
      VALUES ($1, $2, $3)
      ON CONFLICT (email) DO NOTHING
    `, [MOCK_USER_ID, "ian@example.com", JSON.stringify({ full_name: "Ian Santos" })]);

    // 2. Insert into public.profiles
    await client.query(`
      INSERT INTO public.profiles (id, full_name, role)
      VALUES ($1, $2, $3)
      ON CONFLICT (id) DO NOTHING
    `, [MOCK_USER_ID, "Ian Santos", "user"]);

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Error seeding mock user:", error);
    throw new Error("Falha ao inicializar perfil de usuário mock.");
  } finally {
    client.release();
  }
}

// Simple HTML/Script tag sanitation helper
function sanitize(input: string): string {
  return input
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "") // Strip script tag and contents
    .replace(/<iframe[^>]*>[\s\S]*?<\/iframe>/gi, "") // Strip iframe tag and contents
    .replace(/<[^>]*>/g, "")                         // Strip all other HTML tags
    .trim();
}

// Server Action to create a new project
export async function createProject(formData: {
  name: string;
  description: string;
  idea: string;
  simulateSessionExpired?: boolean;
  simulateApiFailure?: boolean;
}) {
  // Scenario: Hostile QA - Simulated API / DB Connection Failure
  if (formData.simulateApiFailure) {
    throw new Error("Erro de conexão interno do banco de dados (Simulado).");
  }

  // Scenario: Hostile QA - Session Expired / Missing auth
  if (formData.simulateSessionExpired) {
    throw new Error("Sessão expirada. Faça login novamente para prosseguir.");
  }

  // Ensure mock user exists before doing database tasks
  await seedMockUser();

  const name = sanitize(formData.name || "");
  const description = sanitize(formData.description || "");
  const idea = sanitize(formData.idea || "");

  // Scenario: Hostile QA - Empty inputs
  if (!name) {
    throw new Error("O nome do projeto não pode ser vazio.");
  }
  if (!idea) {
    throw new Error("A ideia do projeto não pode ser vazia.");
  }

  // Scenario: Hostile QA - Extreme values / Inputs invalidly large
  if (name.length > 100) {
    throw new Error("O nome do projeto deve ter no máximo 100 caracteres.");
  }
  if (description.length > 1000) {
    throw new Error("A descrição deve ter no máximo 1000 caracteres.");
  }
  if (idea.length > 50000) {
    throw new Error("A descrição da ideia deve ter no máximo 50.000 caracteres.");
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Scenario: Hostile QA - Duplicate request prevention (Idempotency check)
    // If a project with the same name, idea and user was created in the last 10 seconds, block it
    const duplicateCheck = await client.query(`
      SELECT id FROM public.projects 
      WHERE user_id = $1 AND name = $2 AND idea = $3 AND created_at > now() - interval '10 seconds'
      LIMIT 1
    `, [MOCK_USER_ID, name, idea]);

    if (duplicateCheck.rowCount && duplicateCheck.rowCount > 0) {
      throw new Error("Projeto duplicado detectado. Por favor, aguarde alguns instantes.");
    }

    // 1. Insert Project (initial state is THINKING)
    const projectRes = await client.query(`
      INSERT INTO public.projects (user_id, name, description, idea, current_phase, current_state)
      VALUES ($1, $2, $3, $4, 'THINKING', 'THINKING')
      RETURNING *
    `, [MOCK_USER_ID, name, description, idea]);
    const project: Project = projectRes.rows[0];

    // 2. Initialize the 5 lifecycle phases
    const phases: { name: string; status: string; progress: number; start: any }[] = [
      { name: "THINKING", status: "IN_PROGRESS", progress: 0, start: new Date() },
      { name: "CREATING", status: "NOT_STARTED", progress: 0, start: null },
      { name: "DOCUMENTING", status: "NOT_STARTED", progress: 0, start: null },
      { name: "PUBLISHING", status: "NOT_STARTED", progress: 0, start: null },
      { name: "GROWING", status: "NOT_STARTED", progress: 0, start: null },
    ];

    for (const phase of phases) {
      await client.query(`
        INSERT INTO public.project_phases (project_id, phase_name, progress, status, start_date)
        VALUES ($1, $2, $3, $4, $5)
      `, [project.id, phase.name, phase.progress, phase.status, phase.start]);
    }

    // 3. Create the Gate criteria for the active phase (THINKING)
    const initialCriteria = getInitialCriteria("THINKING");
    await client.query(`
      INSERT INTO public.gates (project_id, phase_name, is_passed, criteria)
      VALUES ($1, 'THINKING', false, $2)
    `, [project.id, JSON.stringify(initialCriteria)]);

    await client.query("COMMIT");
    return { success: true, project };
  } catch (error: any) {
    await client.query("ROLLBACK");
    console.error("Error creating project:", error);
    throw new Error(error.message || "Erro desconhecido ao criar projeto.");
  } finally {
    client.release();
  }
}

// Server Action to list all projects
export async function listProjects() {
  await seedMockUser();
  const res = await query(`
    SELECT * FROM public.projects 
    WHERE user_id = $1 
    ORDER BY created_at DESC
  `, [MOCK_USER_ID]);
  return res.rows as Project[];
}

// Server Action to get project details, phases and active gate
export async function getProjectDetail(id: string) {
  // Hostile QA - validate UUID format
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!id || !uuidRegex.test(id)) {
    throw new Error("ID de projeto inválido.");
  }

  await seedMockUser();

  const projectRes = await query("SELECT * FROM public.projects WHERE id = $1 AND user_id = $2", [id, MOCK_USER_ID]);
  if (!projectRes.rowCount || projectRes.rowCount === 0) {
    return null;
  }

  const phasesRes = await query("SELECT * FROM public.project_phases WHERE project_id = $1 ORDER BY created_at ASC", [id]);
  const gatesRes = await query("SELECT * FROM public.gates WHERE project_id = $1", [id]);

  return {
    project: projectRes.rows[0] as Project,
    phases: phasesRes.rows as ProjectPhase[],
    gates: gatesRes.rows as Gate[],
  };
}

// Server Action to toggle a checklist item in a gate
export async function toggleGateCriterion(projectId: string, phaseName: string, criterion: string, value: boolean) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Fetch the gate row
    const gateRes = await client.query(`
      SELECT id, criteria FROM public.gates 
      WHERE project_id = $1 AND phase_name = $2
    `, [projectId, phaseName]);

    if (!gateRes.rowCount || gateRes.rowCount === 0) {
      throw new Error("Gate correspondente não encontrado no banco de dados.");
    }

    const gate = gateRes.rows[0];
    const criteria = gate.criteria as Record<string, boolean>;

    if (!(criterion in criteria)) {
      throw new Error(`Critério '${criterion}' não faz parte desse gate.`);
    }

    // Toggle the value
    criteria[criterion] = value;

    // Check if all criteria are met
    const allPassed = Object.values(criteria).every((v) => v === true);

    await client.query(`
      UPDATE public.gates 
      SET criteria = $1, is_passed = $2, passed_at = $3
      WHERE id = $4
    `, [
      JSON.stringify(criteria),
      allPassed,
      allPassed ? new Date() : null,
      gate.id,
    ]);

    // If gate is passed, update project state to APPROVED for that phase
    if (allPassed) {
      await client.query(`
        UPDATE public.projects 
        SET current_state = $1 
        WHERE id = $2
      `, [`${phaseName}_APPROVED`, projectId]);

      await client.query(`
        UPDATE public.project_phases 
        SET status = 'COMPLETED', progress = 100, end_date = now()
        WHERE project_id = $1 AND phase_name = $2
      `, [projectId, phaseName]);
    } else {
      // If unchecked, set back to normal phase state
      await client.query(`
        UPDATE public.projects 
        SET current_state = $1 
        WHERE id = $2
      `, [phaseName, projectId]);

      await client.query(`
        UPDATE public.project_phases 
        SET status = 'IN_PROGRESS', progress = 50, end_date = null
        WHERE project_id = $1 AND phase_name = $2
      `, [projectId, phaseName]);
    }

    await client.query("COMMIT");
    return { success: true };
  } catch (error: any) {
    await client.query("ROLLBACK");
    console.error("Error toggling gate criterion:", error);
    throw new Error(error.message || "Falha ao atualizar critério de gate.");
  } finally {
    client.release();
  }
}
