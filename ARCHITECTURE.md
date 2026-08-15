# ARCHITECTURE.md — IO Project OS Architecture Guide

## 1. Visão Geral da Arquitetura

O **IO Project OS** é projetado como uma arquitetura desacoplada e orientada a capacidades, onde a lógica de negócio do workflow é isolada das ferramentas de execução reais.

```text
                         ┌─────────────────────┐
                         │       USUÁRIO       │
                         │        IAN          │
                         └──────────┬──────────┘
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │    IO PROJECT OS    │
                         │      FRONTEND       │
                         └──────────┬──────────┘
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │   WORKFLOW ENGINE   │
                         └──────────┬──────────┘
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │ CAPABILITY ENGINE  │
                         └──────────┬──────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    │               │               │
                    ▼               ▼               ▼
                 AGENTS           MODELS         TOOLS
                    │               │               │
              ┌─────┼─────┐    ┌────┼────┐    ┌────┼─────┐
              │     │     │    │    │    │    │    │     │
           Claude OpenHands  Claude Gemini Ollama GitHub Coolify
           Code               │              │       Supabase
                              │              │       Sentry
                              └──────────────┘       PostHog
```

---

## 2. Camadas do Sistema

### 2.1 Interface & App Layer (Frontend/Backend API)
- **Next.js (App Router) & TypeScript**: Responsável pelo dashboard do workspace do projeto, controle das tarefas, visualização dos artefatos e interação com o usuário.
- **API Endpoints**: Next.js route handlers internos que servem de ponte entre a UI e o motor de workflow.

### 2.2 Workflow Engine
- O núcleo que gerencia a máquina de estados do projeto (`Phase`, `Stage`, `Gate`, `Approval`, `Task`).
- Controla a transição e a validação de regras de gates obrigatórios para cada fase (PENSAR, CRIAR, DOCUMENTAR, PUBLICAR, CRESCER).

### 2.3 Capability Engine & Integration Layer
- **Princípio Core**: *O IO Project OS não orquestra ferramentas diretamente; orquestra CAPACIDADES.*
- Todas as integrações externas (`AIProvider`, `ModelProvider`, `AgentProvider`, `DeploymentProvider`, etc.) devem ser abstraídas por interfaces unificadas. Nenhuma integração direta deve ser exposta nos componentes ou páginas.

---

## 3. Providers & Abstrações

As integrações de backend são divididas em interfaces de provedores especializados:

```text
Provider
├── AIProvider (AnthropicProvider, GoogleAIProvider, OpenAIProvider)
├── ModelProvider (OllamaProvider, etc.)
├── AgentProvider (ClaudeCodeProvider, OpenHandsProvider, AntigravityProvider)
├── ResearchProvider (Web, local documents)
├── DeploymentProvider (CoolifyProvider, VercelProvider)
├── RepositoryProvider (GitHub/Git API)
└── Monitoring/AnalyticsProvider (Sentry, PostHog)
```

---

## 4. Model Router & Execution Policy

O sistema desacopla o **AGENTE** do **MODELO** de execução por meio de políticas de execução (`ExecutionPolicy`):

- **CHEAP**: Prioriza modelos e runtimes locais/baratos (`Ollama`, `Gemini Flash`, `OpenHands`, `Coolify`).
- **BALANCED**: Equilíbrio dinâmico entre custo e capacidade.
- **QUALITY**: Prioriza os modelos mais avançados para tarefas complexas (`Claude 3.5 Sonnet`, `Claude Code`, `Gemini Pro`).
- **LOCAL_ONLY**: Utiliza exclusivamente a stack local (`Ollama`, `OpenHands`, `Git`, `Docker`).

---

## 5. Estrutura do Repositório

```text
io-project-os/
│
├── app/                  # Next.js App Router (Rotas e Páginas)
├── components/           # Componentes UI reutilizáveis (Design System & shadcn/ui)
│
├── features/             # Módulos de domínio de negócio isolados
│   ├── projects/         # Gerenciamento de projetos e metadados
│   ├── workflow/         # Máquina de estados do ciclo de vida
│   ├── agents/           # Definições de agentes (Strategist, Researcher, Critic, Developer)
│   ├── tasks/            # Definição e execução de tarefas de projeto
│   ├── artifacts/        # Histórico, versionamento e leitura de artefatos
│   ├── knowledge/        # Bases locais, NotebookLM, market research
│   ├── integrations/     # Gerenciador de credenciais e integrações instaladas
│   ├── deployments/      # Histórico e acionamento de deployments
│   └── career/           # Caso de portfólio, LinkedIn, resume e vagas
│
├── core/                 # Lógica de controle do sistema
│   ├── workflow/         # State machine logic
│   ├── capabilities/     # Definição de capacidades genéricas
│   ├── context/          # Gerenciador do ProjectContext unificado
│   ├── policies/         # Gestão de ExecutionPolicy
│   └── approvals/        # Gate approvals
│
├── providers/            # Implementação concreta das integrações externas
│   ├── ai/               # Anthropic, Google AI, OpenAI
│   ├── models/           # Ollama
│   ├── agents/           # Claude Code, OpenHands, Antigravity
│   ├── research/         # Web search, local document parsing
│   ├── knowledge/        # Supabase/Postgres vector embeddings
│   ├── github/           # GitHub repository, issues, secrets and PR management
│   ├── deployment/       # Coolify REST API Client, Vercel API Client
│   ├── monitoring/       # Sentry integrations
│   └── analytics/        # PostHog tracking
│
├── database/             # Banco de dados
│   ├── schema.sql        # Supabase schema definitions
│   └── migrations/       # Migrações do banco
│
├── prompts/              # Repositório de templates de prompts de sistema e agentes
├── specs/                # Modelos de templates para especificações e briefs
├── docs/                 # Documentações internas do projeto OS
├── tests/                # Suíte de testes (unitários, integração e E2E)
├── docker/               # Arquivos de infraestrutura local
└── README.md
```

---

## 6. Desenvolvimento Isolado via Git Worktrees

Para evitar que múltiplos agentes síncronos/assíncronos sobrescrevam o trabalho uns dos outros ou corrompam a branch de trabalho atual, o sistema suporta e incentiva o uso de **Git Worktrees**:

- O diretório principal reside em `project/main/`.
- Runtimes de agentes geram worktrees sob demanda em `worktrees/task-[id]/` para execução isolada.
- Commits e PRs são gerados diretamente a partir de suas respectivas worktrees após validações.

---

## 7. Segurança de Credenciais

- **Sem Chaves Hardcoded**: Toda API Key ou credencial deve ser armazenada em variáveis de ambiente (`.env.local`) ou no banco de dados com encriptação em repouso.
- **Configurações por Projeto**: Credenciais, permissões e chaves podem ser configuradas individualmente no escopo de cada `Project`.
