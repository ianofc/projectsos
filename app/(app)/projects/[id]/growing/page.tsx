"use client";

import { use, useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  getProject,
  getGate,
  getPortfolioCase,
  savePortfolioCase,
  createCareerApplication,
  updateProject,
  toggleGateCriterion,
  approveGate,
  advanceProjectPhase,
} from "@/lib/store";
import type { Project, Gate, PortfolioCase } from "@/lib/types";
import { GateChecklist } from "@/components/project/gate-checklist";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function GrowingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [project, setProject] = useState<Project | null>(null);
  const [gate, setGate] = useState<Gate | null>(null);
  const [portfolioCase, setPortfolioCase] = useState<PortfolioCase | null>(null);
  const [generating, setGenerating] = useState(false);
  const [approving, setApproving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"portfolio" | "linkedin" | "devto">("portfolio");
  const [socialPosts, setSocialPosts] = useState<{ linkedin?: string; devto?: unknown }>({});
  const [careerAdded, setCareerAdded] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const load = useCallback(() => {
    const p = getProject(id);
    if (!p) { router.push("/projects"); return; }
    setProject(p);
    setGate(getGate(id, "GROWING") ?? null);
    const pc = getPortfolioCase(id);
    setPortfolioCase(pc);
    if (pc?.socialPosts) setSocialPosts(pc.socialPosts);
  }, [id, router]);

  useEffect(() => { load(); }, [load]);

  async function handleGenerate() {
    if (!project) return;
    setGenerating(true);
    setError(null);

    try {
      const res = await fetch("/api/ai/grow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project }),
      });
      const data = await res.json() as {
        success?: boolean;
        portfolio?: { title?: string; summary?: string; markdownContent?: string };
        linkedin?: string;
        devto?: unknown;
        error?: string;
      };
      if (!res.ok || !data.success) throw new Error(data.error ?? "Erro na API");

      const posts = { linkedin: data.linkedin, devto: data.devto };
      setSocialPosts(posts);

      const pc = savePortfolioCase(id, {
        title: data.portfolio?.title ?? project.name,
        summary: data.portfolio?.summary ?? "",
        markdownContent: data.portfolio?.markdownContent ?? "",
        socialPosts: posts,
      });

      setPortfolioCase(pc);
      updateProject(id, { currentState: "GROWING" });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setGenerating(false);
    }
  }

  function handleAddToCareer() {
    if (!project || !portfolioCase) return;
    createCareerApplication({
      portfolioCaseId: portfolioCase.id,
      company: "—",
      position: `${project.name} — Portfolio Project`,
      status: "APPLIED",
      appliedDate: new Date().toISOString().split("T")[0],
      notes: `Portfolio case gerado automaticamente para o projeto ${project.name}`,
    });
    setCareerAdded(true);
  }

  function handleCopy(text: string, key: string) {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  }

  function handleToggle(criterionId: string) {
    if (!gate) return;
    const updated = toggleGateCriterion(id, "GROWING", criterionId);
    setGate(updated);
  }

  async function handleApprove() {
    setApproving(true);
    try {
      approveGate(id, "GROWING");
      advanceProjectPhase(id);
      router.push(`/projects/${id}`);
    } finally {
      setApproving(false);
    }
  }

  if (!project || !gate) return null;

  return (
    <div className="p-8 max-w-5xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-white/30 mb-6">
        <Link href="/projects" className="hover:text-white/60">Projetos</Link>
        <span>/</span>
        <Link href={`/projects/${id}`} className="hover:text-white/60">{project.name}</Link>
        <span>/</span>
        <span className="text-pink-400">Crescer</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-pink-400 font-mono text-xs">FASE 05</span>
            <Badge variant="pink" dot>CRESCER</Badge>
          </div>
          <h1 className="text-2xl font-bold text-white/90">Portfolio & Crescimento</h1>
          <p className="text-sm text-white/40 mt-1">
            Transforme o projeto em visibilidade profissional.
          </p>
        </div>
        <div className="flex gap-2">
          {portfolioCase && !careerAdded && (
            <Button
              variant="secondary"
              onClick={handleAddToCareer}
              icon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0M12 12.75h.008v.008H12v-.008z" />
                </svg>
              }
            >
              Adicionar ao Career Tracker
            </Button>
          )}
          {careerAdded && (
            <Badge variant="emerald" dot>Adicionado ao Career Tracker</Badge>
          )}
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
            {generating ? "Gerando..." : portfolioCase ? "Regenerar" : "Gerar com IA"}
          </Button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Content tabs */}
      {portfolioCase && (
        <div className="mb-8">
          <div className="flex gap-1 border-b border-white/8 mb-6">
            {(["portfolio", "linkedin", "devto"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
                  activeTab === tab
                    ? "border-pink-500 text-pink-300"
                    : "border-transparent text-white/40 hover:text-white/70"
                }`}
              >
                {tab === "portfolio" ? "📄 Portfolio Case" :
                 tab === "linkedin" ? "💼 LinkedIn Post" : "📝 dev.to"}
              </button>
            ))}
          </div>

          {activeTab === "portfolio" && (
            <div className="rounded-2xl border border-white/8 bg-white/[0.02] overflow-hidden">
              <div className="px-5 py-4 border-b border-white/5">
                <h2 className="text-lg font-bold text-white/90">{portfolioCase.title}</h2>
                <p className="text-sm text-white/50 mt-1">{portfolioCase.summary}</p>
              </div>
              <pre className="p-5 text-sm text-white/60 leading-relaxed whitespace-pre-wrap font-mono overflow-auto max-h-96">
                {portfolioCase.markdownContent}
              </pre>
            </div>
          )}

          {activeTab === "linkedin" && socialPosts.linkedin && (
            <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold text-white/80">Post para LinkedIn</p>
                <Button size="sm" variant="secondary" onClick={() => handleCopy(socialPosts.linkedin!, "linkedin")}>
                  {copied === "linkedin" ? "✓ Copiado!" : "Copiar"}
                </Button>
              </div>
              <div className="rounded-xl bg-black/20 border border-white/5 p-4">
                <p className="text-sm text-white/70 leading-relaxed whitespace-pre-wrap">
                  {socialPosts.linkedin}
                </p>
              </div>
              <p className="text-xs text-white/30 mt-2">
                {socialPosts.linkedin.length}/1300 caracteres
              </p>
            </div>
          )}

          {activeTab === "devto" && socialPosts.devto && (
            <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-5">
              <p className="text-sm font-semibold text-white/80 mb-3">Artigo para dev.to</p>
              <pre className="text-sm text-white/60 leading-relaxed whitespace-pre-wrap">
                {JSON.stringify(socialPosts.devto, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}

      {!portfolioCase && (
        <div className="mb-8 rounded-2xl border border-pink-500/20 bg-pink-500/5 p-8 text-center">
          <div className="text-4xl mb-3">🚀</div>
          <p className="text-base font-semibold text-white/70 mb-2">Pronto para crescer!</p>
          <p className="text-sm text-white/40">
            Clique em &quot;Gerar com IA&quot; para criar o portfolio case, post para LinkedIn e artigo para dev.to.
          </p>
        </div>
      )}

      <GateChecklist
        gate={gate}
        phase="GROWING"
        onToggle={handleToggle}
        onApprove={handleApprove}
        approving={approving}
      />
    </div>
  );
}
