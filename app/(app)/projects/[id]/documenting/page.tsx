"use client";

import { use, useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  getProject,
  getGate,
  getArtifacts,
  upsertArtifact,
  deleteArtifact,
  updateProject,
  toggleGateCriterion,
  approveGate,
  advanceProjectPhase,
} from "@/lib/store";
import type { Project, Gate, Artifact } from "@/lib/types";
import { GateChecklist } from "@/components/project/gate-checklist";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const artifactTypes: Artifact["type"][] = [
  "BRIEF", "DOCUMENTATION", "SPEC", "RESEARCH_REPORT", "PORTFOLIO_CASE", "CODE",
];

const artifactTypeLabels: Record<Artifact["type"], string> = {
  BRIEF: "Brief",
  DOCUMENTATION: "Documentação",
  SPEC: "Spec",
  CODE: "Código",
  RESEARCH_REPORT: "Pesquisa",
  PORTFOLIO_CASE: "Portfolio",
};

export default function DocumentingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [project, setProject] = useState<Project | null>(null);
  const [gate, setGate] = useState<Gate | null>(null);
  const [artifacts, setArtifacts] = useState<Artifact[]>([]);
  const [selected, setSelected] = useState<Artifact | null>(null);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState("");
  const [generating, setGenerating] = useState(false);
  const [approving, setApproving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    const p = getProject(id);
    if (!p) { router.push("/projects"); return; }
    setProject(p);
    setGate(getGate(id, "DOCUMENTING") ?? null);
    const arts = getArtifacts(id);
    setArtifacts(arts);
    if (!selected && arts.length > 0) setSelected(arts[0]);
  }, [id, router, selected]);

  useEffect(() => { load(); }, [load]);

  async function handleGenerate() {
    if (!project) return;
    setGenerating(true);
    setError(null);

    try {
      const res = await fetch("/api/ai/document", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project }),
      });
      const data = await res.json() as {
        success?: boolean;
        artifacts?: { readme: string; architecture: string; decisions: string };
        error?: string;
      };
      if (!res.ok || !data.success) throw new Error(data.error ?? "Erro na API");

      const arts = data.artifacts!;
      const readme = upsertArtifact(id, { name: "README.md", filePath: "README.md", type: "DOCUMENTATION", content: arts.readme });
      upsertArtifact(id, { name: "ARCHITECTURE.md", filePath: "ARCHITECTURE.md", type: "DOCUMENTATION", content: arts.architecture });
      upsertArtifact(id, { name: "DECISIONS.md", filePath: "DECISIONS.md", type: "DOCUMENTATION", content: arts.decisions });

      updateProject(id, { currentState: "DOCUMENTING_REVIEW" });
      load();
      setSelected(readme);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setGenerating(false);
    }
  }

  function handleSaveEdit() {
    if (!selected) return;
    const updated = upsertArtifact(id, {
      name: selected.name,
      filePath: selected.filePath,
      type: selected.type,
      content: editContent,
    });
    setSelected(updated);
    setEditing(false);
    load();
  }

  function handleDelete(artifactId: string) {
    deleteArtifact(id, artifactId);
    setSelected(null);
    load();
  }

  function handleToggle(criterionId: string) {
    if (!gate) return;
    const updated = toggleGateCriterion(id, "DOCUMENTING", criterionId);
    setGate(updated);
  }

  async function handleApprove() {
    setApproving(true);
    try {
      approveGate(id, "DOCUMENTING");
      advanceProjectPhase(id);
      router.push(`/projects/${id}/publishing`);
    } finally {
      setApproving(false);
    }
  }

  if (!project || !gate) return null;

  return (
    <div className="p-8 max-w-6xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-white/30 mb-6">
        <Link href="/projects" className="hover:text-white/60">Projetos</Link>
        <span>/</span>
        <Link href={`/projects/${id}`} className="hover:text-white/60">{project.name}</Link>
        <span>/</span>
        <span className="text-emerald-400">Documentar</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-emerald-400 font-mono text-xs">FASE 03</span>
            <Badge variant="emerald" dot>DOCUMENTAR</Badge>
          </div>
          <h1 className="text-2xl font-bold text-white/90">Artefatos & Documentação</h1>
          <p className="text-sm text-white/40 mt-1">
            {artifacts.length} artefato{artifacts.length !== 1 ? "s" : ""} gerado{artifacts.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button
          variant="primary"
          loading={generating}
          onClick={handleGenerate}
          icon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
            </svg>
          }
        >
          {generating ? "Gerando..." : artifacts.length > 0 ? "Regenerar docs" : "Gerar documentação com IA"}
        </Button>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="grid grid-cols-3 gap-6 mb-8">
        {/* Artifact list */}
        <div className="rounded-2xl border border-white/8 bg-white/[0.02] overflow-hidden">
          <div className="px-4 py-3 border-b border-white/5">
            <p className="text-xs font-semibold text-white/60 uppercase tracking-wider">Artefatos</p>
          </div>
          <div className="divide-y divide-white/5">
            {artifacts.length === 0 && (
              <p className="text-xs text-white/30 text-center py-8">
                Clique em &quot;Gerar documentação&quot; para criar os artefatos.
              </p>
            )}
            {artifacts.map((artifact) => (
              <button
                key={artifact.id}
                onClick={() => { setSelected(artifact); setEditing(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                  selected?.id === artifact.id ? "bg-white/5" : "hover:bg-white/[0.02]"
                }`}
              >
                <svg className="w-4 h-4 text-emerald-400/60 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
                </svg>
                <div className="min-w-0">
                  <p className="text-sm text-white/80 truncate">{artifact.name}</p>
                  <p className="text-xs text-white/30">{artifactTypeLabels[artifact.type]}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Content viewer */}
        <div className="col-span-2 rounded-2xl border border-white/8 bg-white/[0.02] overflow-hidden">
          {selected ? (
            <>
              <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
                <div>
                  <p className="text-sm font-semibold text-white/80">{selected.name}</p>
                  <p className="text-xs text-white/30">{selected.filePath}</p>
                </div>
                <div className="flex gap-2">
                  {editing ? (
                    <>
                      <Button size="sm" variant="success" onClick={handleSaveEdit}>Salvar</Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancelar</Button>
                    </>
                  ) : (
                    <>
                      <Button size="sm" variant="secondary" onClick={() => { setEditContent(selected.content); setEditing(true); }}
                        icon={<svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>}
                      >
                        Editar
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => handleDelete(selected.id)}
                        icon={<svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>}
                      >
                        Excluir
                      </Button>
                    </>
                  )}
                </div>
              </div>
              {editing ? (
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full h-96 bg-transparent text-sm text-white/70 font-mono p-5 focus:outline-none resize-none"
                />
              ) : (
                <pre className="p-5 text-sm text-white/60 leading-relaxed overflow-auto max-h-96 font-mono whitespace-pre-wrap">
                  {selected.content || "Conteúdo vazio"}
                </pre>
              )}
            </>
          ) : (
            <div className="flex items-center justify-center h-64 text-white/20 text-sm">
              Selecione um artefato para visualizar
            </div>
          )}
        </div>
      </div>

      <GateChecklist
        gate={gate}
        phase="DOCUMENTING"
        onToggle={handleToggle}
        onApprove={handleApprove}
        approving={approving}
      />
    </div>
  );
}
