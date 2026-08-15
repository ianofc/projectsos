import { ProjectPhaseName } from "./types";

export const DEFAULT_GATE_CRITERIA: Record<ProjectPhaseName, string[]> = {
  THINKING: [
    "Problema definido claramente",
    "Usuários-alvo identificados",
    "Hipóteses de valor registradas",
    "Pesquisa concluída com fontes salvas",
    "Riscos analisados e mitigados",
    "Arquitetura inicial desenhada",
    "Stack tecnológica selecionada",
    "Escopo do MVP definido",
    "Itens 'Fora do Escopo' explícitos",
    "Plano detalhado em tarefas de <= 7 dias",
    "Project Brief gerado na pasta de artefatos",
    "Aprovação do Usuário (Ian)",
  ],
  CREATING: [
    "Todas as tarefas prioritárias concluídas",
    "Código passa em 100% dos testes locais configurados",
    "Linter e build local executam sem erros",
    "Aprovação de revisão humana do código e das funcionalidades principais",
  ],
  DOCUMENTING: [
    "README.md atualizado com instruções claras de setup",
    "ARCHITECTURE.md do projeto cobrindo o estado atual implementado",
    "CONTRIBUTING.md e CHANGELOG.md populados",
    "API.md contendo contratos de endpoints (se aplicável)",
    "DECISIONS.md (Architecture Decision Records) gerados",
  ],
  PUBLISHING: [
    "Deploy concluído com sucesso em ambiente de staging/produção",
    "Health check do endpoint de produção retornando status 200 OK",
    "Logs de inicialização livres de incidentes críticos",
    "Monitoramento básico (Sentry/PostHog) inicializado",
  ],
  GROWING: [
    "GitHub README configurado de forma premium",
    "Portfolio Case gerado em formato Markdown",
    "Post de anúncio sugerido para LinkedIn e dev.to",
    "Ficha técnica adicionada ao Career Tracker",
  ],
};

export function getInitialCriteria(phase: ProjectPhaseName): Record<string, boolean> {
  const criteria = DEFAULT_GATE_CRITERIA[phase] || [];
  return criteria.reduce((acc, item) => {
    acc[item] = false;
    return acc;
  }, {} as Record<string, boolean>);
}
