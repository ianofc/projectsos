"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createProject } from "@/features/projects/actions";

export default function NewProject() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Form fields
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [idea, setIdea] = useState("");

  // Simulated QA hostile scenarios
  const [simulateSessionExpired, setSimulateSessionExpired] = useState(false);
  const [simulateApiFailure, setSimulateApiFailure] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return; // Prevent double submission on client-side

    setError(null);
    setLoading(true);

    try {
      // Basic client-side validation before hitting server action
      if (!name.trim()) {
        throw new Error("O nome do projeto não pode ser vazio.");
      }
      if (!idea.trim()) {
        throw new Error("A ideia do projeto não pode ser vazia.");
      }

      const res = await createProject({
        name,
        description,
        idea,
        simulateSessionExpired,
        simulateApiFailure,
      });

      if (res && res.success && res.project) {
        // Redirect to detail page
        router.push(`/projects/${res.project.id}`);
      } else {
        throw new Error("Erro desconhecido ao registrar projeto.");
      }
    } catch (err: any) {
      setError(err.message || "Ocorreu um erro ao criar o projeto.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[hsl(240_10%_3.9%)] text-[hsl(0_0%_98%)] font-sans overflow-x-hidden relative flex flex-col justify-between">
      {/* Glow Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-10 left-1/4 w-[500px] h-[500px] bg-cyan-600/10 rounded-full blur-[120px]" />
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6 border-b border-white/5">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
            <span className="text-xs font-black text-white">IO</span>
          </div>
          <span className="font-semibold text-white/90 tracking-tight">Project OS</span>
        </Link>
        <div className="flex items-center gap-6 text-sm">
          <Link href="/projects" className="text-white/50 hover:text-white/90 transition-colors">Voltar aos Projetos</Link>
        </div>
      </nav>

      {/* Form Container */}
      <main className="relative z-10 flex-grow flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-2xl bg-white/[0.02] border border-white/5 rounded-3xl p-8 sm:p-10 backdrop-blur-md shadow-2xl">
          <div className="mb-8">
            <span className="text-xs font-bold text-violet-400 uppercase tracking-widest">Fase 1: PENSAR</span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1 text-white/90">
              Transforme sua Ideia
            </h1>
            <p className="text-sm text-white/50 mt-2">
              Descreva sua visão. Nossos agentes analisarão a ideia, validarão hipóteses e gerarão o escopo do MVP.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-300 text-sm flex gap-3 items-start">
              <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <span className="font-semibold">Erro de Validação:</span> {error}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Project Name */}
            <div>
              <label htmlFor="name" className="block text-xs font-bold text-white/70 uppercase tracking-wider mb-2">
                Nome do Projeto <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: VivaBem - Portal de Saúde"
                disabled={loading}
                maxLength={100}
                className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/[0.02] text-white placeholder-white/20 focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/30 transition-all disabled:opacity-50"
              />
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-xs font-bold text-white/70 uppercase tracking-wider mb-2">
                Descrição Curta
              </label>
              <input
                type="text"
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Uma breve frase sobre o objetivo do produto..."
                disabled={loading}
                maxLength={1000}
                className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/[0.02] text-white placeholder-white/20 focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/30 transition-all disabled:opacity-50"
              />
            </div>

            {/* Detailed Idea */}
            <div>
              <label htmlFor="idea" className="block text-xs font-bold text-white/70 uppercase tracking-wider mb-2">
                Descreva sua Ideia Integralmente <span className="text-red-500">*</span>
              </label>
              <textarea
                id="idea"
                rows={6}
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                placeholder="Descreva o problema que resolve, como funciona, quem são os usuários e quais recursos imagina no MVP..."
                disabled={loading}
                maxLength={50000}
                className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/[0.02] text-white placeholder-white/20 focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/30 transition-all disabled:opacity-50 resize-y"
              />
              <span className="text-[10px] text-white/30 block mt-1.5 text-right font-mono">
                {idea.length}/50.000 caracteres
              </span>
            </div>

            {/* HOSTILE QA SIMULATION CONTROLS */}
            <div className="border-t border-white/5 pt-6 mt-6">
              <span className="block text-xs font-bold text-amber-400 uppercase tracking-wider mb-3">
                Simulações do QA Hostil (Modo Teste)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.02] border border-white/5 cursor-pointer hover:bg-white/[0.04] transition-colors">
                  <input
                    type="checkbox"
                    checked={simulateSessionExpired}
                    onChange={(e) => setSimulateSessionExpired(e.target.checked)}
                    className="accent-violet-500 w-4 h-4 rounded"
                  />
                  <div>
                    <span className="font-semibold text-white/80 block">Simular Sessão Expirada</span>
                    <span className="text-white/40 text-[10px]">Gera erro de autenticação no servidor.</span>
                  </div>
                </label>
                
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.02] border border-white/5 cursor-pointer hover:bg-white/[0.04] transition-colors">
                  <input
                    type="checkbox"
                    checked={simulateApiFailure}
                    onChange={(e) => setSimulateApiFailure(e.target.checked)}
                    className="accent-violet-500 w-4 h-4 rounded"
                  />
                  <div>
                    <span className="font-semibold text-white/80 block">Simular Falha de Banco</span>
                    <span className="text-white/40 text-[10px]">Causa erro de conexão no banco do servidor.</span>
                  </div>
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end gap-4 pt-4">
              <Link
                href="/projects"
                className="px-6 py-3 rounded-full border border-white/10 text-white/60 hover:text-white hover:bg-white/5 text-sm font-medium transition-colors"
              >
                Cancelar
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white text-sm font-bold transition-all hover:shadow-lg hover:shadow-violet-500/25 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Salvando Ideia...
                  </>
                ) : (
                  "Iniciar Planejamento"
                )}
              </button>
            </div>
          </form>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 px-8 py-6 text-center text-xs text-white/20">
        IO Project OS · v0.1.0 MVP
      </footer>
    </div>
  );
}
