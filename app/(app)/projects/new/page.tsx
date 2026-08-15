"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createProject } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function NewProjectPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", description: "", idea: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  function validate() {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Nome é obrigatório";
    if (!form.idea.trim()) errs.idea = "Descreva sua ideia";
    return errs;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setLoading(true);
    try {
      const project = createProject({
        name: form.name.trim(),
        description: form.description.trim(),
        idea: form.idea.trim(),
      });
      router.push(`/projects/${project.id}/thinking`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-8 max-w-2xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-white/30 mb-8">
        <Link href="/projects" className="hover:text-white/60 transition-colors">
          Projetos
        </Link>
        <span>/</span>
        <span className="text-white/60">Novo Projeto</span>
      </div>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-500/25 flex items-center justify-center">
            <svg className="w-4 h-4 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white/90">Novo Projeto</h1>
        </div>
        <p className="text-sm text-white/40">
          Descreva sua ideia. Os agentes de IA irão analisar, planejar e executar o desenvolvimento
          ponta a ponta pelas 5 fases obrigatórias.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Name */}
        <Input
          id="project-name"
          label="Nome do Projeto"
          placeholder="ex: VivaBem, TaskFlow, DevMetrics..."
          value={form.name}
          onChange={(e) => {
            setForm((f) => ({ ...f, name: e.target.value }));
            if (errors.name) setErrors((er) => ({ ...er, name: "" }));
          }}
          error={errors.name}
        />

        {/* Description */}
        <Input
          id="project-description"
          label="Descrição curta"
          placeholder="Uma frase descrevendo o produto"
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          hint="Opcional — será usada como subtítulo do projeto"
        />

        {/* Idea */}
        <Textarea
          id="project-idea"
          label="Ideia inicial"
          placeholder="Descreva sua ideia em detalhes. Qual problema resolve? Para quem? Como funciona? Qual o diferencial?"
          rows={6}
          value={form.idea}
          onChange={(e) => {
            setForm((f) => ({ ...f, idea: e.target.value }));
            if (errors.idea) setErrors((er) => ({ ...er, idea: "" }));
          }}
          error={errors.idea}
          hint="Quanto mais detalhes, melhor a análise dos agentes"
        />

        {/* Preview of phases */}
        <div className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
          <p className="text-xs text-white/40 mb-3 font-medium uppercase tracking-wider">
            O que acontece depois
          </p>
          <div className="space-y-2">
            {[
              { phase: "PENSAR", desc: "Strategist, Researcher, Critic, Architect e Planner analisam sua ideia", color: "text-violet-400" },
              { phase: "CRIAR", desc: "DeveloperAgent gera as tarefas de desenvolvimento", color: "text-cyan-400" },
              { phase: "DOCUMENTAR", desc: "README, ARCHITECTURE e DECISIONS gerados automaticamente", color: "text-emerald-400" },
              { phase: "PUBLICAR", desc: "Deploy via Vercel ou Coolify com health check", color: "text-orange-400" },
              { phase: "CRESCER", desc: "Portfolio case, LinkedIn post e Career Tracker", color: "text-pink-400" },
            ].map(({ phase, desc, color }, i) => (
              <div key={phase} className="flex items-start gap-3">
                <span className="text-xs font-mono text-white/20 w-5 flex-shrink-0 mt-0.5">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <span className={`text-xs font-bold ${color}`}>{phase}</span>
                  <span className="text-xs text-white/40"> — {desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={loading}
            icon={
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            }
          >
            Criar e iniciar análise
          </Button>
          <Link href="/projects">
            <Button variant="ghost" size="lg">Cancelar</Button>
          </Link>
        </div>
      </form>
    </div>
  );
}
