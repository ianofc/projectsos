import Link from "next/link";

const phases = [
  {
    id: "01",
    name: "PENSAR",
    description: "Agentes analisam sua ideia, geram o Project Brief e planejam o MVP.",
    color: "from-violet-500/20 to-violet-500/5",
    border: "border-violet-500/30",
    glow: "shadow-violet-500/20",
    dot: "bg-violet-400",
    agents: ["Strategist", "Researcher", "Critic", "Architect", "Planner"],
  },
  {
    id: "02",
    name: "CRIAR",
    description: "Agentes geram o código, executam testes e validam a implementação.",
    color: "from-cyan-500/20 to-cyan-500/5",
    border: "border-cyan-500/30",
    glow: "shadow-cyan-500/20",
    dot: "bg-cyan-400",
    agents: ["Developer", "Tester", "Reviewer"],
  },
  {
    id: "03",
    name: "DOCUMENTAR",
    description: "Geração automática de README, especificações e decisões de design.",
    color: "from-emerald-500/20 to-emerald-500/5",
    border: "border-emerald-500/30",
    glow: "shadow-emerald-500/20",
    dot: "bg-emerald-400",
    agents: ["Documenter", "Architect"],
  },
  {
    id: "04",
    name: "PUBLICAR",
    description: "Push para o GitHub, CI/CD via Coolify/Vercel e health check automático.",
    color: "from-orange-500/20 to-orange-500/5",
    border: "border-orange-500/30",
    glow: "shadow-orange-500/20",
    dot: "bg-orange-400",
    agents: ["Publisher", "DevOps"],
  },
  {
    id: "05",
    name: "CRESCER",
    description: "Gera portfólio case, post para LinkedIn/dev.to e adiciona ao Career Tracker.",
    color: "from-pink-500/20 to-pink-500/5",
    border: "border-pink-500/30",
    glow: "shadow-pink-500/20",
    dot: "bg-pink-400",
    agents: ["Marketer", "Career"],
  },
];

const rules = [
  { number: "04", text: "O usuário não precisa trocar de ferramenta para executar o fluxo normal." },
  { number: "07", text: "O sistema preserva contexto entre todas as fases." },
  { number: "09", text: "A IA não pode avançar um Gate crítico sem aprovação humana." },
  { number: "10", text: "Integrar, não reinventar. Capacidades, não ferramentas." },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[hsl(240_10%_3.9%)] text-[hsl(0_0%_98%)] font-sans overflow-x-hidden">
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-violet-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-cyan-600/8 rounded-full blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-600/5 rounded-full blur-[160px]" />
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
            <span className="text-xs font-black text-white">IO</span>
          </div>
          <span className="font-semibold text-white/90 tracking-tight">Project OS</span>
        </div>
        <div className="flex items-center gap-6 text-sm text-white/50">
          <Link href="/projects" className="hover:text-white/90 transition-colors">Projetos</Link>
          <Link href="/agents" className="hover:text-white/90 transition-colors">Agentes</Link>
          <Link href="/integrations" className="hover:text-white/90 transition-colors">Integrações</Link>
          <Link
            href="/new"
            id="cta-new-project"
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-all hover:shadow-lg hover:shadow-violet-500/25 hover:-translate-y-0.5"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Novo Projeto
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-6xl mx-auto px-8 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-300 text-xs font-medium mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
          MVP · Teste do VivaBem em progresso
        </div>

        <h1 className="text-6xl sm:text-7xl font-black tracking-tighter leading-none mb-6">
          Da ideia ao software
          <br />
          <span className="bg-gradient-to-r from-violet-400 via-cyan-400 to-violet-400 bg-clip-text text-transparent bg-[length:200%_auto] animate-[shimmer_3s_linear_infinite]">
            publicado.
          </span>
        </h1>

        <p className="max-w-2xl mx-auto text-lg text-white/50 leading-relaxed mb-10">
          IO Project OS é o <strong className="text-white/80">maestro</strong> que orquestra agentes e ferramentas para entregar projetos ponta a ponta —
          sem que você precise trocar de interface.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/new"
            id="hero-cta-primary"
            className="group flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white font-semibold transition-all hover:shadow-xl hover:shadow-violet-500/30 hover:-translate-y-0.5"
          >
            Iniciar um Projeto
            <svg className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
          <Link
            href="/docs"
            id="hero-cta-docs"
            className="flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/10 hover:border-white/20 hover:bg-white/5 text-white/70 hover:text-white font-medium transition-all"
          >
            Ver Arquitetura
          </Link>
        </div>
      </section>

      {/* Phases */}
      <section className="relative z-10 max-w-6xl mx-auto px-8 pb-24">
        <div className="text-center mb-12">
          <p className="text-xs font-semibold tracking-[0.3em] text-white/30 uppercase mb-3">As 5 Fases Obrigatórias</p>
          <h2 className="text-3xl font-bold text-white/90">Nenhuma fase pode ser pulada.</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {phases.map((phase, i) => (
            <div
              key={phase.id}
              className={`relative group rounded-2xl border ${phase.border} bg-gradient-to-b ${phase.color} p-5 backdrop-blur-sm hover:shadow-xl ${phase.glow} transition-all duration-300 hover:-translate-y-1 cursor-pointer`}
            >
              {/* Connector arrow */}
              {i < phases.length - 1 && (
                <div className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-6 items-center justify-center">
                  <svg className="w-4 h-4 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              )}

              <div className="flex items-center gap-2 mb-3">
                <span className={`w-2 h-2 rounded-full ${phase.dot}`} />
                <span className="text-xs font-mono text-white/30">{phase.id}</span>
              </div>

              <h3 className="text-sm font-black tracking-widest text-white/90 mb-2">{phase.name}</h3>
              <p className="text-xs text-white/40 leading-relaxed mb-4">{phase.description}</p>

              <div className="flex flex-wrap gap-1">
                {phase.agents.map((agent) => (
                  <span key={agent} className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/40">
                    {agent}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Golden Rules */}
      <section className="relative z-10 max-w-6xl mx-auto px-8 pb-24">
        <div className="rounded-3xl border border-white/5 bg-white/[0.02] p-10">
          <div className="flex items-start gap-3 mb-8">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold text-white/90 mb-1">Regras de Ouro</h2>
              <p className="text-sm text-white/40">12 princípios que guiam cada decisão do sistema.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {rules.map((rule) => (
              <div key={rule.number} className="flex items-start gap-3 p-4 rounded-xl bg-white/[0.03] border border-white/5 hover:border-white/10 transition-colors">
                <span className="font-mono text-xs text-white/20 mt-0.5 w-6 flex-shrink-0">#{rule.number}</span>
                <p className="text-sm text-white/60 leading-relaxed">{rule.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Principle */}
      <section className="relative z-10 max-w-6xl mx-auto px-8 pb-32 text-center">
        <blockquote className="text-2xl sm:text-3xl font-light text-white/30 leading-relaxed max-w-3xl mx-auto">
          &ldquo;IO Project OS does not orchestrate{" "}
          <em className="not-italic text-white/60">tools</em>.
          <br />
          It orchestrates{" "}
          <strong className="font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
            capabilities.
          </strong>
          &rdquo;
        </blockquote>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 px-8 py-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-xs text-white/20">
          <span>IO Project OS · v0.1.0 MVP</span>
          <span>The workflow is the product.</span>
        </div>
      </footer>

      <style>{`
        @keyframes shimmer {
          0% { background-position: 0% center; }
          100% { background-position: 200% center; }
        }
      `}</style>
    </div>
  );
}
