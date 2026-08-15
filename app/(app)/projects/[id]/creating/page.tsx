"use client";

import { use, useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  getProject,
  getGate,
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  toggleGateCriterion,
  approveGate,
  advanceProjectPhase,
} from "@/lib/store";
import type { Project, Gate, Task } from "@/lib/types";
import { GateChecklist } from "@/components/project/gate-checklist";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/input";
import { Dialog } from "@/components/ui/dialog";

const statusConfig: Record<Task["status"], { label: string; color: string; bg: string }> = {
  TODO:        { label: "A fazer",      color: "text-white/50",  bg: "bg-white/10" },
  IN_PROGRESS: { label: "Em progresso", color: "text-cyan-300",  bg: "bg-cyan-500/15" },
  REVIEW:      { label: "Em revisão",   color: "text-yellow-300",bg: "bg-yellow-500/15" },
  DONE:        { label: "Concluída",    color: "text-emerald-300",bg: "bg-emerald-500/15" },
  BLOCKED:     { label: "Bloqueada",    color: "text-red-300",   bg: "bg-red-500/15" },
  FAILED:      { label: "Falhou",       color: "text-red-400",   bg: "bg-red-500/20" },
};

const statusOrder: Task["status"][] = ["TODO", "IN_PROGRESS", "REVIEW", "DONE", "BLOCKED", "FAILED"];

export default function CreatingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [project, setProject] = useState<Project | null>(null);
  const [gate, setGate] = useState<Gate | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [approving, setApproving] = useState(false);

  const [form, setForm] = useState({
    title: "", description: "", requirements: "", acceptanceCriteria: "", targetFiles: "",
  });

  const load = useCallback(() => {
    const p = getProject(id);
    if (!p) { router.push("/projects"); return; }
    setProject(p);
    setGate(getGate(id, "CREATING") ?? null);
    setTasks(getTasks(id));
  }, [id, router]);

  useEffect(() => { load(); }, [load]);

  function openEdit(task: Task) {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description,
      requirements: task.requirements.join("\n"),
      acceptanceCriteria: task.acceptanceCriteria.join("\n"),
      targetFiles: task.targetFiles.join(", "),
    });
    setNewTaskOpen(true);
  }

  function closeDialog() {
    setNewTaskOpen(false);
    setEditingTask(null);
    setForm({ title: "", description: "", requirements: "", acceptanceCriteria: "", targetFiles: "" });
  }

  function handleSaveTask() {
    if (!form.title.trim()) return;
    const data = {
      title: form.title.trim(),
      description: form.description.trim(),
      requirements: form.requirements.split("\n").filter(Boolean),
      acceptanceCriteria: form.acceptanceCriteria.split("\n").filter(Boolean),
      targetFiles: form.targetFiles.split(",").map((f) => f.trim()).filter(Boolean),
    };

    if (editingTask) {
      updateTask(id, editingTask.id, data);
    } else {
      createTask(id, data);
    }
    load();
    closeDialog();
  }

  function handleDelete(taskId: string) {
    deleteTask(id, taskId);
    load();
  }

  function handleStatusCycle(task: Task) {
    const currentIdx = statusOrder.indexOf(task.status);
    const nextStatus = statusOrder[(currentIdx + 1) % statusOrder.length];
    updateTask(id, task.id, { status: nextStatus });
    load();
  }

  function handleToggle(criterionId: string) {
    if (!gate) return;
    const updated = toggleGateCriterion(id, "CREATING", criterionId);
    setGate(updated);
  }

  async function handleApprove() {
    setApproving(true);
    try {
      approveGate(id, "CREATING");
      advanceProjectPhase(id);
      router.push(`/projects/${id}/documenting`);
    } finally {
      setApproving(false);
    }
  }

  if (!project || !gate) return null;

  const byStatus = (status: Task["status"]) => tasks.filter((t) => t.status === status);
  const doneCount = byStatus("DONE").length;

  return (
    <div className="p-8 max-w-5xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-white/30 mb-6">
        <Link href="/projects" className="hover:text-white/60">Projetos</Link>
        <span>/</span>
        <Link href={`/projects/${id}`} className="hover:text-white/60">{project.name}</Link>
        <span>/</span>
        <span className="text-cyan-400">Criar</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-cyan-400 font-mono text-xs">FASE 02</span>
            <Badge variant="cyan" dot>CRIAR</Badge>
          </div>
          <h1 className="text-2xl font-bold text-white/90">Tarefas de Desenvolvimento</h1>
          <p className="text-sm text-white/40 mt-1">
            {tasks.length > 0
              ? `${doneCount}/${tasks.length} tarefas concluídas`
              : "Gerencie as tarefas do MVP."}
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => setNewTaskOpen(true)}
          icon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          }
        >
          Nova Tarefa
        </Button>
      </div>

      {/* Kanban-style columns */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {(["TODO", "IN_PROGRESS", "DONE"] as Task["status"][]).map((status) => {
          const cfg = statusConfig[status];
          const statusTasks = byStatus(status);

          return (
            <div key={status} className="rounded-2xl border border-white/8 bg-white/[0.02] overflow-hidden">
              <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold ${cfg.color}`}>{cfg.label}</span>
                </div>
                <span className="text-xs text-white/30 bg-white/5 rounded-full px-2 py-0.5">
                  {statusTasks.length}
                </span>
              </div>
              <div className="p-3 space-y-2 min-h-32">
                {statusTasks.map((task) => (
                  <div
                    key={task.id}
                    className="rounded-xl border border-white/8 bg-white/[0.03] hover:bg-white/[0.05] p-3 group transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="text-sm text-white/80 font-medium leading-snug">{task.title}</p>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                        <button
                          onClick={() => openEdit(task)}
                          className="p-1 rounded hover:bg-white/10 text-white/40 hover:text-white/70"
                        >
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(task.id)}
                          className="p-1 rounded hover:bg-red-500/10 text-white/40 hover:text-red-400"
                        >
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    {task.description && (
                      <p className="text-xs text-white/40 mb-2 line-clamp-2">{task.description}</p>
                    )}
                    <button
                      onClick={() => handleStatusCycle(task)}
                      className={`text-[10px] px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color} hover:opacity-80 transition-opacity cursor-pointer`}
                    >
                      {cfg.label} →
                    </button>
                  </div>
                ))}
                {statusTasks.length === 0 && (
                  <p className="text-xs text-white/20 text-center py-4">Nenhuma tarefa</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Blocked/Failed */}
      {(byStatus("BLOCKED").length > 0 || byStatus("FAILED").length > 0) && (
        <div className="mb-8 rounded-2xl border border-red-500/20 bg-red-500/5 p-4">
          <p className="text-sm font-semibold text-red-400 mb-3">⚠ Tarefas com problemas</p>
          <div className="space-y-2">
            {[...byStatus("BLOCKED"), ...byStatus("FAILED")].map((task) => (
              <div key={task.id} className="flex items-center gap-2 text-sm">
                <span className="text-red-400/60">{task.status === "BLOCKED" ? "Bloqueada" : "Falhou"}:</span>
                <span className="text-white/60">{task.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Gate */}
      <GateChecklist
        gate={gate}
        phase="CREATING"
        onToggle={handleToggle}
        onApprove={handleApprove}
        approving={approving}
      />

      {/* New/Edit Task Dialog */}
      <Dialog
        open={newTaskOpen}
        onClose={closeDialog}
        title={editingTask ? "Editar Tarefa" : "Nova Tarefa"}
        size="lg"
      >
        <div className="space-y-4">
          <Input
            label="Título"
            placeholder="Implementar autenticação de usuários"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          />
          <Textarea
            label="Descrição"
            placeholder="Detalhe o que precisa ser feito..."
            rows={3}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <Textarea
            label="Requisitos (um por linha)"
            placeholder="Usar JWT para autenticação&#10;Validar email e senha"
            rows={3}
            value={form.requirements}
            onChange={(e) => setForm((f) => ({ ...f, requirements: e.target.value }))}
          />
          <Textarea
            label="Critérios de Aceitação (um por linha)"
            placeholder="Login funciona com credenciais válidas&#10;Sessão expira em 24h"
            rows={3}
            value={form.acceptanceCriteria}
            onChange={(e) => setForm((f) => ({ ...f, acceptanceCriteria: e.target.value }))}
          />
          <Input
            label="Arquivos alvo (separados por vírgula)"
            placeholder="app/api/auth/route.ts, lib/auth.ts"
            value={form.targetFiles}
            onChange={(e) => setForm((f) => ({ ...f, targetFiles: e.target.value }))}
          />
          <div className="flex gap-3 pt-2">
            <Button variant="primary" onClick={handleSaveTask} className="flex-1">
              {editingTask ? "Salvar alterações" : "Criar tarefa"}
            </Button>
            <Button variant="ghost" onClick={closeDialog}>Cancelar</Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
