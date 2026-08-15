import Link from "next/link";
import { listProjects } from "@/features/projects/actions";
import { ProjectPhaseName } from "@/core/workflow/types";

export const dynamic = "force-dynamic";

const PHASE_COLORS: Record<
  ProjectPhaseName,
  { bg: string; border: string; glow: string; text: string; dot: string }
> = {
  THINKING: {
    bg: "from-violet-500/10 to-violet-500/2",
    border: "border-violet-500/20 group-hover:border-violet-500/40",
    glow: "shadow-violet-500/5 group-hover:shadow-violet-500/10",
    text: "text-violet-300",
    dot: "bg-violet-400",
  },
  CREATING: {
    bg: "from-cyan-500/10 to-cyan-500/2",
    border: "border-cyan-500/20 group-hover:border-cyan-500/40",
    glow: "shadow-cyan-500/5 group-hover:shadow-cyan-500/10",
    text: "text-cyan-300",
    dot: "bg-cyan-400",
  },
  DOCUMENTING: {
    bg: "from-emerald-500/10 to-emerald-500/2",
    border: "border-emerald-500/20 group-hover:border-emerald-500/40",
    glow: "shadow-emerald-500/5 group-hover:shadow-emerald-500/10",
    text: "text-emerald-300",
    dot: "bg-emerald-400",
  },
  PUBLISHING: {
    bg: "from-orange-500/10 to-orange-500/2",
    border: "border-orange-500/20 group-hover:border-orange-500/40",
    glow: "shadow-orange-500/5 group-hover:shadow-orange-500/10",
    text: "text-orange-300",
    dot: "bg-orange-400",
  },
  GROWING: {
    bg: "from-pink-500/10 to-pink-500/2",
    border: "border-pink-500/20 group-hover:border-pink-500/40",
    glow: "shadow-pink-500/5 group-hover:shadow-pink-500/10",
    text: "text-pink-300",
    dot: "bg-pink-400",
  },
};

export default async function ProjectsDashboard() {
  let projects = [];
  try {
    projects = await listProjects();
  } catch (error) {
    console.error("Error loading projects on dashboard:", error);
  }

  return (
    <div className="min-h-screen bg-[hsl(240_10%_3.9%)] text-[hsl(0_0%_98%)] font-sans overflow-x-hidden relative flex flex-col justify-between">
      {/* Background glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-violet-600/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-cyan-600/5 rounded-full blur-[120px]" />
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
          <Link href="/" className="text-white/50 hover:text-white/90 transition-colors">Página Inicial</Link>
          <Link
            href="/new"
            id="cta-new-project-dashboard"
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-all hover:shadow-lg hover:shadow-violet-500/20"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Novo Projeto
          </Link>
        </div>
      </nav>

      {/* Dashboard Main Content */}
      <main className="relative z-10 flex-grow max-w-6xl w-full mx-auto px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white/95">
              Seus Workspace Projects
            </h1>
            <p className="text-sm text-white/50 mt-1">
              Gerencie e acompanhe a evolução das suas ideias através das 5 fases obrigatórias.
            </p>
          </div>
        </div>

        {projects.length === 0 ? (
          <div className="text-center py-20 px-4 rounded-3xl border border-white/5 bg-white/[0.01] backdrop-blur-md">
            <div className="w-16 h-16 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 13.5h3.86a2.25 2.25 0 012.008 1.24l.885 1.77a2.25 2.25 0 002.007 1.24h1.98a2.25 2.25 0 002.007-1.24l.885-1.77a2.25 2.25 0 012.007-1.24h3.86m-18 0h18a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v4.5A2.25 2.25 0 002.25 13.5z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-white/80">Nenhum projeto inicializado</h3>
            <p className="max-w-md mx-auto text-sm text-white/40 mt-2 mb-8 leading-relaxed">
              Você ainda não tem nenhum projeto. Transforme sua primeira ideia em código iniciando agora.
            </p>
            <Link
              href="/new"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white font-bold transition-all hover:shadow-xl hover:shadow-violet-500/20"
            >
              Criar Meu Primeiro Projeto
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => {
              const theme = PHASE_COLORS[project.current_phase] || PHASE_COLORS.THINKING;
              const formattedDate = new Date(project.created_at).toLocaleDateString("pt-BR", {
                day: "numeric",
                month: "short",
                year: "numeric",
              });

              return (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="group relative rounded-2xl border bg-gradient-to-b p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col justify-between"
                  style={{
                    backgroundImage: `linear-gradient(to bottom, var(--tw-gradient-stops))`
                  }}
                  className={`group relative rounded-2xl border ${theme.border} bg-gradient-to-b ${theme.bg} p-6 backdrop-blur-sm shadow-sm ${theme.glow} transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col justify-between min-h-[220px]`}
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${theme.dot}`} />
                        <span className={`text-[10px] font-mono font-bold tracking-widest ${theme.text}`}>
                          {project.current_phase}
                        </span>
                      </div>
                      <span className="text-[10px] text-white/30 font-mono">{formattedDate}</span>
                    </div>

                    {/* Content */}
                    <h3 className="text-lg font-bold text-white/95 group-hover:text-white transition-colors line-clamp-1 mb-2">
                      {project.name}
                    </h3>
                    <p className="text-xs text-white/50 leading-relaxed line-clamp-3 mb-6">
                      {project.description || project.idea}
                    </p>
                  </div>

                  {/* State badge info */}
                  <div className="border-t border-white/5 pt-4 flex items-center justify-between text-[11px] text-white/40">
                    <span>Estado: <strong className="text-white/60 font-medium">{project.current_state}</strong></span>
                    <span className="flex items-center gap-1 text-violet-400 group-hover:translate-x-1 transition-transform">
                      Workspace
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 px-8 py-6 text-center text-xs text-white/20">
        IO Project OS · v0.1.0 MVP
      </footer>
    </div>
  );
}
