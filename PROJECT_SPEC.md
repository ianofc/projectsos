# PROJECT_SPEC.md — IO Project OS

## 1. Visão Geral do Produto

> **Um ambiente pessoal de orquestração de projetos que transforma uma ideia em software publicado e posteriormente em portfólio/oportunidades, executando um processo rígido de cinco fases através de agentes e ferramentas especializadas, sem exigir que o usuário fique alternando entre interfaces.**

**IO Project OS** não é:
* Um clone do Claude ou GPT.
* Um clone do OpenHands ou Claude Code.
* Um clone do Cursor ou VS Code.
* Um clone do Coolify ou Vercel.
* Um mero agregador de APIs ou chatbot genérico.
* Um gerenciador de tarefas comum.

Ele é o **maestro** que orquestra capacidades para entregar projetos ponta a ponta.

---

## 2. As 12 Regras Fundamentais (Regras de Ouro)

O desenvolvimento e a execução do IO Project OS devem respeitar estritamente estas regras:

* **REGRA 01**: O IO Project OS possui 5 fases obrigatórias:
  1. **PENSAR**
  2. **CRIAR**
  3. **DOCUMENTAR**
  4. **PUBLICAR**
  5. **CRESCER**
* **REGRA 02**: Nenhuma fase pode ser pulada.
* **REGRA 03**: Nenhuma fase pode ser considerada concluída sem satisfazer seus critérios de saída (Gates).
* **REGRA 04**: O usuário não deve precisar trocar de ferramenta para executar o fluxo normal.
* **REGRA 05**: APIs, CLIs, MCPs, agentes, chatbots e ferramentas locais são mecanismos de execução internos.
* **REGRA 06**: O usuário interage prioritariamente com o IO Project OS.
* **REGRA 07**: O sistema deve preservar contexto entre todas as fases.
* **REGRA 08**: O sistema deve registrar decisões, artefatos, tarefas, execuções e resultados.
* **REGRA 09**: A IA não pode avançar um Gate crítico sem aprovação humana.
* **REGRA 10**: Não reinventar ferramentas que já resolvem uma capacidade. Integrar quando possível.
* **REGRA 11**: Nenhuma integração externa deve ficar espalhada pelo código. Todas passam pela Integration/Capability Layer.
* **REGRA 12**: O projeto deve ser desenvolvido incrementalmente, com cada milestone funcionando antes de iniciar o próximo.

---

## 3. Critérios de Sucesso do MVP (O Teste do VivaBem)

O teste real do MVP consiste em iniciar um projeto fictício (por exemplo, **VivaBem**) e percorrer o fluxo completo sem sair da interface do IO Project OS:

1. **Ian cria ideia** -> 
2. **Fase PENSAR**: Agentes (Strategist, Researcher, Critic, Architect, Planner) analisam a ideia, geram o Project Brief, analisam alternativas e planejam o MVP -> 
3. **Aprovação**: Ian aprova o plano no Gate -> 
4. **Fase CRIAR**: O DeveloperAgent (via Claude Code, OpenHands ou Antigravity) gera o código e executa testes unitários -> 
5. **Fase DOCUMENTAR**: Gera automaticamente README, especificações, arquitetura e decisões de design -> 
6. **Fase PUBLICAR**: Faz o push para o GitHub, roda CI/CD via Coolify/Vercel e realiza health check -> 
7. **Fase CRESCER**: Gera o portfólio case, post para o LinkedIn/dev.to e adiciona a aplicação ao Career Tracker.

---

## 4. O Princípio Core

> **IO Project OS does not orchestrate tools. It orchestrates capabilities.**
>
> **The workflow is the product. Integrations are replaceable execution mechanisms.**
