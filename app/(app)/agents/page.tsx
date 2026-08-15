"use client";

const agents = [
  {
    id: "strategist",
    name: "Strategist",
    emoji: "🎯",
    phase: "PENSAR",
    description: "Analisa a ideia de negócio, define o problema central, usuários-alvo e hipóteses de valor.",
    model: "claude-opus-4-5",
    skills: ["Análise de mercado", "Definição de problema", "Proposta de valor", "Pesquisa competitiva"],
    color: "violet",
  },
  {
    id: "researcher",
    name: "Researcher",
    emoji: "🔍",
    phase: "PENSAR",
    description: "Pesquisa competidores, tecnologias disponíveis e tendências de mercado relevantes.",
    model: "claude-opus-4-5",
    skills: ["Análise competitiva", "Tech trends", "Gap analysis", "Market sizing"],
    color: "cyan",
  },
  {
    id: "critic",
    name: "Critic",
    emoji: "🔥",
    phase: "PENSAR",
    description: "Questiona premissas, identifica riscos e pontos cegos da ideia de forma construtiva.",
    model: "claude-opus-4-5",
    skills: ["Risk assessment", "Assumption testing", "Blind spot detection", "Devil's advocate"],
    color: "orange",
  },
  {
    id: "architect",
    name: "Architect",
    emoji: "🏗️",
    phase: "PENSAR",
    description: "Define a arquitetura técnica e stack tecnológica ideal para o MVP com foco em velocidade.",
    model: "claude-opus-4-5",
    skills: ["System design", "Tech stack selection", "MVP scoping", "Architecture decisions"],
    color: "emerald",
  },
  {
    id: "planner",
    name: "Planner",
    emoji: "📋",
    phase: "PENSAR",
    description: "Cria o plano de execução detalhado em tarefas para entregar o MVP em até 7 dias.",
    model: "claude-opus-4-5",
    skills: ["Task breakdown", "Sprint planning", "Estimation", "Dependencies mapping"],
    color: "pink",
  },
  {
    id: "documenter",
    name: "Documenter",
    emoji: "📝",
    phase: "DOCUMENTAR",
    description: "Gera documentação técnica de alta qualidade: README, ARCHITECTURE, DECISIONS e API docs.",
    model: "claude-opus-4-5",
    skills: ["README generation", "Architecture docs", "ADR writing", "API documentation"],
    color: "emerald",
  },
  {
    id: "portfolio-writer",
    name: "Portfolio Writer",
    emoji: "✨",
    phase: "CRESCER",
    description: "Cria portfolio cases impactantes e posts de anúncio para LinkedIn e dev.to.",
    model: "claude-opus-4-5",
    skills: ["Case study writing", "LinkedIn posts", "Technical articles", "Career positioning"],
    color: "pink",
  },
];

const colorMap: Record<string, string> = {
  violet: "border-violet-500/25 bg-violet-500/5",
  cyan:   "border-cyan-500/25 bg-cyan-500/5",
  orange: "border-orange-500/25 bg-orange-500/5",
  emerald: "border-emerald-500/25 bg-emerald-500/5",
  pink:   "border-pink-500/25 bg-pink-500/5",
};

const textColorMap: Record<string, string> = {
  violet:  "text-violet-300",
  cyan:    "text-cyan-300",
  orange:  "text-orange-300",
  emerald: "text-emerald-300",
  pink:    "text-pink-300",
};

export default function AgentsPage() {
  return (
    <div className="p-8 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white/90">Agentes</h1>
        <p className="text-sm text-white/40 mt-1">
          {agents.length} agentes especializados que compõem o IO Project OS.
        </p>
      </div>

      {/* Model info */}
      <div className="mb-6 rounded-xl border border-violet-500/20 bg-violet-500/5 px-4 py-3 flex items-center gap-3">
        <svg className="w-4 h-4 text-violet-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
        </svg>
        <p className="text-sm text-violet-300">
          Todos os agentes utilizam <strong>Claude Opus 4.5</strong> via API da Anthropic.
          Configure sua chave em <code className="text-xs bg-violet-500/20 px-1 rounded">.env.local</code>.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {agents.map((agent) => (
          <div
            key={agent.id}
            className={`rounded-2xl border ${colorMap[agent.color]} p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg`}
          >
            <div className="flex items-start gap-3 mb-3">
              <span className="text-2xl">{agent.emoji}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className={`font-bold ${textColorMap[agent.color]}`}>{agent.name}</h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/40">
                    {agent.phase}
                  </span>
                </div>
                <p className="text-xs text-white/50 mt-0.5 font-mono">{agent.model}</p>
              </div>
            </div>
            <p className="text-sm text-white/60 leading-relaxed mb-4">{agent.description}</p>
            <div className="flex flex-wrap gap-1.5">
              {agent.skills.map((skill) => (
                <span key={skill} className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-white/8 text-white/40">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
