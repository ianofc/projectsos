export type ProjectPhaseName = "THINKING" | "CREATING" | "DOCUMENTING" | "PUBLISHING" | "GROWING";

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

export type PhaseStatus = "NOT_STARTED" | "IN_PROGRESS" | "REVIEW" | "COMPLETED" | "FAILED";

export interface Project {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  idea: string;
  current_phase: ProjectPhaseName;
  current_state: ProjectState;
  repo_url: string | null;
  project_context: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface ProjectPhase {
  id: string;
  project_id: string;
  phase_name: ProjectPhaseName;
  progress: number;
  status: PhaseStatus;
  start_date: string | null;
  end_date: string | null;
  created_at: string;
}

export interface Gate {
  id: string;
  project_id: string;
  phase_name: ProjectPhaseName;
  is_passed: boolean;
  criteria: Record<string, boolean>; // e.g. { "Problema definido": true, "Público-alvo": false }
  passed_at: string | null;
  created_at: string;
}

export interface Approval {
  id: string;
  gate_id: string;
  project_id: string;
  user_id: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  comments: string | null;
  approved_at: string | null;
  created_at: string;
}
