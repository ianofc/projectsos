"use client";

import { cn } from "@/lib/utils";
import type { Phase } from "@/lib/types";
import { PHASE_LABELS, PHASE_ORDER } from "@/lib/types";

const phaseConfig: Record<Phase, {
  color: string;
  bg: string;
  border: string;
  dot: string;
  ring: string;
}> = {
  THINKING:  { color: "text-violet-300",  bg: "bg-violet-500/15",  border: "border-violet-500/30",  dot: "bg-violet-400",  ring: "ring-violet-500/30" },
  CREATING:  { color: "text-cyan-300",    bg: "bg-cyan-500/15",    border: "border-cyan-500/30",    dot: "bg-cyan-400",    ring: "ring-cyan-500/30" },
  DOCUMENTING: { color: "text-emerald-300", bg: "bg-emerald-500/15", border: "border-emerald-500/30", dot: "bg-emerald-400", ring: "ring-emerald-500/30" },
  PUBLISHING:{ color: "text-orange-300",  bg: "bg-orange-500/15",  border: "border-orange-500/30",  dot: "bg-orange-400",  ring: "ring-orange-500/30" },
  GROWING:   { color: "text-pink-300",    bg: "bg-pink-500/15",    border: "border-pink-500/30",    dot: "bg-pink-400",    ring: "ring-pink-500/30" },
};

interface PhaseStepperProps {
  currentPhase: Phase;
  passedPhases?: Phase[];
  projectId?: string;
  className?: string;
  compact?: boolean;
}

export function PhaseStepper({
  currentPhase,
  passedPhases = [],
  projectId,
  className,
  compact = false,
}: PhaseStepperProps) {
  const currentIdx = PHASE_ORDER.indexOf(currentPhase);

  return (
    <div className={cn("flex items-center gap-0", className)}>
      {PHASE_ORDER.map((phase, idx) => {
        const cfg = phaseConfig[phase];
        const isCompleted = passedPhases.includes(phase) || idx < currentIdx;
        const isCurrent = phase === currentPhase;
        const isLocked = idx > currentIdx;

        return (
          <div key={phase} className="flex items-center">
            {/* Step */}
            <div
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all",
                isCurrent && `${cfg.bg} ${cfg.border} ring-2 ${cfg.ring}`,
                isCompleted && "bg-white/5 border-white/10",
                isLocked && "bg-transparent border-transparent opacity-40",
                compact ? "px-2 py-1" : "px-3 py-1.5"
              )}
            >
              {isCompleted ? (
                <svg className="w-3 h-3 text-white/50" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              ) : (
                <span className={cn("w-1.5 h-1.5 rounded-full", isCurrent ? cfg.dot : "bg-white/20")} />
              )}
              {!compact && (
                <span
                  className={cn(
                    "text-xs font-medium",
                    isCurrent ? cfg.color : isCompleted ? "text-white/50" : "text-white/25"
                  )}
                >
                  {PHASE_LABELS[phase]}
                </span>
              )}
            </div>

            {/* Connector */}
            {idx < PHASE_ORDER.length - 1 && (
              <div
                className={cn(
                  "h-px w-4",
                  idx < currentIdx ? "bg-white/20" : "bg-white/8"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
