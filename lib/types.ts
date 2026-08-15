// ─── Project Lifecycle ──────────────────────────────────────────────────────

export type Phase =
  | "THINKING"
  | "CREATING"
  | "DOCUMENTING"
  | "PUBLISHING"
  | "GROWING";

export type ProjectState =
  | "DRAFT"
  | "THINKING"
  | "THINKING_REVIEW"
  | "THINKING_APPROVED"
  | "CREATING"
  | "CREATING_REVIEW"
  | "CREATING_APPROVED"
  | "DOCUMENTING"
  | "DOCUMENTING_REVIEW"
  | "DOCUMENTING_APPROVED"
  | "PUBLISHING"
  | "PUBLISHING_REVIEW"
  | "PUBLISHED"
  | "GROWING"
  | "COMPLETED"
  | "BLOCKED"
  | "FAILED"
  | "WAITING_FOR_USER"
  | "WAITING_FOR_EXTERNAL_SERVICE";

export type PhaseStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "REVIEW"
  | "COMPLETED"
  | "FAILED";

export type ExecutionPolicy = "CHEAP" | "BALANCED" | "QUALITY" | "LOCAL_ONLY";

export type ExecutorType =
  | "CLAUDE_CODE"
  | "OPENHANDS"
  | "ANTIGRAVITY"
  | "MANUAL";

// ─── Core Entities ───────────────────────────────────────────────────────────

export interface Project {
  id: string;
  name: string;
  description: string;
  idea: string;
  currentPhase: Phase;
  currentState: ProjectState;
  repoUrl?: string;
  projectContext: ProjectContext;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectContext {
  problem?: string;
  targetUsers?: string;
  valueHypothesis?: string;
  techStack?: string[];
  mvpScope?: string[];
  outOfScope?: string[];
  architecture?: string;
  risks?: string[];
  researchSources?: string[];
  brief?: string;
  agentOutputs?: AgentOutput[];
  decisions?: Decision[];
}

export interface AgentOutput {
  agent: string;
  role: string;
  content: string;
  model: string;
  createdAt: string;
}

export interface ProjectPhase {
  id: string;
  projectId: string;
  phaseName: Phase;
  progress: number;
  status: PhaseStatus;
  startDate?: string;
  endDate?: string;
}

export interface GateCriterion {
  id: string;
  label: string;
  completed: boolean;
}

export interface Gate {
  id: string;
  projectId: string;
  phaseName: Phase;
  isPassed: boolean;
  criteria: GateCriterion[];
  passedAt?: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE" | "BLOCKED" | "FAILED";
  requirements: string[];
  acceptanceCriteria: string[];
  targetFiles: string[];
  dependencies: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Artifact {
  id: string;
  projectId: string;
  name: string;
  filePath: string;
  type:
    | "BRIEF"
    | "SPEC"
    | "CODE"
    | "DOCUMENTATION"
    | "RESEARCH_REPORT"
    | "PORTFOLIO_CASE";
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface Decision {
  id: string;
  projectId: string;
  title: string;
  context: string;
  options: { label: string; pros: string[]; cons: string[] }[];
  selectedOption?: string;
  rationale?: string;
  createdAt: string;
}

export interface Deployment {
  id: string;
  projectId: string;
  providerName: "COOLIFY" | "VERCEL";
  status: "PENDING" | "BUILDING" | "READY" | "FAILED";
  deploymentUrl?: string;
  buildLogs?: string;
  createdAt: string;
  finishedAt?: string;
}

export interface PortfolioCase {
  id: string;
  projectId: string;
  title: string;
  summary: string;
  markdownContent: string;
  githubUrl?: string;
  liveUrl?: string;
  socialPosts: {
    linkedin?: string;
    devTo?: string;
    twitter?: string;
  };
  createdAt: string;
}

export interface CareerApplication {
  id: string;
  portfolioCaseId?: string;
  company: string;
  position: string;
  jobUrl?: string;
  status: "APPLIED" | "INTERVIEWING" | "OFFER" | "REJECTED" | "ARCHIVED";
  appliedDate: string;
  notes?: string;
  createdAt: string;
}

// ─── Agent Definitions ───────────────────────────────────────────────────────

export interface AgentDefinition {
  id: string;
  name: string;
  role: string;
  description: string;
  phase: Phase | "ALL";
  defaultModel: string;
  defaultPolicy: ExecutionPolicy;
  systemPrompt: string;
}

// ─── Provider / Integration ──────────────────────────────────────────────────

export type ProviderType =
  | "AI"
  | "MODEL"
  | "AGENT"
  | "RESEARCH"
  | "DEPLOYMENT"
  | "REPOSITORY"
  | "MONITORING"
  | "ANALYTICS";

export interface Provider {
  id: string;
  name: string;
  type: ProviderType;
  isActive: boolean;
  description: string;
  configKeys: string[]; // env var names needed
}

// ─── UI Helpers ──────────────────────────────────────────────────────────────

export const PHASE_LABELS: Record<Phase, string> = {
  THINKING: "Pensar",
  CREATING: "Criar",
  DOCUMENTING: "Documentar",
  PUBLISHING: "Publicar",
  GROWING: "Crescer",
};

export const PHASE_COLORS: Record<Phase, string> = {
  THINKING: "violet",
  CREATING: "cyan",
  DOCUMENTING: "emerald",
  PUBLISHING: "orange",
  GROWING: "pink",
};

export const PHASE_ORDER: Phase[] = [
  "THINKING",
  "CREATING",
  "DOCUMENTING",
  "PUBLISHING",
  "GROWING",
];

export const GATE_CRITERIA: Record<Phase, string[]> = {
  THINKING: [
    "Problema definido claramente",
    "Usuários-alvo identificados",
    "Hipóteses de valor registradas",
    "Pesquisa concluída com fontes salvas",
    "Riscos analisados e mitigados",
    "Arquitetura inicial desenhada",
    "Stack tecnológica selecionada",
    "Escopo do MVP definido",
    "Itens fora do escopo explicitados",
    "Plano detalhado em tarefas (≤ 7 dias)",
    "Project Brief gerado",
    "Aprovação do usuário",
  ],
  CREATING: [
    "Todas as tarefas prioritárias concluídas",
    "Código passa em 100% dos testes locais",
    "Linter e build local sem erros",
    "Revisão humana do código realizada",
  ],
  DOCUMENTING: [
    "README.md atualizado com instruções de setup",
    "ARCHITECTURE.md cobrindo o estado atual",
    "CONTRIBUTING.md e CHANGELOG.md populados",
    "API.md gerado (se aplicável)",
    "DECISIONS.md (ADRs) gerado",
  ],
  PUBLISHING: [
    "Deploy concluído com sucesso",
    "Health check retornando 200 OK",
    "Logs livres de incidentes iniciais",
    "Monitoramento básico inicializado",
  ],
  GROWING: [
    "GitHub README configurado premium",
    "Portfolio Case gerado em Markdown",
    "Post de anúncio sugerido (LinkedIn/dev.to)",
    "Ficha técnica adicionada ao Career Tracker",
  ],
};
