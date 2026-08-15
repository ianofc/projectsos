"use client";

import { useState } from "react";
import Link from "next/link";
import { Project, ProjectPhase, Gate } from "@/core/workflow/types";
import { toggleGateCriterion } from "@/features/projects/actions";

interface Props {
  initialProject: Project;
  initialPhases: ProjectPhase[];
  initialGates: Gate[];
}

const PHASES_LIST: { name: "THINKING" | "CREATING" | "DOCUMENTING" | "PUBLISHING" | "GROWING"; label: string; desc: string }[] = [
  { name: "THINKING", label: "PENSAR", desc: "Modelar escopo e plano de ação" },
  { name: "CREATING", label: "CRIAR", desc: "Desenvolver código e testes" },
  { name: "DOCUMENTING", label: "DOCUMENTAR", desc: "Registrar decisões e manuais" },
  { name: "PUBLISHING", label: "PUBLICAR", desc: "Deploy em produção e CI/CD" },
  { name: "GROWING", label: "CRESCER", desc: "Caso de portfólio e carreira" },
];

export default function ProjectWorkspaceClient({ initialProject, initialPhases, initialGates }: Props) {
  const [project, setProject] = useState<Project>(initialProject);
  const [phases, setPhases] = useState<ProjectPhase[]>(initialPhases);
  const [gates, setGates] = useState<Gate[]>(initialGates);
  const [toggling, setToggling] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Find active phase details
  const activePhase = phases.find((p) => p.status === "IN_PROGRESS") || phases[0];
  const activeGate = gates.find((g) => g.phase_name === activePhase.phase_name);

  const handleToggleCriterion = async (criterion: string, currentValue: boolean) => {
    if (toggling) return;
    setToggling(criterion);
    setError(null);

    const newValue = !currentValue;

    try {
      const res = await toggleGateCriterion(project.id, activePhase.phase_name, criterion, newValue);
      
      if (res && res.success) {
        // Update local state by toggling the gate criteria locally
        setGates((prevGates) =>
          prevGates.map((g) => {
            if (g.phase_name === activePhase.phase_name) {
              const updatedCriteria = { ...g.criteria, [criterion]: newValue };
              const allPassed = Object.values(updatedCriteria).every((v) => v === true);
              return {
                ...g,
                criteria: updatedCriteria,
                is_passed: allPassed,
                passed_at: allPassed ? new Date().toISOString() : null,
              };
            }
            return g;
          })
        );

        // Fetch updated project/phase information to reflect state machine updates
        // To keep it simple and fast, we simulate state updates locally:
        const updatedCriteria = { ...activeGate!.criteria, [criterion]: newValue };
        const allPassed = Object.values(updatedCriteria).every((v) => v === true);

        setProject((prev) => ({
          ...prev,
          current_state: allPassed ? (`${activePhase.phase_name}_APPROVED` as any) : activePhase.phase_name,
        }));

        setPhases((prevPhases) =>
          prevPhases.map((p) => {
            if (p.phase_name === activePhase.phase_name) {
              return {
                ...p,
                status: allPassed ? "COMPLETED" : "IN_PROGRESS",
                progress: allPassed ? 100 : 50,
              };
            }
            return p;
          })
        );
      }
    } catch (err: any) {
      setError(err.message || "Falha ao salvar critério de gate.");
    } finally {
      setToggling(null);
    }
  };

  return (
    <div className="min-h-screen bg-[hsl(240_10%_3.9%)] text-[hsl(0_0%_98%)] font-sans overflow-x-hidden relative flex flex-col justify-between">
      {/* Background glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-violet-600/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-10 left-1/4 w-[500px] h-[500px] bg-cyan-600/5 rounded-full blur-[120px]" />
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6 border-b border-white/5 bg-black/20 backdrop-blur-md">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
              <span className="text-xs font-black text-white">IO</span>
            </div>
            <span className="font-semibold text-white/90 tracking-tight">Project OS</span>
          </Link>
          <span className="text-white/20">/</span>
          <span className="text-xs font-mono px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/60">
            ID: {project.id}
          </span>
        </div>
        <div className="flex items-center gap-6 text-sm">
          <Link href="/projects" className="text-white/50 hover:text-white/90 transition-colors">Voltar ao Painel</Link>
        </div>
      </nav>

      {/* Main Workspace */}
      <main className="relative z-10 flex-grow max-w-6xl w-full mx-auto px-8 py-12">
        {/* Project Header Info */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-xs font-mono text-violet-400 font-bold uppercase tracking-wider bg-violet-500/10 px-3 py-1 rounded-full border border-violet-500/20">
              Fase: {project.current_phase}
            </span>
            <span className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20">
              Estado: {project.current_state}
            </span>
          </div>
          <h1 className="text-4xl font-black text-white">{project.name}</h1>
          {project.description && (
            <p className="text-base text-white/60 mt-2 max-w-3xl leading-relaxed">{project.description}</p>
          )}
        </div>

        {/* Visual 5 Phases Pipeline */}
        <section className="mb-12 bg-white/[0.01] border border-white/5 rounded-3xl p-8 backdrop-blur-sm">
          <h2 className="text-xs font-bold text-white/40 uppercase tracking-widest mb-8 text-center">
            Pipeline do Ciclo de Vida do Projeto
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 relative">
            {PHASES_LIST.map((ph, idx) => {
              const dbPhase = phases.find((p) => p.phase_name === ph.name);
              const isCompleted = dbPhase?.status === "COMPLETED";
              const isInProgress = dbPhase?.status === "IN_PROGRESS";
              const isNotStarted = dbPhase?.status === "NOT_STARTED" || !dbPhase;

              let nodeClass = "border-white/10 bg-white/[0.02] text-white/30";
              let textGlow = "text-white/30";
              let glowEffect = "";

              if (isCompleted) {
                nodeClass = "border-emerald-500/50 bg-emerald-500/10 text-emerald-400 shadow-lg shadow-emerald-500/10";
                textGlow = "text-emerald-400 font-semibold";
              } else if (isInProgress) {
                nodeClass = "border-violet-500 bg-violet-500/20 text-violet-300 shadow-xl shadow-violet-500/25 ring-2 ring-violet-500/30";
                textGlow = "text-violet-300 font-bold";
                glowEffect = "animate-pulse";
              }

              return (
                <div key={ph.name} className="flex flex-col items-center text-center relative group">
                  {/* Connection Line (Desktop only) */}
                  {idx < 4 && (
                    <div className="hidden md:block absolute top-7 left-[60%] w-[80%] h-0.5 bg-white/5 group-hover:bg-white/10 transition-colors z-0" />
                  )}

                  {/* Circular Node */}
                  <div className={`relative z-10 w-14 h-14 rounded-full border flex items-center justify-center mb-4 transition-all duration-300 ${nodeClass} ${glowEffect}`}>
                    {isCompleted ? (
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <span className="font-mono text-sm font-black">{idx + 1}</span>
                    )}
                  </div>

                  {/* Title & Desc */}
                  <h3 className={`text-sm tracking-wide ${textGlow} mb-1`}>{ph.label}</h3>
                  <p className="text-[10px] text-white/40 max-w-[150px] leading-relaxed">{ph.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Workspace Split Layout: Details/Idea & Active Gate Checklist */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Idea Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-6 backdrop-blur-sm">
              <h3 className="text-xs font-bold text-violet-400 uppercase tracking-widest mb-4">A Ideia Submetida</h3>
              <div className="text-sm text-white/70 leading-relaxed font-sans bg-black/35 p-5 rounded-2xl border border-white/5 whitespace-pre-wrap max-h-[400px] overflow-y-auto">
                {project.idea}
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Gate Checklist */}
          <div className="lg:col-span-7">
            <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-6 sm:p-8 backdrop-blur-sm relative overflow-hidden">
              {/* Corner accent glow */}
              <div className="absolute -top-10 -right-10 w-28 h-28 bg-violet-600/10 rounded-full blur-2xl pointer-events-none" />

              <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
                <div>
                  <span className="text-[10px] font-bold text-violet-400 uppercase tracking-widest block">Portão de Controle</span>
                  <h3 className="text-xl font-extrabold text-white/90">
                    Critérios de Gate — {activePhase.phase_name}
                  </h3>
                </div>
                <div className="text-right">
                  <span className="text-xs text-white/40 block">Progresso da Fase</span>
                  <span className="text-lg font-black font-mono text-white">{activePhase.progress}%</span>
                </div>
              </div>

              {error && (
                <div className="mb-6 p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-300 text-xs flex gap-2 items-start">
                  <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <span>{error}</span>
                </div>
              )}

              {activeGate ? (
                <div className="space-y-4">
                  <p className="text-xs text-white/50 leading-relaxed mb-4">
                    Assinale os itens abaixo conforme os agentes realizarem o trabalho. O portão é considerado aprovado apenas com 100% de conclusão.
                  </p>
                  
                  <div className="space-y-2.5">
                    {Object.entries(activeGate.criteria).map(([criterion, completed]) => {
                      const isItemToggling = toggling === criterion;

                      return (
                        <div
                          key={criterion}
                          onClick={() => handleToggleCriterion(criterion, completed)}
                          className={`flex items-start gap-3.5 p-4 rounded-2xl border cursor-pointer select-none transition-all ${
                            completed
                              ? "bg-emerald-500/5 border-emerald-500/20 text-white/90"
                              : "bg-white/[0.01] border-white/5 hover:bg-white/[0.03] text-white/60 hover:text-white"
                          } ${isItemToggling ? "opacity-50 pointer-events-none" : ""}`}
                        >
                          <div className="mt-0.5">
                            {isItemToggling ? (
                              <svg className="animate-spin h-4 w-4 text-violet-400" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                              </svg>
                            ) : (
                              <div className={`w-4.5 h-4.5 rounded border flex items-center justify-center transition-all ${
                                completed
                                  ? "bg-emerald-500 border-emerald-500 text-white"
                                  : "border-white/20 bg-black/20"
                              }`}>
                                {completed && (
                                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                  </svg>
                                )}
                              </div>
                            )}
                          </div>
                          <span className="text-xs font-medium leading-tight">{criterion}</span>
                        </div>
                      );
                    })}
                  </div>

                  {activeGate.is_passed && (
                    <div className="mt-6 p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-xs flex gap-3 items-center">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
                        <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <div>
                        <span className="font-bold block text-white/90">Fase Concluída e Aprovada!</span>
                        <span className="text-emerald-400/80">O estado do projeto progrediu para {project.current_state}.</span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-10 text-xs text-white/30">
                  Nenhum Gate correspondente a esta fase está configurado no banco de dados.
                </div>
              )}
            </div>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 px-8 py-6 text-center text-xs text-white/20">
        IO Project OS · v0.1.0 MVP
      </footer>
    </div>
  );
}
