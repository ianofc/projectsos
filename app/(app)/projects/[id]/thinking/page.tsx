"use client";

import { use, useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  getProject,
  getGate,
  updateProject,
  toggleGateCriterion,
  approveGate,
  advanceProjectPhase,
  bulkCreateTasks,
} from "@/lib/store";
import type { Project, Gate, AgentOutput } from "@/lib/types";
import { GateChecklist } from "@/components/project/gate-checklist";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const agentMeta: Record<string, { label: string; emoji: string; color: string }> = {
  strategist: { label: "Strategist", emoji: "🎯", color: "text-violet-300" },
  researcher:  { label: "Researcher", emoji: "🔍", color: "text-cyan-300"   },
  critic:      { label: "Critic",     emoji: "🔥", color: "text-orange-300" },
  architect:   { label: "Architect",  emoji: "🏗️", color: "text-emerald-300" },
  planner:     { label: "Planner",    emoji: "📋", color: "text-pink-300"   },
};

export default function ThinkingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [project, setProject] = useState<Project | null>(null);
  const [gate, setGate] = useState<Gate | null>(null);
  const [running, setRunning] = useState(false);
  const [approving, setApproving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agentOutputs, setAgentOutputs] = useState<Record<string, unknown>>({});
  const [activeAgent, setActiveAgent] = useState<string | null>(null);

  const load = useCallback(() => {
    const p = getProject(id);
    if (!p) { router.push("/projects"); return; }
    setProject(p);
    setGate(getGate(id, "THINKING") ?? null);
    if (p.projectContext.agentOutputs) {
      const outputs: Record<string, unknown> = {};
      p.projectContext.agentOutputs.forEach((o) => {
        outputs[o.agent.toLowerCase()] = JSON.parse(o.content);
      });
      setAgentOutputs(outputs);
    }
  }, [id, router]);

  useEffect(() => { load(); }, [load]);

  async function runAgents() {
    if (!project) return;
    setRunning(true);
    setError(null);
    setAgentOutputs({});

    try {
      const res = await fetch("/api/ai/think", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project }),
      });

      const data = await res.json() as {
        success?: boolean;
        results?: Record<string, unknown>;
        error?: string;
      };

      if (!res.ok || !data.success) {
        throw new Error(data.error ?? "Erro na API");
      }

      setAgentOutputs(data.results ?? {});

      // Save agent outputs + extracted context
      const results = data.results as Record<string, Record<string, unknown>>;
      const architectResult = results.architect as { techStack?: Record<string, string>; mvpScope?: string[]; outOfScope?: string[]; architecture?: string } | undefined;
      const strategistResult = results.strategist as { problem?: string; targetUsers?: string[]; valueHypothesis?: string } | undefined;
      const criticResult = results.critic as { risks?: {risk: string; severity: string; mitigation: string}[] } | undefined;

      const updatedContext = {
        ...project.projectContext,
        problem: strategistResult?.problem,
        targetUsers: strategistResult?.targetUsers,
        valueHypothesis: strategistResult?.valueHypothesis,
        techStack: architectResult
          ? Object.values(architectResult.techStack ?? {}).filter(Boolean)
          : [],
        mvpScope: architectResult?.mvpScope ?? [],
        outOfScope: architectResult?.outOfScope ?? [],
        architecture: architectResult?.architecture,
        risks: criticResult?.risks?.map((r) => `${r.risk} (${r.severity})`),
        agentOutputs: Object.entries(results).map(([agent, content]) => ({
          agent,
          role: agentMeta[agent]?.label ?? agent,
          content: JSON.stringify(content),
          model: "claude-opus-4-5",
          createdAt: new Date().toISOString(),
        })),
      };

      // Auto-create tasks from planner
      const plannerResult = results.planner as { tasks?: {title: string; description: string; requirements: string[]; acceptanceCriteria: string[]; targetFiles: string[]}[] } | undefined;
      if (plannerResult?.tasks && plannerResult.tasks.length > 0) {
        bulkCreateTasks(id, plannerResult.tasks);
      }

      updateProject(id, {
        currentState: "THINKING_REVIEW",
        projectContext: updatedContext,
      });

      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setRunning(false);
    }
  }

  function handleToggle(criterionId: string) {
    if (!gate) return;
    const updated = toggleGateCriterion(id, "THINKING", criterionId);
    setGate(updated);
  }

  async function handleApprove() {
    setApproving(true);
    try {
      approveGate(id, "THINKING");
      advanceProjectPhase(id);
      router.push(`/projects/${id}/creating`);
    } finally {
      setApproving(false);
    }
  }

  if (!project || !gate) return null;

  const hasResults = Object.keys(agentOutputs).length > 0;

  return (
    <div className="p-8 max-w-5xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-white/30 mb-6">
        <Link href="/projects" className="hover:text-white/60">Projetos</Link>
        <span>/</span>
        <Link href={`/projects/${id}`} className="hover:text-white/60">{project.name}</Link>
        <span>/</span>
        <span className="text-violet-400">Pensar</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-violet-400 font-mono text-xs">FASE 01</span>
            <Badge variant="violet" dot>PENSAR</Badge>
          </div>
          <h1 className="text-2xl font-bold text-white/90">Análise da Ideia</h1>
          <p className="text-sm text-white/40 mt-1">
            5 agentes especializados analisam sua ideia em paralelo.
          </p>
        </div>
        <Button
          variant="primary"
          loading={running}
          onClick={runAgents}
          disabled={gate.isPassed}
          icon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
            </svg>
          }
        >
          {running ? "Agentes analisando..." : hasResults ? "Reanalisar" : "Iniciar análise com IA"}
        </Button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <strong>Erro:</strong> {error}
          {error.includes("ANTHROPIC_API_KEY") && (
            <p className="mt-1 text-xs text-red-400/70">
              Configure ANTHROPIC_API_KEY no arquivo .env.local e reinicie o servidor.
            </p>
          )}
        </div>
      )}

      {/* Idea box */}
      <div className="rounded-2xl border border-violet-500/20 bg-violet-500/5 p-5 mb-6">
        <p className="text-xs text-violet-300/60 font-medium uppercase tracking-wider mb-2">Ideia Original</p>
        <p className="text-sm text-white/70 leading-relaxed">{project.idea}</p>
      </div>

      {/* Running state */}
      {running && (
        <div className="mb-6 grid grid-cols-5 gap-3">
          {Object.entries(agentMeta).map(([key, meta]) => (
            <div key={key} className="rounded-xl border border-white/8 bg-white/[0.02] p-3 text-center animate-pulse">
              <div className="text-2xl mb-1">{meta.emoji}</div>
              <p className={`text-xs font-bold ${meta.color}`}>{meta.label}</p>
              <p className="text-[10px] text-white/30 mt-0.5">Analisando...</p>
            </div>
          ))}
        </div>
      )}

      {/* Agent results */}
      {hasResults && !running && (
        <div className="mb-6 space-y-4">
          <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider">Outputs dos Agentes</h2>
          <div className="grid grid-cols-1 gap-4">
            {Object.entries(agentMeta).map(([key, meta]) => {
              const output = agentOutputs[key] as Record<string, unknown> | undefined;
              if (!output) return null;

              return (
                <div
                  key={key}
                  className={`rounded-xl border border-white/8 bg-white/[0.02] overflow-hidden cursor-pointer ${activeAgent === key ? "ring-1 ring-violet-500/30" : ""}`}
                  onClick={() => setActiveAgent(activeAgent === key ? null : key)}
                >
                  <div className="flex items-center gap-3 px-5 py-3">
                    <span className="text-xl">{meta.emoji}</span>
                    <p className={`text-sm font-bold ${meta.color}`}>{meta.label}</p>
                    <svg
                      className={`w-4 h-4 text-white/30 ml-auto transition-transform ${activeAgent === key ? "rotate-180" : ""}`}
                      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                  {activeAgent === key && (
                    <div className="px-5 pb-5 border-t border-white/5">
                      <pre className="mt-4 text-xs text-white/60 leading-relaxed whitespace-pre-wrap overflow-auto max-h-64">
                        {JSON.stringify(output, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Gate checklist */}
      <GateChecklist
        gate={gate}
        phase="THINKING"
        onToggle={handleToggle}
        onApprove={handleApprove}
        approving={approving}
      />
    </div>
  );
}
