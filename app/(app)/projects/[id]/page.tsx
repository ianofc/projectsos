"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getProject, getGates, getTasks, getArtifacts, deleteProject } from "@/lib/store";
import type { Project, Gate, Task, Artifact } from "@/lib/types";
import { PHASE_LABELS, PHASE_ORDER } from "@/lib/types";
import { PhaseStepper } from "@/components/project/phase-stepper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatRelative, formatDate } from "@/lib/utils";

const phaseRoutes: Record<string, string> = {
  THINKING: "thinking",
  CREATING: "creating",
  DOCUMENTING: "documenting",
  PUBLISHING: "publishing",
  GROWING: "growing",
};

const phaseColors: Record<string, "violet" | "cyan" | "emerald" | "orange" | "pink"> = {
  THINKING: "violet",
  CREATING: "cyan",
  DOCUMENTING: "emerald",
  PUBLISHING: "orange",
  GROWING: "pink",
};

const taskStatusColors: Record<string, string> = {
  TODO: "text-white/40",
  IN_PROGRESS: "text-cyan-400",
  REVIEW: "text-yellow-400",
  DONE: "text-emerald-400",
  BLOCKED: "text-red-400",
  FAILED: "text-red-500",
};

export default function ProjectOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [gates, setGates] = useState<Gate[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [artifacts, setArtifacts] = useState<Artifact[]>([]);

  useEffect(() => {
    const p = getProject(id);
    if (!p) {
      router.push("/projects");
      return;
    }
    setProject(p);
    setGates(getGates(id));
    setTasks(getTasks(id));
    setArtifacts(getArtifacts(id));
  }, [id, router]);

  if (!project) return null;

  const passedPhases = PHASE_ORDER.filter((ph) =>
    gates.find((g) => g.phaseName === ph && g.isPassed)
  );

  const currentGate = gates.find((g) => g.phaseName === project.currentPhase);
  const gateProgress = currentGate
    ? (currentGate.criteria.filter((c) => c.completed).length / currentGate.criteria.length) * 100
    : 0;

  const recentTasks = tasks.slice(0, 5);
  const recentArtifacts = artifacts.slice(0, 4);

  function handleDelete() {
    if (!confirm(`Tem certeza que deseja excluir o projeto "${project!.name}"?`)) return;
    deleteProject(id);
    router.push("/projects");
  }

  return (
    <div className="p-8 max-w-5xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-white/30 mb-6">
        <Link href="/projects" className="hover:text-white/60 transition-colors">Projetos</Link>
        <span>/</span>
        <span className="text-white/60">{project.name}</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white/90">{project.name}</h1>
          {project.description && (
            <p className="text-sm text-white/50 mt-1">{project.description}</p>
          )}
          <div className="flex items-center gap-3 mt-3">
            <Badge variant={phaseColors[project.currentPhase]} dot>
              {PHASE_LABELS[project.currentPhase]}
            </Badge>
            <span className="text-xs text-white/30">
              Criado em {formatDate(project.createdAt)}
            </span>
            <span className="text-xs text-white/30">
              Atualizado {formatRelative(project.updatedAt)}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/projects/${id}/${phaseRoutes[project.currentPhase]}`}>
            <Button variant="primary" icon={
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            }>
              Continuar fase atual
            </Button>
          </Link>
          <Button variant="danger" size="sm" onClick={handleDelete}
            icon={<svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>}>
            Excluir
          </Button>
        </div>
      </div>

      {/* Phase stepper */}
      <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-5 mb-6">
        <p className="text-xs text-white/30 font-medium uppercase tracking-wider mb-4">Progresso das Fases</p>
        <PhaseStepper
          currentPhase={project.currentPhase}
          passedPhases={passedPhases}
          projectId={id}
        />
        {currentGate && (
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs text-white/40 mb-1.5">
              <span>Gate atual: {Math.round(gateProgress)}% concluído</span>
              <span>
                {currentGate.criteria.filter((c) => c.completed).length}/
                {currentGate.criteria.length} critérios
              </span>
            </div>
            <Progress
              value={gateProgress}
              color={phaseColors[project.currentPhase] ?? "violet"}
              size="sm"
            />
          </div>
        )}
      </div>

      {/* Phase navigation */}
      <div className="grid grid-cols-5 gap-3 mb-6">
        {PHASE_ORDER.map((phase, idx) => {
          const isPassed = passedPhases.includes(phase);
          const isCurrent = phase === project.currentPhase;
          const isLocked = idx > PHASE_ORDER.indexOf(project.currentPhase);
          const color = phaseColors[phase];

          return (
            <Link
              key={phase}
              href={isLocked ? "#" : `/projects/${id}/${phaseRoutes[phase]}`}
              className={`rounded-xl border p-3 text-center transition-all duration-150 ${
                isCurrent
                  ? `bg-${color}-500/10 border-${color}-500/30 hover:bg-${color}-500/15`
                  : isPassed
                  ? "bg-white/[0.02] border-white/8 hover:bg-white/[0.04]"
                  : "bg-transparent border-white/5 opacity-40 cursor-not-allowed"
              }`}
              onClick={(e) => isLocked && e.preventDefault()}
            >
              <p className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${
                isCurrent ? `text-${color}-300` : isPassed ? "text-white/50" : "text-white/20"
              }`}>
                {PHASE_LABELS[phase]}
              </p>
              {isPassed && (
                <svg className="w-4 h-4 mx-auto text-white/40" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              )}
              {isCurrent && <span className={`text-xs text-${color}-400 font-medium`}>Em andamento</span>}
              {isLocked && <span className="text-xs text-white/20">Bloqueada</span>}
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Recent tasks */}
        <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-semibold text-white/80">Tarefas Recentes</p>
            <Link href={`/projects/${id}/creating`} className="text-xs text-violet-400 hover:text-violet-300 transition-colors">
              Ver todas
            </Link>
          </div>
          {tasks.length === 0 ? (
            <p className="text-xs text-white/30 text-center py-6">Nenhuma tarefa ainda</p>
          ) : (
            <div className="space-y-2">
              {recentTasks.map((task) => (
                <div key={task.id} className="flex items-center gap-3 py-1.5">
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    task.status === "DONE" ? "bg-emerald-400" :
                    task.status === "IN_PROGRESS" ? "bg-cyan-400" :
                    task.status === "BLOCKED" ? "bg-red-400" : "bg-white/20"
                  }`} />
                  <span className="text-sm text-white/70 truncate flex-1">{task.title}</span>
                  <span className={`text-xs ${taskStatusColors[task.status]}`}>
                    {task.status === "TODO" ? "A fazer" :
                     task.status === "IN_PROGRESS" ? "Em progresso" :
                     task.status === "DONE" ? "Concluída" :
                     task.status === "REVIEW" ? "Em revisão" :
                     task.status === "BLOCKED" ? "Bloqueada" : "Falhou"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Artifacts */}
        <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-semibold text-white/80">Artefatos</p>
            <Link href={`/projects/${id}/documenting`} className="text-xs text-violet-400 hover:text-violet-300 transition-colors">
              Ver todos
            </Link>
          </div>
          {artifacts.length === 0 ? (
            <p className="text-xs text-white/30 text-center py-6">Nenhum artefato gerado</p>
          ) : (
            <div className="space-y-2">
              {recentArtifacts.map((artifact) => (
                <div key={artifact.id} className="flex items-center gap-3 py-1.5">
                  <svg className="w-3.5 h-3.5 text-white/30 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
                  </svg>
                  <span className="text-sm text-white/70 truncate flex-1">{artifact.name}</span>
                  <span className="text-xs text-white/30">{artifact.type}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Idea */}
      <div className="mt-6 rounded-2xl border border-white/8 bg-white/[0.02] p-5">
        <p className="text-xs text-white/30 font-medium uppercase tracking-wider mb-2">Ideia Original</p>
        <p className="text-sm text-white/60 leading-relaxed">{project.idea}</p>
      </div>
    </div>
  );
}
