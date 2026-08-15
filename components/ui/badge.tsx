"use client";

import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "violet" | "cyan" | "emerald" | "orange" | "pink" | "red" | "yellow";

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
  dot?: boolean;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: "bg-white/10 text-white/60 border-white/10",
  violet: "bg-violet-500/15 text-violet-300 border-violet-500/25",
  cyan: "bg-cyan-500/15 text-cyan-300 border-cyan-500/25",
  emerald: "bg-emerald-500/15 text-emerald-300 border-emerald-500/25",
  orange: "bg-orange-500/15 text-orange-300 border-orange-500/25",
  pink: "bg-pink-500/15 text-pink-300 border-pink-500/25",
  red: "bg-red-500/15 text-red-300 border-red-500/25",
  yellow: "bg-yellow-500/15 text-yellow-300 border-yellow-500/25",
};

const dotClasses: Record<BadgeVariant, string> = {
  default: "bg-white/60",
  violet: "bg-violet-400",
  cyan: "bg-cyan-400",
  emerald: "bg-emerald-400",
  orange: "bg-orange-400",
  pink: "bg-pink-400",
  red: "bg-red-400",
  yellow: "bg-yellow-400",
};

export function Badge({ variant = "default", children, className, dot }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border",
        variantClasses[variant],
        className
      )}
    >
      {dot && (
        <span className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", dotClasses[variant])} />
      )}
      {children}
    </span>
  );
}
