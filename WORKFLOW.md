# WORKFLOW.md — IO Project OS Workflow State Machine & Lifecycle

O **Workflow Engine** é o coração regulador do IO Project OS. Ele dita os estados do projeto, as transições permitidas e os gates de verificação de qualidade e aprovação.

---

## 1. Estados Globais do Projeto

O ciclo de vida de um projeto é representado por uma máquina de estados linear contendo estados de execução e de revisão, além de estados de erro e suspensão:

```text
       ┌───────────┐
       │   DRAFT   │
       └─────┬─────┘
             │
             ▼
      ┌─────────────┐
      │  THINKING   │ ◄──────┐
      └─────┬───────┘        │
             │               │
             ▼               │
    ┌─────────────────┐      │
    │ THINKING_REVIEW │ ─────┼─► [BLOCKED / FAILED]
    └───────┬─────────┘      │
             │               │
             ▼               │
   ┌───────────────────┐     │
   │ THINKING_APPROVED │ ────┘ (Se reaberto)
   └────────┬──────────┘
            │
            ▼
      ┌─────────────┐
      │  CREATING   │ ◄──────┐
      └─────┬───────┘        │
             │               │
             ▼               │
    ┌─────────────────┐      │
    │ CREATING_REVIEW │ ─────┼─► [BLOCKED / FAILED]
    └───────┬─────────┘      │
             │               │
             ▼               │
   ┌───────────────────┐     │
   │ CREATING_APPROVED │ ────┘ (Se refatoração necessária)
   └────────┬──────────┘
            │
            ▼
      ┌──────────────┐
      │ DOCUMENTING  │ ◄─────┐
      └─────┬────────┘       │
             │               │
             ▼               │
   ┌────────────────────┐    │
   │ DOCUMENTING_REVIEW │ ───┼─► [BLOCKED / FAILED]
   └────────┬───────────┘    │
             │               │
             ▼               │
  ┌──────────────────────┐   │
  │ DOCUMENTING_APPROVED │ ──┘ (Se documentação rejeitada)
  └─────────┬────────────┘
            │
            ▼
      ┌─────────────┐
      │ PUBLISHING  │ ◄──────┐
      └─────┬───────┘        │
             │               │
             ▼               │
    ┌─────────────────┐      │
    │  PUBLISH_REVIEW │ ─────┼─► [BLOCKED / FAILED]
    └───────┬─────────┘      │
             │               │
             ▼               │
      ┌─────────────┐        │
      │  PUBLISHED  │ ───────┘ (Se redeploy/hotfix)
      └─────┬───────┘
            │
            ▼
      ┌─────────────┐
      │   GROWING   │
      └─────┬───────┘
            │
            ▼
      ┌─────────────┐
      │  COMPLETED  │
      └─────────────┘
```

### Estados de Erro e Bloqueio
- **BLOCKED**: Dependência externa ou humana impedindo o progresso.
- **FAILED**: Erros catastróficos de execução (ex: build falhou persistentemente).
- **WAITING_FOR_USER**: Aguardando preenchimento de dados ou entrada manual.
- **WAITING_FOR_EXTERNAL_SERVICE**: Aguardando deploy no Coolify, resposta do GitHub Actions, etc.

---

## 2. As 5 Fases Obrigatórias & Critérios de Gate

### FASE 1: PENSAR (THINKING)
Fase dedicada a modelar o escopo e arquitetura do projeto.
- **Processo Interno**:
  1. Capturar ideia e entender o problema.
  2. Questionar premissas (Critic Agent).
  3. Pesquisar mercado/tecnologia (Researcher Agent).
  4. Analisar alternativas.
  5. Definir arquitetura e a stack técnica.
  6. Delimitar o MVP e o plano de execução (≤ 7 dias).
  7. Gerar o `Project Brief` consolidado.
- **Critérios de Saída do Gate (100% Obrigatórios)**:
  - [ ] Problema definido claramente.
  - [ ] Usuários-alvo identificados.
  - [ ] Hipóteses de valor registradas.
  - [ ] Pesquisa concluída com fontes salvas.
  - [ ] Riscos analisados e mitigados.
  - [ ] Arquitetura inicial desenhada.
  - [ ] Stack tecnológica selecionada.
  - [ ] Escopo do MVP definido.
  - [ ] Itens "Fora do Escopo" explícitos.
  - [ ] Plano detalhado em tarefas de ≤ 7 dias.
  - [ ] Project Brief gerado na pasta de artefatos.
  - [ ] Aprovação do Usuário (Ian).

### FASE 2: CRIAR (CREATING)
Fase de codificação e escrita de código.
- **Processo Interno**:
  1. Quebrar o MVP nas tarefas planejadas (`Task`).
  2. Acionar `DeveloperAgent` (via Claude Code, OpenHands ou Antigravity).
  3. Usar Git Worktrees para execução de tarefas.
  4. Escrever testes unitários e automatizados.
- **Critérios de Saída do Gate (100% Obrigatórios)**:
  - [ ] Todas as tarefas prioritárias concluídas.
  - [ ] Código passa em 100% dos testes locais configurados.
  - [ ] Linter e build local executam sem erros.
  - [ ] Aprovação de revisão humana do código e das funcionalidades principais.

### FASE 3: DOCUMENTAR (DOCUMENTING)
A documentação não é opcional e nasce no ciclo do workflow.
- **Processo Interno**:
  1. Geração automatizada da documentação a partir das decisões registradas.
  2. Implementação das especificações e guias.
- **Critérios de Saída do Gate (100% Obrigatórios)**:
  - [ ] `README.md` atualizado com instruções claras de setup.
  - [ ] `ARCHITECTURE.md` do projeto cobrindo o estado atual implementado.
  - [ ] `CONTRIBUTING.md` e `CHANGELOG.md` populados.
  - [ ] `API.md` (se aplicável) contendo contratos de endpoints.
  - [ ] `DECISIONS.md` (Architecture Decision Records) gerados.

### FASE 4: PUBLICAR (PUBLISHING)
Publicação do MVP em produção.
- **Processo Interno**:
  1. Git Push para branch principal.
  2. Execução de testes no CI (GitHub Actions).
  3. Acionamento do webhook/API de deploy do Coolify (ou Vercel).
  4. Validação de segurança básica.
- **Critérios de Saída do Gate (100% Obrigatórios)**:
  - [ ] Deploy concluído com sucesso.
  - [ ] Health check do endpoint de produção retornando status `200 OK`.
  - [ ] Logs livres de incidentes iniciais.
  - [ ] Monitoramento básico (Sentry/PostHog) inicializado.

### FASE 5: CRESCER (GROWING)
A fase final que converte o código em visibilidade profissional.
- **Processo Interno**:
  1. Geração de portfólio a partir do Project Context.
  2. Registro de aprendizados no Career Tracker.
- **Critérios de Saída do Gate (100% Obrigatórios)**:
  - [ ] GitHub README configurado de forma premium.
  - [ ] Portfolio Case gerado em formato Markdown.
  - [ ] Post de anúncio sugerido para LinkedIn e dev.to.
  - [ ] Ficha técnica adicionada ao Career Tracker para entrevistas.

---

## 3. Mecanismos Especiais de Controle

### 3.1 Sistema de Múltiplas Opiniões (Consenso)
Antes de gerar o Project Brief final, o sistema envia a ideia e a análise a modelos diferentes (ex: Claude e Gemini).
O Critic Agent compila as opiniões destacando:
1. Recomendações convergentes.
2. Divergências técnicas chaves.
3. Riscos ocultos apontados individualmente.
O relatório de consenso é apresentado de forma visual ao usuário antes da aprovação do Gate de Pensar.

### 3.2 Gestão de Contexto do Projeto (`ProjectContext`)
Para contornar o limite ou esquecimento de contexto clássico de IAs, o motor mantém um arquivo central persistido (`ProjectContext.json`) que agrega toda a árvore do projeto (ideia, decisões de arquitetura, histórico de tarefas executadas e deployment links). Apenas recortes necessários do `ProjectContext` são injetados nos prompts de cada agente executor.
