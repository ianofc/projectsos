import { createProject, toggleGateCriterion, seedMockUser, getProjectDetail } from "../features/projects/actions";
import { pool } from "../lib/db";

// Helper to format console output
function logTest(name: string, status: "PASS" | "FAIL", details?: string) {
  const symbol = status === "PASS" ? "✅" : "❌";
  const color = status === "PASS" ? "\x1b[32m" : "\x1b[31m";
  const reset = "\x1b[0m";
  console.log(`${symbol} ${color}[${status}] ${name}${reset}${details ? ` - ${details}` : ""}`);
}

async function runTests() {
  console.log("=== INICIANDO SUÍTE DE TESTES: QA HOSTIL ===\n");
  
  // Set up connection credentials for local environment
  process.env.NODE_ENV = "test";

  // Pre-seed mock user
  try {
    await seedMockUser();
    logTest("Setup - Seed de Usuário Mock", "PASS");
  } catch (error: any) {
    logTest("Setup - Seed de Usuário Mock", "FAIL", error.message);
    process.exit(1);
  }

  // Define global test state variables
  let testProjectId: string = "";

  // ==========================================
  // SCENARIO 1: Campos Vazios (Empty Inputs)
  // ==========================================
  try {
    await createProject({ name: "", description: "", idea: "Minha ideia legal" });
    logTest("Cenário 1: Nome do projeto vazio", "FAIL", "Deveria ter lançado erro de nome vazio.");
  } catch (error: any) {
    if (error.message.includes("O nome do projeto não pode ser vazio.")) {
      logTest("Cenário 1: Nome do projeto vazio", "PASS");
    } else {
      logTest("Cenário 1: Nome do projeto vazio", "FAIL", `Erro inesperado: ${error.message}`);
    }
  }

  try {
    await createProject({ name: "Projeto Vazio", description: "", idea: "" });
    logTest("Cenário 1: Ideia do projeto vazia", "FAIL", "Deveria ter lançado erro de ideia vazia.");
  } catch (error: any) {
    if (error.message.includes("A ideia do projeto não pode ser vazia.")) {
      logTest("Cenário 1: Ideia do projeto vazia", "PASS");
    } else {
      logTest("Cenário 1: Ideia do projeto vazia", "FAIL", `Erro inesperado: ${error.message}`);
    }
  }

  // ==========================================
  // SCENARIO 2: Inputs Inválidos (Script/HTML Injections)
  // ==========================================
  try {
    const res = await createProject({
      name: "<b>Projeto Seguro</b><script>alert(1)</script>",
      description: "Uma descrição <br> com tags",
      idea: "<p>Esta é a ideia principal sem scripts.</p><iframe src='x'></iframe>",
    });
    
    if (res && res.success && res.project) {
      const p = res.project;
      const cleanName = "Projeto Seguro";
      const cleanDesc = "Uma descrição  com tags";
      const cleanIdea = "Esta é a ideia principal sem scripts.";

      if (p.name === cleanName && p.description === cleanDesc && p.idea === cleanIdea) {
        logTest("Cenário 2: Sanitização de tags HTML/Script", "PASS");
        testProjectId = p.id; // Store this valid ID for later tests
      } else {
        logTest("Cenário 2: Sanitização de tags HTML/Script", "FAIL", `Obteve valores incorretos: Name='${p.name}', Desc='${p.description}', Idea='${p.idea}'`);
      }
    }
  } catch (error: any) {
    logTest("Cenário 2: Sanitização de tags HTML/Script", "FAIL", error.message);
  }

  // ==========================================
  // SCENARIO 3: Valores Extremos (Boundary limits)
  // ==========================================
  try {
    await createProject({ name: "a".repeat(101), description: "", idea: "Ideia" });
    logTest("Cenário 3: Nome estourando limite (>100)", "FAIL", "Deveria ter falhado com nome muito longo.");
  } catch (error: any) {
    if (error.message.includes("O nome do projeto deve ter no máximo 100 caracteres.")) {
      logTest("Cenário 3: Nome estourando limite (>100)", "PASS");
    } else {
      logTest("Cenário 3: Nome estourando limite (>100)", "FAIL", error.message);
    }
  }

  try {
    await createProject({ name: "Projeto", description: "a".repeat(1001), idea: "Ideia" });
    logTest("Cenário 3: Descrição estourando limite (>1000)", "FAIL", "Deveria ter falhado com descrição muito longa.");
  } catch (error: any) {
    if (error.message.includes("A descrição deve ter no máximo 1000 caracteres.")) {
      logTest("Cenário 3: Descrição estourando limite (>1000)", "PASS");
    } else {
      logTest("Cenário 3: Descrição estourando limite (>1000)", "FAIL", error.message);
    }
  }

  try {
    await createProject({ name: "Projeto", description: "", idea: "a".repeat(50001) });
    logTest("Cenário 3: Ideia estourando limite (>50.000)", "FAIL", "Deveria ter falhado com ideia muito longa.");
  } catch (error: any) {
    if (error.message.includes("A descrição da ideia deve ter no máximo 50.000 caracteres.")) {
      logTest("Cenário 3: Ideia estourando limite (>50.000)", "PASS");
    } else {
      logTest("Cenário 3: Ideia estourando limite (>50.000)", "FAIL", error.message);
    }
  }

  // ==========================================
  // SCENARIO 4: Sessão Expirada / Falha de Autenticação
  // ==========================================
  try {
    await createProject({
      name: "Projeto",
      description: "",
      idea: "Ideia",
      simulateSessionExpired: true,
    });
    logTest("Cenário 4: Sessão Expirada", "FAIL", "Deveria ter impedido a inserção.");
  } catch (error: any) {
    if (error.message.includes("Sessão expirada. Faça login novamente para prosseguir.")) {
      logTest("Cenário 4: Sessão Expirada", "PASS");
    } else {
      logTest("Cenário 4: Sessão Expirada", "FAIL", error.message);
    }
  }

  // ==========================================
  // SCENARIO 5: Falha de API/Banco de Dados
  // ==========================================
  try {
    await createProject({
      name: "Projeto",
      description: "",
      idea: "Ideia",
      simulateApiFailure: true,
    });
    logTest("Cenário 5: Tratamento de Queda do Banco/API", "FAIL", "Deveria ter retornado erro controlado.");
  } catch (error: any) {
    if (error.message.includes("Erro de conexão interno do banco de dados (Simulado).")) {
      logTest("Cenário 5: Tratamento de Queda do Banco/API", "PASS");
    } else {
      logTest("Cenário 5: Tratamento de Queda do Banco/API", "FAIL", error.message);
    }
  }

  // ==========================================
  // SCENARIO 6: Cliques Repetidos / Requisições Duplicadas (Concorrência)
  // ==========================================
  try {
    const payload = {
      name: `Projeto Único ${Date.now()}`,
      description: "Prevenir clicks múltiplos",
      idea: "Disparo simultâneo de requisição.",
    };

    // Execute multiple inserts concurrently to simulate double click/repeated calls
    const results = await Promise.allSettled([
      createProject(payload),
      createProject(payload),
    ]);

    const succeeded = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");

    // Assert that one succeeded and the other was blocked as duplicate
    if (succeeded.length === 1 && rejected.length === 1) {
      const errorMsg = (rejected[0] as PromiseRejectedResult).reason.message;
      if (errorMsg.includes("Projeto duplicado detectado")) {
        logTest("Cenário 6: Prevenção de cliques repetidos / dupla requisição", "PASS");
      } else {
        logTest("Cenário 6: Prevenção de cliques repetidos / dupla requisição", "FAIL", `Erro inesperado: ${errorMsg}`);
      }
    } else {
      logTest(
        "Cenário 6: Prevenção de cliques repetidos / dupla requisição",
        "FAIL",
        `Resultados inesperados: Sucesso=${succeeded.length}, Falhas=${rejected.length}`
      );
    }
  } catch (error: any) {
    logTest("Cenário 6: Prevenção de cliques repetidos / dupla requisição", "FAIL", error.message);
  }

  // ==========================================
  // SCENARIO 7: Concorrência "Duas Abas" (State conflict)
  // ==========================================
  if (testProjectId) {
    try {
      // Simulate two tabs trying to toggle a gate criterion at the exact same millisecond
      const testCriterion = "Problema definido claramente";
      
      const results = await Promise.allSettled([
        toggleGateCriterion(testProjectId, "THINKING", testCriterion, true),
        toggleGateCriterion(testProjectId, "THINKING", testCriterion, true),
      ]);

      const failedCount = results.filter((r) => r.status === "rejected").length;
      const passedCount = results.filter((r) => r.status === "fulfilled").length;

      // Both should have either passed successfully (idempotent result) or one succeeded and one transaction handled correctly.
      // In PostgreSQL transactions, they will commit sequentially. Both should finish without deadlocking.
      if (failedCount === 0 && passedCount === 2) {
        logTest("Cenário 7: Duas abas marcando critério ao mesmo tempo (Sem Deadlock)", "PASS");
      } else {
        logTest(
          "Cenário 7: Duas abas marcando critério ao mesmo tempo (Sem Deadlock)",
          "FAIL",
          `Houve rejeição de query por concorrência. Passaram: ${passedCount}, Falharam: ${failedCount}`
        );
      }

      // Verify final gate status
      const detail = await getProjectDetail(testProjectId);
      const gate = detail?.gates.find((g) => g.phase_name === "THINKING");
      if (gate && gate.criteria[testCriterion] === true) {
        logTest("Cenário 7: Estado final consistente", "PASS");
      } else {
        logTest("Cenário 7: Estado final consistente", "FAIL", "O valor no banco não terminou como verdadeiro.");
      }
    } catch (error: any) {
      logTest("Cenário 7: Duas abas marcando critério ao mesmo tempo", "FAIL", error.message);
    }
  } else {
    logTest("Cenário 7: Concorrência Duas Abas", "FAIL", "Pulado porque o ID do projeto de teste não foi criado.");
  }

  // Close PostgreSQL connections cleanly
  await pool.end();
  console.log("\n=== FIM DA SUÍTE DE TESTES: QA HOSTIL ===");
}

runTests().catch(async (e) => {
  console.error("Test execution failed catastrophically:", e);
  await pool.end();
  process.exit(1);
});
