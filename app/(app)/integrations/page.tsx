"use client";

import { useEffect, useState } from "react";

type EnvStatus = "configured" | "missing" | "unknown";

interface ProviderDef {
  id: string;
  name: string;
  type: string;
  description: string;
  envKeys: string[];
  status: EnvStatus;
  docsUrl?: string;
}

const providers: ProviderDef[] = [
  {
    id: "anthropic",
    name: "Anthropic",
    type: "AI",
    description: "Claude Opus 4.5 — modelo principal para todos os agentes",
    envKeys: ["ANTHROPIC_API_KEY"],
    status: "unknown",
    docsUrl: "https://docs.anthropic.com/",
  },
  {
    id: "supabase",
    name: "Supabase",
    type: "DATABASE",
    description: "Banco de dados PostgreSQL para persistência de projetos",
    envKeys: ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY"],
    status: "unknown",
    docsUrl: "https://supabase.com/docs",
  },
  {
    id: "github",
    name: "GitHub",
    type: "REPOSITORY",
    description: "Gerenciamento de repositórios, commits e pull requests",
    envKeys: ["GITHUB_TOKEN"],
    status: "unknown",
    docsUrl: "https://docs.github.com/",
  },
  {
    id: "vercel",
    name: "Vercel",
    type: "DEPLOYMENT",
    description: "Deploy automático do frontend e serverless functions",
    envKeys: ["VERCEL_TOKEN", "VERCEL_TEAM_ID"],
    status: "unknown",
    docsUrl: "https://vercel.com/docs/rest-api",
  },
  {
    id: "coolify",
    name: "Coolify",
    type: "DEPLOYMENT",
    description: "Deploy self-hosted via Docker/VPS alternativo ao Vercel",
    envKeys: ["COOLIFY_API_URL", "COOLIFY_API_TOKEN"],
    status: "unknown",
    docsUrl: "https://coolify.io/docs/",
  },
  {
    id: "sentry",
    name: "Sentry",
    type: "MONITORING",
    description: "Monitoramento de erros e performance em produção",
    envKeys: ["SENTRY_DSN", "SENTRY_AUTH_TOKEN"],
    status: "unknown",
    docsUrl: "https://docs.sentry.io/",
  },
  {
    id: "posthog",
    name: "PostHog",
    type: "ANALYTICS",
    description: "Analytics de produto, eventos e feature flags",
    envKeys: ["NEXT_PUBLIC_POSTHOG_KEY", "NEXT_PUBLIC_POSTHOG_HOST"],
    status: "unknown",
    docsUrl: "https://posthog.com/docs",
  },
];

const typeColors: Record<string, string> = {
  AI:         "text-violet-300 bg-violet-500/10 border-violet-500/20",
  DATABASE:   "text-cyan-300 bg-cyan-500/10 border-cyan-500/20",
  REPOSITORY: "text-orange-300 bg-orange-500/10 border-orange-500/20",
  DEPLOYMENT: "text-emerald-300 bg-emerald-500/10 border-emerald-500/20",
  MONITORING: "text-red-300 bg-red-500/10 border-red-500/20",
  ANALYTICS:  "text-pink-300 bg-pink-500/10 border-pink-500/20",
};

export default function IntegrationsPage() {
  const [statuses, setStatuses] = useState<Record<string, EnvStatus>>({});

  useEffect(() => {
    // In production we'd call an API to check env vars server-side
    // For now, mark Anthropic as "check .env.local"
    setStatuses({
      anthropic: "unknown",
      supabase: "unknown",
      github: "unknown",
      vercel: "unknown",
      coolify: "unknown",
      sentry: "unknown",
      posthog: "unknown",
    });
  }, []);

  return (
    <div className="p-8 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white/90">Integrações</h1>
        <p className="text-sm text-white/40 mt-1">
          Configure as integrações externas via variáveis de ambiente em{" "}
          <code className="text-xs bg-white/8 px-1.5 py-0.5 rounded border border-white/10">.env.local</code>
        </p>
      </div>

      {/* Env file hint */}
      <div className="mb-6 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
        <div className="flex items-start gap-3">
          <svg className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
          <div>
            <p className="text-sm text-amber-300 font-medium">Configure o .env.local</p>
            <p className="text-xs text-amber-300/60 mt-0.5">
              Copie <code>.env.local.example</code> para <code>.env.local</code> e preencha as chaves abaixo.
              Reinicie o servidor após alterar as variáveis.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {providers.map((provider) => {
          const status = statuses[provider.id] ?? "unknown";

          return (
            <div
              key={provider.id}
              className="rounded-2xl border border-white/8 bg-white/[0.02] p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1.5">
                    <h3 className="font-semibold text-white/90">{provider.name}</h3>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${typeColors[provider.type] ?? typeColors.AI}`}>
                      {provider.type}
                    </span>
                    <div className={`flex items-center gap-1.5 text-xs font-medium ${
                      status === "configured" ? "text-emerald-400" :
                      status === "missing" ? "text-red-400" : "text-white/30"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        status === "configured" ? "bg-emerald-400" :
                        status === "missing" ? "bg-red-400" : "bg-white/20"
                      }`} />
                      {status === "configured" ? "Configurado" :
                       status === "missing" ? "Não configurado" : "Verificar .env.local"}
                    </div>
                  </div>
                  <p className="text-sm text-white/50 mb-3">{provider.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {provider.envKeys.map((key) => (
                      <code
                        key={key}
                        className="text-[11px] px-2 py-0.5 rounded bg-white/5 border border-white/8 text-white/50 font-mono"
                      >
                        {key}
                      </code>
                    ))}
                  </div>
                </div>
                {provider.docsUrl && (
                  <a
                    href={provider.docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-shrink-0 flex items-center gap-1.5 text-xs text-white/30 hover:text-white/60 transition-colors mt-0.5"
                  >
                    Docs
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                    </svg>
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
