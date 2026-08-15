"use client";

import { useEffect, useState } from "react";
import {
  getCareerApplications,
  createCareerApplication,
  updateCareerApplication,
  deleteCareerApplication,
} from "@/lib/store";
import type { CareerApplication } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/input";
import { formatDate } from "@/lib/utils";

const statusConfig: Record<CareerApplication["status"], { label: string; variant: "default" | "emerald" | "cyan" | "violet" | "red" | "yellow" }> = {
  APPLIED:      { label: "Aplicado",      variant: "default" },
  INTERVIEWING: { label: "Entrevistando", variant: "cyan" },
  OFFER:        { label: "Oferta!",       variant: "emerald" },
  REJECTED:     { label: "Rejeitado",     variant: "red" },
  ARCHIVED:     { label: "Arquivado",     variant: "default" },
};

const statusOrder: CareerApplication["status"][] = ["APPLIED", "INTERVIEWING", "OFFER", "REJECTED", "ARCHIVED"];

export default function CareerPage() {
  const [applications, setApplications] = useState<CareerApplication[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<CareerApplication | null>(null);
  const [form, setForm] = useState({
    company: "", position: "", jobUrl: "", notes: "", appliedDate: new Date().toISOString().split("T")[0],
    status: "APPLIED" as CareerApplication["status"],
  });

  function load() {
    setApplications(getCareerApplications());
  }

  useEffect(() => { load(); }, []);

  function openNew() {
    setEditingApp(null);
    setForm({ company: "", position: "", jobUrl: "", notes: "", appliedDate: new Date().toISOString().split("T")[0], status: "APPLIED" });
    setDialogOpen(true);
  }

  function openEdit(app: CareerApplication) {
    setEditingApp(app);
    setForm({
      company: app.company,
      position: app.position,
      jobUrl: app.jobUrl ?? "",
      notes: app.notes ?? "",
      appliedDate: app.appliedDate,
      status: app.status,
    });
    setDialogOpen(true);
  }

  function handleSave() {
    if (!form.company || !form.position) return;
    if (editingApp) {
      updateCareerApplication(editingApp.id, { ...form });
    } else {
      createCareerApplication({ ...form });
    }
    load();
    setDialogOpen(false);
  }

  function handleDelete(id: string) {
    if (!confirm("Excluir esta candidatura?")) return;
    deleteCareerApplication(id);
    load();
  }

  function cycleStatus(app: CareerApplication) {
    const idx = statusOrder.indexOf(app.status);
    const next = statusOrder[(idx + 1) % statusOrder.length];
    updateCareerApplication(app.id, { status: next });
    load();
  }

  // Stats
  const stats = {
    total: applications.length,
    interviewing: applications.filter((a) => a.status === "INTERVIEWING").length,
    offers: applications.filter((a) => a.status === "OFFER").length,
    active: applications.filter((a) => !["REJECTED", "ARCHIVED"].includes(a.status)).length,
  };

  return (
    <div className="p-8 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white/90">Career Tracker</h1>
          <p className="text-sm text-white/40 mt-1">
            Gerencie suas candidaturas e oportunidades de emprego.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={openNew}
          icon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          }
        >
          Nova Candidatura
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total", value: stats.total, color: "text-white/80" },
          { label: "Ativas", value: stats.active, color: "text-cyan-300" },
          { label: "Entrevistando", value: stats.interviewing, color: "text-yellow-300" },
          { label: "Ofertas", value: stats.offers, color: "text-emerald-300" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-white/8 bg-white/[0.02] p-4 text-center">
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-white/40 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Applications table */}
      {applications.length === 0 ? (
        <div className="text-center py-24">
          <div className="text-4xl mb-3">💼</div>
          <p className="text-base font-semibold text-white/50 mb-2">Nenhuma candidatura ainda</p>
          <p className="text-sm text-white/30 mb-6">
            Adicione candidaturas manualmente ou vincule a partir de um portfolio case.
          </p>
          <Button variant="primary" onClick={openNew}>Adicionar Candidatura</Button>
        </div>
      ) : (
        <div className="rounded-2xl border border-white/8 bg-white/[0.02] overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left px-5 py-3 text-xs text-white/30 font-medium uppercase tracking-wider">Empresa</th>
                <th className="text-left px-5 py-3 text-xs text-white/30 font-medium uppercase tracking-wider">Cargo</th>
                <th className="text-left px-5 py-3 text-xs text-white/30 font-medium uppercase tracking-wider">Status</th>
                <th className="text-left px-5 py-3 text-xs text-white/30 font-medium uppercase tracking-wider">Data</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {applications.map((app) => {
                const statusCfg = statusConfig[app.status];
                return (
                  <tr key={app.id} className="group hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="text-sm font-medium text-white/80">{app.company}</p>
                      {app.jobUrl && (
                        <a href={app.jobUrl} target="_blank" rel="noopener noreferrer"
                          className="text-xs text-violet-400 hover:text-violet-300 transition-colors">
                          Ver vaga →
                        </a>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-sm text-white/70">{app.position}</p>
                      {app.notes && <p className="text-xs text-white/30 mt-0.5 truncate max-w-48">{app.notes}</p>}
                    </td>
                    <td className="px-5 py-3.5">
                      <button onClick={() => cycleStatus(app)} className="hover:opacity-80 transition-opacity">
                        <Badge variant={statusCfg.variant} dot>{statusCfg.label}</Badge>
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-white/40">
                      {formatDate(app.appliedDate)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity justify-end">
                        <button onClick={() => openEdit(app)}
                          className="p-1.5 rounded hover:bg-white/10 text-white/40 hover:text-white/70 transition-colors">
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                        </button>
                        <button onClick={() => handleDelete(app.id)}
                          className="p-1.5 rounded hover:bg-red-500/10 text-white/40 hover:text-red-400 transition-colors">
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={editingApp ? "Editar Candidatura" : "Nova Candidatura"}
        size="md"
      >
        <div className="space-y-4">
          <Input label="Empresa" placeholder="Google, Nubank, Shopify..." value={form.company}
            onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))} />
          <Input label="Cargo" placeholder="Senior Frontend Engineer" value={form.position}
            onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))} />
          <Input label="URL da vaga" placeholder="https://jobs.lever.co/..." value={form.jobUrl}
            onChange={(e) => setForm((f) => ({ ...f, jobUrl: e.target.value }))} />
          <div>
            <label className="text-sm font-medium text-white/70 block mb-1.5">Status</label>
            <div className="grid grid-cols-3 gap-2">
              {statusOrder.slice(0, 4).map((s) => (
                <button key={s} onClick={() => setForm((f) => ({ ...f, status: s }))}
                  className={`py-1.5 rounded-lg border text-xs font-medium transition-all ${
                    form.status === s ? "border-violet-500/40 bg-violet-500/10 text-violet-300" : "border-white/10 bg-white/5 text-white/50"
                  }`}>
                  {statusConfig[s].label}
                </button>
              ))}
            </div>
          </div>
          <Input label="Data de aplicação" type="date" value={form.appliedDate}
            onChange={(e) => setForm((f) => ({ ...f, appliedDate: e.target.value }))} />
          <Textarea label="Notas" placeholder="Recruiter: Ana Silva, salário esperado: R$ 15k..." rows={2}
            value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
          <div className="flex gap-3 pt-1">
            <Button variant="primary" onClick={handleSave} className="flex-1">
              {editingApp ? "Salvar" : "Adicionar"}
            </Button>
            <Button variant="ghost" onClick={() => setDialogOpen(false)}>Cancelar</Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
