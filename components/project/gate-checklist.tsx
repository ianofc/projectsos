"use client";

import { cn } from "@/lib/utils";
import type { Gate, Phase } from "@/lib/types";
import { Button } from "@/components/ui/button";

interface GateChecklistProps {
  gate: Gate;
  phase: Phase;
  onToggle: (criterionId: string) => void;
  onApprove: () => void;
  approving?: boolean;
}

export function GateChecklist({
  gate,
  phase,
  onToggle,
  onApprove,
  approving = false,
}: GateChecklistProps) {
  const total = gate.criteria.length;
  const completed = gate.criteria.filter((c) => c.completed).length;
  const allDone = completed === total;

  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.02] overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-500/25 flex items-center justify-center">
            <svg className="w-3.5 h-3.5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-white/90">Gate de Aprovação</p>
            <p className="text-xs text-white/40">{completed}/{total} critérios concluídos</p>
          </div>
        </div>

        {gate.isPassed ? (
          <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Gate aprovado
          </span>
        ) : (
          <Button
            variant="primary"
            size="sm"
            disabled={!allDone}
            loading={approving}
            onClick={onApprove}
            icon={
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
          >
            {allDone ? "Aprovar Gate" : `Faltam ${total - completed}`}
          </Button>
        )}
      </div>

      {/* Progress bar */}
      <div className="h-0.5 bg-white/5">
        <div
          className={cn(
            "h-full transition-all duration-500",
            gate.isPassed ? "bg-emerald-500" : "bg-amber-500"
          )}
          style={{ width: `${(completed / total) * 100}%` }}
        />
      </div>

      {/* Criteria */}
      <div className="divide-y divide-white/5">
        {gate.criteria.map((criterion) => (
          <button
            key={criterion.id}
            onClick={() => !gate.isPassed && onToggle(criterion.id)}
            disabled={gate.isPassed}
            className={cn(
              "w-full flex items-center gap-3 px-5 py-3 text-left transition-colors",
              !gate.isPassed && "hover:bg-white/[0.02] cursor-pointer",
              gate.isPassed && "cursor-default"
            )}
          >
            <div
              className={cn(
                "w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 transition-all",
                criterion.completed
                  ? "bg-emerald-500 border-emerald-500"
                  : "border-white/20 bg-white/5"
              )}
            >
              {criterion.completed && (
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              )}
            </div>
            <span
              className={cn(
                "text-sm",
                criterion.completed ? "text-white/50 line-through" : "text-white/70"
              )}
            >
              {criterion.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
