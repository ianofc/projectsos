"use client";

import { use, useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  getProject,
  getGate,
  getDeployments,
  createDeployment,
  updateDeployment,
  updateProject,
  toggleGateCriterion,
  approveGate,
  advanceProjectPhase,
} from "@/lib/store";
import type { Project, Gate, Deployment } from "@/lib/types";
import { GateChecklist } from "@/components/project/gate-checklist";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { formatRelative } from "@/lib/utils";

const deployStatusConfig: Record<Deployment["status"], { label: string; color: string; dot: string }> = {
  PENDING:  { label: "Pendente",  color: "text-white/50",   dot: "bg-white/30" },
  BUILDING: { label: "Building",  color: "text-yellow-300", dot: "bg-yellow-400" },
  READY:    { label: "Online",    color: "text-emerald-300",dot: "bg-emerald-400" },
  FAILED:   { label: "Falhou",    color: "text-red-300",    dot: "bg-red-400" },
};

export default function PublishingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [project, setProject] = useState<Project | null>(null);
  const [gate, setGate] = useState<Gate | null>(null);
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [provider, setProvider] = useState<"COOLIFY" | "VERCEL">("VERCEL");
  const [repoUrl, setRepoUrl] = useState("");
  const [deploying, setDeploying] = useState(false);
  const [approving, setApproving] = useState(false);
  const [healthStatus, setHealthStatus] = useState<"idle" | "checking" | "ok" | "error">("idle");

  const load = useCallback(() => {
    const p = getProject(id);
    if (!p) { router.push("/projects"); return; }
    setProject(p);
    setRepoUrl(p.repoUrl ?? "");
    setGate(getGate(id, "PUBLISHING") ?? null);
    setDeployments(getDeployments(id));
  }, [id, router]);

  useEffect(() => { load(); }, [load]);

  async function handleDeploy() {
    setDeploying(true);
    const dep = createDeployment(id, provider);

    // Simulate build + deploy
    updateDeployment(id, dep.id, { status: "BUILDING" });
    load();

    setTimeout(() => {
      updateDeployment(id, dep.id, {
        status: "READY",
        deploymentUrl: `https://${project!.name.toLowerCase().replace(/\s+/g, "-")}.vercel.app`,
        finishedAt: new Date().toISOString(),
        buildLogs: `✓ Build completed in 23s\n✓ Deployed to ${provider}\n✓ Edge network: 28 regions`,
      });
      if (repoUrl) updateProject(id, { repoUrl });
      load();
      setDeploying(false);
    }, 3000);
  }

  async function handleHealthCheck() {
    setHealthStatus("checking");
    const latest = deployments[0];
    if (!latest || latest.status !== "READY") {
      setTimeout(() => setHealthStatus("error"), 1000);
      return;
    }
    // Simulate health check
    setTimeout(() => setHealthStatus("ok"), 1500);
  }

  function handleToggle(criterionId: string) {
    if (!gate) return;
    const updated = toggleGateCriterion(id, "PUBLISHING", criterionId);
    setGate(updated);
  }

  async function handleApprove() {
    setApproving(true);
    try {
      approveGate(id, "PUBLISHING");
      advanceProjectPhase(id);
      router.push(`/projects/${id}/growing`);
    } finally {
      setApproving(false);
    }
  }

  if (!project || !gate) return null;

  const latestDeploy = deployments[0];

  return (
    <div className="p-8 max-w-5xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-white/30 mb-6">
        <Link href="/projects" className="hover:text-white/60">Projetos</Link>
        <span>/</span>
        <Link href={`/projects/${id}`} className="hover:text-white/60">{project.name}</Link>
        <span>/</span>
        <span className="text-orange-400">Publicar</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-orange-400 font-mono text-xs">FASE 04</span>
            <Badge variant="orange" dot>PUBLICAR</Badge>
          </div>
          <h1 className="text-2xl font-bold text-white/90">Deploy & Publicação</h1>
          <p className="text-sm text-white/40 mt-1">Configure e dispare o deploy do projeto.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-8">
        {/* Deploy config */}
        <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-5">
          <p className="text-sm font-semibold text-white/80 mb-4">Configuração do Deploy</p>

          {/* Provider selector */}
          <div className="mb-4">
            <p className="text-xs text-white/50 mb-2">Provedor de Deploy</p>
            <div className="grid grid-cols-2 gap-2">
              {(["VERCEL", "COOLIFY"] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setProvider(p)}
                  className={`py-2.5 rounded-lg border text-sm font-medium transition-all ${
                    provider === p
                      ? "border-orange-500/40 bg-orange-500/10 text-orange-300"
                      : "border-white/10 bg-white/5 text-white/50 hover:border-white/20"
                  }`}
                >
                  {p === "VERCEL" ? "▲ Vercel" : "🐳 Coolify"}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <Input
              label="Repository URL"
              placeholder="https://github.com/user/repo"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              hint="URL do repositório GitHub"
            />
          </div>

          <Button
            variant="primary"
            className="w-full"
            loading={deploying}
            onClick={handleDeploy}
            icon={
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
              </svg>
            }
          >
            {deploying ? "Fazendo deploy..." : "Disparar Deploy"}
          </Button>
        </div>

        {/* Latest deploy status */}
        <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-5">
          <p className="text-sm font-semibold text-white/80 mb-4">Status do Deploy</p>

          {!latestDeploy ? (
            <p className="text-sm text-white/30 text-center py-8">Nenhum deploy realizado</p>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-white/60">Status</span>
                <div className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${deployStatusConfig[latestDeploy.status].dot} ${latestDeploy.status === "BUILDING" ? "animate-pulse" : ""}`} />
                  <span className={`text-sm font-medium ${deployStatusConfig[latestDeploy.status].color}`}>
                    {deployStatusConfig[latestDeploy.status].label}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-white/60">Provedor</span>
                <span className="text-sm text-white/80">{latestDeploy.providerName}</span>
              </div>

              {latestDeploy.deploymentUrl && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/60">URL</span>
                  <a href={latestDeploy.deploymentUrl} target="_blank" rel="noopener noreferrer"
                    className="text-sm text-orange-400 hover:text-orange-300 transition-colors truncate ml-4">
                    {latestDeploy.deploymentUrl}
                  </a>
                </div>
              )}

              {latestDeploy.finishedAt && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/60">Concluído</span>
                  <span className="text-sm text-white/50">{formatRelative(latestDeploy.finishedAt)}</span>
                </div>
              )}

              {latestDeploy.buildLogs && (
                <pre className="mt-3 p-3 rounded-lg bg-black/30 text-xs text-emerald-400/80 font-mono leading-relaxed">
                  {latestDeploy.buildLogs}
                </pre>
              )}

              {/* Health check */}
              <div className="pt-2 border-t border-white/5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-white/70">Health Check</p>
                    {healthStatus === "ok" && <p className="text-xs text-emerald-400">✓ 200 OK — Aplicação operacional</p>}
                    {healthStatus === "error" && <p className="text-xs text-red-400">✗ Deploy não disponível</p>}
                    {healthStatus === "checking" && <p className="text-xs text-yellow-400 animate-pulse">Verificando...</p>}
                  </div>
                  <Button size="sm" variant="secondary" onClick={handleHealthCheck} loading={healthStatus === "checking"}>
                    Verificar
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Deploy history */}
      {deployments.length > 1 && (
        <div className="mb-8 rounded-2xl border border-white/8 bg-white/[0.02] p-5">
          <p className="text-sm font-semibold text-white/80 mb-4">Histórico de Deploys</p>
          <div className="space-y-2">
            {deployments.slice(1).map((dep) => (
              <div key={dep.id} className="flex items-center gap-3 py-2 border-t border-white/5 first:border-0">
                <span className={`w-2 h-2 rounded-full ${deployStatusConfig[dep.status].dot}`} />
                <span className={`text-sm ${deployStatusConfig[dep.status].color}`}>{dep.providerName}</span>
                <span className="text-xs text-white/30 ml-auto">{formatRelative(dep.createdAt)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <GateChecklist
        gate={gate}
        phase="PUBLISHING"
        onToggle={handleToggle}
        onApprove={handleApprove}
        approving={approving}
      />
    </div>
  );
}
