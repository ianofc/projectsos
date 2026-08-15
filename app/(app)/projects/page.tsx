"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getProjects } from "@/lib/store";
import type { Project } from "@/lib/types";
import { PHASE_LABELS, PHASE_ORDER } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatRelative } from "@/lib/utils";

const phaseToColor: Record<string, "violet" | "cyan" | "emerald" | "orange" | "pink"> = {
  THINKING: "violet",
  CREATING: "cyan",
  DOCUMENTING: "emerald",
  PUBLISHING: "orange",
  GROWING: "pink",
};

const stateLabels: Record<string, string> = {
  DRAFT: "Rascunho",
  THINKING: "Pensando",
  THINKING_REVIEW: "Em revisão",
  THINKING_APPROVED: "Aprovado",
  CREATING: "Criando",
  CREATING_REVIEW: "Em revisão",
  CREATING_APPROVED: "Aprovado",
  DOCUMENTING: "Documentando",
  DOCUMENTING_REVIEW: "Em revisão",
  DOCUMENTING_APPROVED: "Aprovado",
  PUBLISHING: "Publicando",
  PUBLISHING_REVIEW: "Em revisão",
  PUBLISHED: "Publicado",
  GROWING: "Crescendo",
  COMPLETED: "Concluído",
  BLOCKED: "Bloqueado",
  FAILED: "Falhou",
  WAITING_FOR_USER: "Aguardando",
  WAITING_FOR_EXTERNAL_SERVICE: "Aguardando serviço",
};

function getPhaseProgress(project: Project): number {
  const idx = PHASE_ORDER.indexOf(project.currentPhase);
  return Math.round(((idx) / (PHASE_ORDER.length - 1)) * 100);
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    setProjects(getProjects());
  }, []);

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white/90">Projetos</h1>
          <p className="text-sm text-white/40 mt-1">
            {projects.length === 0
              ? "Nenhum projeto ainda"
              : `${projects.length} projeto${projects.length > 1 ? "s" : ""}`}
          </p>
        </div>
        <Link href="/projects/new">
          <Button
            variant="primary"
            icon={
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            }
          >
            Novo Projeto
          </Button>
        </Link>
      </div>

      {/* Empty state */}
      {projects.length === 0 && (
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <div className="w-16 h-16 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-4">
            <svg className="w-7 h-7 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-white/70 mb-2">Comece seu primeiro projeto</h2>
          <p className="text-sm text-white/40 max-w-xs mb-6">
            Transforme uma ideia em software publicado em 5 fases com agentes de IA.
          </p>
          <Link href="/projects/new">
            <Button variant="primary">Criar Projeto</Button>
          </Link>
        </div>
      )}

      {/* Projects grid */}
      {projects.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="group rounded-2xl border border-white/8 bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/15 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/20"
            >
              {/* Top row */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1 min-w-0 mr-3">
                  <h3 className="font-semibold text-white/90 truncate group-hover:text-white transition-colors">
                    {project.name}
                  </h3>
                  <p className="text-xs text-white/40 mt-0.5 line-clamp-2">
                    {project.description || project.idea}
                  </p>
                </div>
                <Badge
                  variant={phaseToColor[project.currentPhase] ?? "default"}
                  dot
                >
                  {PHASE_LABELS[project.currentPhase]}
                </Badge>
              </div>

              {/* Progress */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs text-white/30">Progresso geral</span>
                  <span className="text-xs text-white/50">
                    {PHASE_ORDER.indexOf(project.currentPhase) + 1}/{PHASE_ORDER.length} fases
                  </span>
                </div>
                <Progress
                  value={getPhaseProgress(project)}
                  color={phaseToColor[project.currentPhase] ?? "violet"}
                  size="sm"
                />
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between text-xs text-white/30">
                <span>{stateLabels[project.currentState] ?? project.currentState}</span>
                <span>{formatRelative(project.updatedAt)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
