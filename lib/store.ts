"use client";

import type {
  Project,
  Task,
  Gate,
  Artifact,
  Decision,
  Deployment,
  PortfolioCase,
  CareerApplication,
  Phase,
  ProjectState,
  GateCriterion,
} from "./types";
import { GATE_CRITERIA, PHASE_ORDER } from "./types";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function uuid(): string {
  return crypto.randomUUID();
}

function now(): string {
  return new Date().toISOString();
}

function load<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

// ─── Keys ────────────────────────────────────────────────────────────────────

const KEYS = {
  projects: "ios_projects",
  tasks: (pid: string) => `ios_tasks_${pid}`,
  gates: (pid: string) => `ios_gates_${pid}`,
  artifacts: (pid: string) => `ios_artifacts_${pid}`,
  decisions: (pid: string) => `ios_decisions_${pid}`,
  deployments: (pid: string) => `ios_deployments_${pid}`,
  portfolio: (pid: string) => `ios_portfolio_${pid}`,
  career: "ios_career",
};

// ─── Projects ────────────────────────────────────────────────────────────────

export function getProjects(): Project[] {
  return load<Project[]>(KEYS.projects, []);
}

export function getProject(id: string): Project | undefined {
  return getProjects().find((p) => p.id === id);
}

export function createProject(data: {
  name: string;
  description: string;
  idea: string;
}): Project {
  const project: Project = {
    id: uuid(),
    name: data.name,
    description: data.description,
    idea: data.idea,
    currentPhase: "THINKING",
    currentState: "DRAFT",
    projectContext: {},
    createdAt: now(),
    updatedAt: now(),
  };

  const projects = getProjects();
  projects.unshift(project);
  save(KEYS.projects, projects);

  // Create gates for all phases
  const gates: Gate[] = PHASE_ORDER.map((phase) => ({
    id: uuid(),
    projectId: project.id,
    phaseName: phase,
    isPassed: false,
    criteria: GATE_CRITERIA[phase].map((label, i) => ({
      id: `${phase}_${i}`,
      label,
      completed: false,
    })),
  }));
  save(KEYS.gates(project.id), gates);

  return project;
}

export function updateProject(
  id: string,
  updates: Partial<Omit<Project, "id" | "createdAt">>
): Project {
  const projects = getProjects();
  const idx = projects.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error(`Project ${id} not found`);
  const updated = { ...projects[idx], ...updates, updatedAt: now() };
  projects[idx] = updated;
  save(KEYS.projects, projects);
  return updated;
}

export function deleteProject(id: string): void {
  const projects = getProjects().filter((p) => p.id !== id);
  save(KEYS.projects, projects);
  // Clean up all related data
  for (const key of [
    KEYS.tasks(id),
    KEYS.gates(id),
    KEYS.artifacts(id),
    KEYS.decisions(id),
    KEYS.deployments(id),
    KEYS.portfolio(id),
  ]) {
    localStorage.removeItem(key);
  }
}

export function advanceProjectPhase(id: string): Project {
  const project = getProject(id);
  if (!project) throw new Error(`Project ${id} not found`);

  const currentIdx = PHASE_ORDER.indexOf(project.currentPhase);
  if (currentIdx === PHASE_ORDER.length - 1) {
    return updateProject(id, { currentState: "COMPLETED" });
  }

  const nextPhase = PHASE_ORDER[currentIdx + 1];
  const stateMap: Record<Phase, ProjectState> = {
    THINKING: "THINKING_APPROVED",
    CREATING: "CREATING_APPROVED",
    DOCUMENTING: "DOCUMENTING_APPROVED",
    PUBLISHING: "PUBLISHED",
    GROWING: "COMPLETED",
  };

  return updateProject(id, {
    currentPhase: nextPhase,
    currentState: stateMap[project.currentPhase],
  });
}

// ─── Gates ───────────────────────────────────────────────────────────────────

export function getGates(projectId: string): Gate[] {
  return load<Gate[]>(KEYS.gates(projectId), []);
}

export function getGate(projectId: string, phase: Phase): Gate | undefined {
  return getGates(projectId).find((g) => g.phaseName === phase);
}

export function toggleGateCriterion(
  projectId: string,
  phase: Phase,
  criterionId: string
): Gate {
  const gates = getGates(projectId);
  const gateIdx = gates.findIndex((g) => g.phaseName === phase);
  if (gateIdx === -1) throw new Error("Gate not found");

  const gate = gates[gateIdx];
  gate.criteria = gate.criteria.map((c) =>
    c.id === criterionId ? { ...c, completed: !c.completed } : c
  );
  gates[gateIdx] = gate;
  save(KEYS.gates(projectId), gates);
  return gate;
}

export function approveGate(projectId: string, phase: Phase): Gate {
  const gates = getGates(projectId);
  const gateIdx = gates.findIndex((g) => g.phaseName === phase);
  if (gateIdx === -1) throw new Error("Gate not found");

  gates[gateIdx] = {
    ...gates[gateIdx],
    isPassed: true,
    passedAt: now(),
    criteria: gates[gateIdx].criteria.map((c) => ({ ...c, completed: true })),
  };
  save(KEYS.gates(projectId), gates);
  return gates[gateIdx];
}

// ─── Tasks ───────────────────────────────────────────────────────────────────

export function getTasks(projectId: string): Task[] {
  return load<Task[]>(KEYS.tasks(projectId), []);
}

export function createTask(
  projectId: string,
  data: Pick<Task, "title" | "description" | "requirements" | "acceptanceCriteria" | "targetFiles">
): Task {
  const task: Task = {
    id: uuid(),
    projectId,
    title: data.title,
    description: data.description,
    status: "TODO",
    requirements: data.requirements ?? [],
    acceptanceCriteria: data.acceptanceCriteria ?? [],
    targetFiles: data.targetFiles ?? [],
    dependencies: [],
    createdAt: now(),
    updatedAt: now(),
  };
  const tasks = getTasks(projectId);
  tasks.push(task);
  save(KEYS.tasks(projectId), tasks);
  return task;
}

export function updateTask(
  projectId: string,
  taskId: string,
  updates: Partial<Omit<Task, "id" | "projectId" | "createdAt">>
): Task {
  const tasks = getTasks(projectId);
  const idx = tasks.findIndex((t) => t.id === taskId);
  if (idx === -1) throw new Error("Task not found");
  const updated = { ...tasks[idx], ...updates, updatedAt: now() };
  tasks[idx] = updated;
  save(KEYS.tasks(projectId), tasks);
  return updated;
}

export function deleteTask(projectId: string, taskId: string): void {
  const tasks = getTasks(projectId).filter((t) => t.id !== taskId);
  save(KEYS.tasks(projectId), tasks);
}

export function bulkCreateTasks(projectId: string, items: Pick<Task, "title" | "description" | "requirements" | "acceptanceCriteria" | "targetFiles">[]): Task[] {
  const tasks = getTasks(projectId);
  const created = items.map((data) => ({
    id: uuid(),
    projectId,
    title: data.title,
    description: data.description,
    status: "TODO" as const,
    requirements: data.requirements ?? [],
    acceptanceCriteria: data.acceptanceCriteria ?? [],
    targetFiles: data.targetFiles ?? [],
    dependencies: [],
    createdAt: now(),
    updatedAt: now(),
  }));
  save(KEYS.tasks(projectId), [...tasks, ...created]);
  return created;
}

// ─── Artifacts ───────────────────────────────────────────────────────────────

export function getArtifacts(projectId: string): Artifact[] {
  return load<Artifact[]>(KEYS.artifacts(projectId), []);
}

export function upsertArtifact(
  projectId: string,
  data: Pick<Artifact, "name" | "filePath" | "type" | "content">
): Artifact {
  const artifacts = getArtifacts(projectId);
  const existing = artifacts.findIndex((a) => a.filePath === data.filePath);
  if (existing !== -1) {
    const updated = { ...artifacts[existing], ...data, updatedAt: now() };
    artifacts[existing] = updated;
    save(KEYS.artifacts(projectId), artifacts);
    return updated;
  }
  const artifact: Artifact = {
    id: uuid(),
    projectId,
    ...data,
    createdAt: now(),
    updatedAt: now(),
  };
  artifacts.push(artifact);
  save(KEYS.artifacts(projectId), artifacts);
  return artifact;
}

export function deleteArtifact(projectId: string, artifactId: string): void {
  const artifacts = getArtifacts(projectId).filter((a) => a.id !== artifactId);
  save(KEYS.artifacts(projectId), artifacts);
}

// ─── Decisions ───────────────────────────────────────────────────────────────

export function getDecisions(projectId: string): Decision[] {
  return load<Decision[]>(KEYS.decisions(projectId), []);
}

export function createDecision(
  projectId: string,
  data: Omit<Decision, "id" | "projectId" | "createdAt">
): Decision {
  const decision: Decision = {
    id: uuid(),
    projectId,
    ...data,
    createdAt: now(),
  };
  const decisions = getDecisions(projectId);
  decisions.push(decision);
  save(KEYS.decisions(projectId), decisions);
  return decision;
}

// ─── Deployments ─────────────────────────────────────────────────────────────

export function getDeployments(projectId: string): Deployment[] {
  return load<Deployment[]>(KEYS.deployments(projectId), []);
}

export function createDeployment(
  projectId: string,
  provider: "COOLIFY" | "VERCEL"
): Deployment {
  const deployment: Deployment = {
    id: uuid(),
    projectId,
    providerName: provider,
    status: "PENDING",
    createdAt: now(),
  };
  const deployments = getDeployments(projectId);
  deployments.unshift(deployment);
  save(KEYS.deployments(projectId), deployments);
  return deployment;
}

export function updateDeployment(
  projectId: string,
  deploymentId: string,
  updates: Partial<Deployment>
): Deployment {
  const deployments = getDeployments(projectId);
  const idx = deployments.findIndex((d) => d.id === deploymentId);
  if (idx === -1) throw new Error("Deployment not found");
  const updated = { ...deployments[idx], ...updates };
  deployments[idx] = updated;
  save(KEYS.deployments(projectId), deployments);
  return updated;
}

// ─── Portfolio ───────────────────────────────────────────────────────────────

export function getPortfolioCase(projectId: string): PortfolioCase | null {
  return load<PortfolioCase | null>(KEYS.portfolio(projectId), null);
}

export function savePortfolioCase(
  projectId: string,
  data: Omit<PortfolioCase, "id" | "projectId" | "createdAt">
): PortfolioCase {
  const pc: PortfolioCase = {
    id: uuid(),
    projectId,
    ...data,
    createdAt: now(),
  };
  save(KEYS.portfolio(projectId), pc);
  return pc;
}

// ─── Career ──────────────────────────────────────────────────────────────────

export function getCareerApplications(): CareerApplication[] {
  return load<CareerApplication[]>(KEYS.career, []);
}

export function createCareerApplication(
  data: Omit<CareerApplication, "id" | "createdAt">
): CareerApplication {
  const app: CareerApplication = {
    id: uuid(),
    ...data,
    createdAt: now(),
  };
  const apps = getCareerApplications();
  apps.unshift(app);
  save(KEYS.career, apps);
  return app;
}

export function updateCareerApplication(
  id: string,
  updates: Partial<CareerApplication>
): CareerApplication {
  const apps = getCareerApplications();
  const idx = apps.findIndex((a) => a.id === id);
  if (idx === -1) throw new Error("Application not found");
  const updated = { ...apps[idx], ...updates };
  apps[idx] = updated;
  save(KEYS.career, apps);
  return updated;
}

export function deleteCareerApplication(id: string): void {
  const apps = getCareerApplications().filter((a) => a.id !== id);
  save(KEYS.career, apps);
}
