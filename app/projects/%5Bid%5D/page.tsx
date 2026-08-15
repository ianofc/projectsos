import Link from "next/link";
import { getProjectDetail } from "@/features/projects/actions";
import ProjectWorkspaceClient from "./ProjectWorkspaceClient";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ProjectWorkspacePage({ params }: Props) {
  const { id } = await params;
  
  let data = null;
  try {
    data = await getProjectDetail(id);
  } catch (error) {
    console.error("Error retrieving project details:", error);
  }

  // Not Found view
  if (!data) {
    return (
      <div className="min-h-screen bg-[hsl(240_10%_3.9%)] text-[hsl(0_0%_98%)] font-sans flex flex-col justify-between">
        <nav className="px-8 py-6 border-b border-white/5 bg-black/20">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
              <span className="text-xs font-black text-white">IO</span>
            </div>
            <span className="font-semibold text-white/90 tracking-tight">Project OS</span>
          </Link>
        </nav>
        
        <main className="flex-grow flex flex-col items-center justify-center text-center px-4 py-20">
          <div className="w-16 h-16 rounded-2xl bg-white/[0.02] border border-red-500/20 flex items-center justify-center mb-6">
            <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white/90">Projeto Não Encontrado</h1>
          <p className="max-w-md mx-auto text-sm text-white/40 mt-2 mb-8 leading-relaxed">
            O ID fornecido não corresponde a nenhum projeto registrado neste workspace, ou o identificador é inválido.
          </p>
          <Link
            href="/projects"
            className="px-6 py-3 rounded-full bg-white/5 border border-white/10 hover:border-white/20 text-white text-sm font-semibold transition-colors"
          >
            Voltar ao Painel de Projetos
          </Link>
        </main>

        <footer className="border-t border-white/5 px-8 py-6 text-center text-xs text-white/20">
          IO Project OS · v0.1.0 MVP
        </footer>
      </div>
    );
  }

  return (
    <ProjectWorkspaceClient
      initialProject={data.project}
      initialPhases={data.phases}
      initialGates={data.gates}
    />
  );
}
