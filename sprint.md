# Sprint 1: Fundação do Workspace e Inicialização do Workflow

Este documento detalha o planejamento do primeiro Sprint de desenvolvimento do **IO Project OS**. O objetivo principal é tirar o sistema do estado de esqueleto estático e criar a fundação de gerenciamento de projetos e persistência de dados.

---

## 1. Análise do Projeto Atual

Após analisar o repositório do **IO Project OS**, identificamos o seguinte estado:

* **Frontend (Next.js 16.3 + React 19 + Tailwind v4)**:
  * Possui apenas a rota raiz (`app/page.tsx`) com uma landing page estática detalhando as 5 fases do ciclo de vida e algumas regras de ouro.
  * Links e rotas como `/new`, `/projects`, `/agents`, `/integrations` e `/docs` estão no menu de navegação, mas os arquivos correspondentes ainda não existem (retornarão 404).
* **Banco de Dados (Supabase/PostgreSQL)**:
  * O arquivo `database/schema.sql` está estruturado e documentado. Ele define tabelas críticas para `projects`, `project_phases`, `gates`, `approvals`, `providers`, `integrations`, `tasks`, etc.
  * O cliente do Supabase está inicializado em `lib/supabase.ts` apontando para variáveis de ambiente.
* **Módulos de Domínio (`features/` e `core/`)**:
  * As pastas estruturais existem (ex: `core/workflow`, `features/projects`, `features/tasks`), mas estão vazias.

---

## 2. Escolha da Próxima Funcionalidade (Maior Impacto & Menor Complexidade)

### Funcionalidade Selecionada: **Workspace CRUD & Inicializador de Workflow (Fases e Gates)**

Para tornar o ecossistema operável, precisamos da capacidade de criar um projeto (que recebe a ideia inicial do usuário) e acompanhar seu estado. 

* **Por que Alto Impacto?**
  * É a porta de entrada para o sistema (**Regras 01 e 02**). Sem cadastrar um projeto e inicializar as fases no banco de dados, nenhum agente posterior (Strategist, Developer, etc.) terá contexto ou tarefas para executar.
  * Consolida a máquina de estados definida em `WORKFLOW.md` e persistida nas tabelas `projects`, `project_phases` e `gates`.
* **Por que Baixa Complexidade?**
  * Não exige orquestração de IAs multi-agentes ou integrações externas complexas nesta etapa.
  * Utiliza operações padrão de CRUD no Supabase através de React Forms com Next.js Server Actions.

*Nota de MVP:* Como a tabela `projects` exige `user_id` relacionado a `profiles` (que por sua vez referencia `auth.users`), implementaremos um mecanismo simples de **Mock User/Profile** (buscando um perfil padrão "Ian Santos" no banco de dados) para que possamos testar todo o fluxo local sem exigir autenticação completa no Supabase Auth imediatamente.

---

## 3. Divisão de Tarefas

O desenvolvimento desta funcionalidade será quebrado nas seguintes tarefas:

### **Tarefa 1: Migração do Banco de Dados & Seed de Usuário Mock**
* **Descrição**: Executar o arquivo `database/schema.sql` na instância local do Supabase / PostgreSQL. Criar um script ou instrução de seed para inserir um usuário/perfil mock (ID e nome padrão) que será associado aos projetos criados.
* **Estimativa**: Baixa.

### **Tarefa 2: Estrutura do Workflow Engine (Core)**
* **Descrição**: Criar a definição de tipos TypeScript do workflow e uma biblioteca utilitária no core para inicializar as 5 fases e o primeiro Gate (Fase 1: PENSAR) com seus critérios de conclusão baseados em `WORKFLOW.md`.
* **Estimativa**: Média.

### **Tarefa 3: Tela de Criação de Projetos (`/new`)**
* **Descrição**: Criar uma página `/new` com um formulário estilizado de acordo com o tema Dark do sistema (Glows, campos minimalistas e tipografia premium). O formulário capturará Nome, Descrição e a Ideia do projeto.
* **Estimativa**: Baixa.

### **Tarefa 4: Server Action de Criação e Inicialização de Projeto**
* **Descrição**: Implementar a lógica de backend que:
  1. Cria o registro na tabela `projects` associado ao usuário mock.
  2. Insere os registros de fases na tabela `project_phases` (com `THINKING` como `IN_PROGRESS` e as demais como `NOT_STARTED`).
  3. Insere a checklist do Gate da fase `THINKING` na tabela `gates`.
  4. Redireciona o usuário para a página de detalhes do projeto.
* **Estimativa**: Média.

### **Tarefa 5: Dashboard de Projetos (`/projects`)**
* **Descrição**: Criar a página de listagem `/projects` que busca e exibe todos os projetos cadastrados na conta do usuário, indicando a fase atual e seu status (ex: "Em Progresso na Fase PENSAR", "Aguardando Aprovação").
* **Estimativa**: Baixa.

### **Tarefa 6: Visualização do Projeto & Detalhamento do Gate (`/projects/[id]`)**
* **Descrição**: Desenhar a página do workspace do projeto. Ela deve exibir:
  1. O pipeline visual das 5 fases.
  2. Informações básicas (Nome, Ideia).
  3. A checklist interativa de critérios do Gate da fase atual (com o estado de conclusão vindo da tabela `gates`).
* **Estimativa**: Alta (UI premium interativa).

---

## 4. Critérios de Conclusão (Definition of Done)

O Sprint será considerado finalizado quando:
1. O formulário em `/new` enviar os dados com sucesso e persistir um projeto no banco de dados.
2. A criação do projeto gerar automaticamente:
   * 5 registros de fases vinculados (com progresso 0% e estados corretos).
   * 1 registro de Gate de `THINKING` com a JSON checklist inicializada.
3. O usuário conseguir navegar do painel principal para a lista de projetos (`/projects`) e visualizar o status de cada um.
4. Ao clicar em um projeto, o usuário visualizar a página `/projects/[id]` mostrando a barra de progresso visual das fases e a checklist do Gate atual.
5. **Observância de Next.js 16/React 19**: Acesso a `params` em `/projects/[id]/page.tsx` tratado como `Promise` e devidamente resolvido com `await`.
6. O build do projeto (`npm run build`) e o linter passarem sem erros.

---

## 5. Arquivos Afetados

Abaixo está o mapeamento dos arquivos que serão criados ou modificados:

* `[NEW]` [types.ts](file:///c:/Users/Ian%20Santos/ProjectOS/core/workflow/types.ts) — Definição dos enums de estado e interfaces de dados.
* `[NEW]` [gates-data.ts](file:///c:/Users/Ian%20Santos/ProjectOS/core/workflow/gates-data.ts) — Configurações padrões de critérios de gates.
* `[NEW]` [actions.ts](file:///c:/Users/Ian%20Santos/ProjectOS/features/projects/actions.ts) — Server Actions para inserção de projetos e inicialização do workflow.
* `[NEW]` [page.tsx](file:///c:/Users/Ian%20Santos/ProjectOS/app/new/page.tsx) — Formulário de criação de projeto.
* `[NEW]` [page.tsx](file:///c:/Users/Ian%20Santos/ProjectOS/app/projects/page.tsx) — Lista de projetos do usuário.
* `[NEW]` [page.tsx](file:///c:/Users/Ian%20Santos/ProjectOS/app/projects/%5Bid%5D/page.tsx) — Workspace detalhado do projeto com o pipeline das fases e a checklist.
* `[MODIFY]` [page.tsx](file:///c:/Users/Ian%20Santos/ProjectOS/app/page.tsx) — Ajuste nos links da home para redirecionar corretamente para as novas rotas.

---

## 6. Plano de Testes

Os seguintes cenários devem ser testados para validação:

### Testes Manuais de Fluxo (E2E)
1. **Acesso e Navegação**: Entrar na home, clicar em "Novo Projeto", preencher o formulário com a ideia "VivaBem" e enviar.
2. **Criação e Redirecionamento**: Confirmar que a criação redirecionou para `/projects/[id]`.
3. **Verificação Visual das Fases**: Na página do projeto, validar se a primeira fase (`PENSAR`) está com status ativo e as seguintes estão desativadas.
4. **Verificação do Banco de Dados**: Acessar o console do Supabase e rodar `select * from projects`, `select * from project_phases`, e `select * from gates` para validar se os registros correspondentes foram criados com dados consistentes.

### Testes de Robustez
* Tentar criar um projeto com nome ou ideia em branco (validar mensagens de erro no formulário).
* Tentar acessar uma rota `/projects/invalid-uuid` e verificar tratamento amigável de erro (Not Found).
