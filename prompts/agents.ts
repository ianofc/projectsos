import type { Project } from "@/lib/types";

export function buildThinkingPrompts(project: Project) {
  const base = `
Projeto: "${project.name}"
Descrição: ${project.description}
Ideia inicial do usuário: ${project.idea}
`.trim();

  return {
    strategist: {
      system: `Você é o Strategist do IO Project OS. Sua função é analisar a ideia de negócio, definir o problema central, os usuários-alvo e as hipóteses de valor. Responda em português, de forma estruturada e objetiva. Seja direto e pragmático.`,
      user: `${base}\n\nAnalise esta ideia e retorne um JSON com:\n{\n  "problem": "string — problema central que resolve",\n  "targetUsers": ["array", "de", "personas"],\n  "valueHypothesis": "string — hipótese de valor principal",\n  "marketSize": "string — estimativa do tamanho do mercado",\n  "differentiators": ["array", "de", "diferenciais"]\n}`,
    },
    researcher: {
      system: `Você é o Researcher do IO Project OS. Pesquise competidores, tecnologias disponíveis e tendências de mercado. Responda em português, com dados concretos.`,
      user: `${base}\n\nFaça uma análise de mercado e retorne um JSON com:\n{\n  "competitors": [{"name": "string", "strengths": ["array"], "weaknesses": ["array"]}],\n  "techTrends": ["array de tendências"],\n  "opportunityGaps": ["array de oportunidades"],\n  "sources": ["array de fontes/links relevantes sugeridos"]\n}`,
    },
    critic: {
      system: `Você é o Critic do IO Project OS. Questione premissas, identifique riscos e pontos cegos da ideia. Seja construtivo mas honesto. Responda em português.`,
      user: `${base}\n\nAponte os principais riscos e retorne um JSON com:\n{\n  "risks": [{"risk": "string", "severity": "HIGH|MEDIUM|LOW", "mitigation": "string"}],\n  "assumptions": ["premissas que podem estar erradas"],\n  "blindspots": ["pontos cegos identificados"],\n  "verdict": "string — veredicto geral (1 parágrafo)"\n}`,
    },
    architect: {
      system: `Você é o Architect do IO Project OS. Defina a arquitetura técnica e a stack tecnológica ideal para o MVP. Responda em português, com foco em pragmatismo e velocidade de entrega.`,
      user: `${base}\n\nDefina a arquitetura e retorne um JSON com:\n{\n  "architecture": "string — descrição da arquitetura (2-3 parágrafos)",\n  "techStack": {"frontend": "string", "backend": "string", "database": "string", "infra": "string", "other": ["array"]},\n  "keyDecisions": [{"decision": "string", "rationale": "string"}],\n  "mvpScope": ["funcionalidades do MVP"],\n  "outOfScope": ["o que não entra no MVP"]\n}`,
    },
    planner: {
      system: `Você é o Planner do IO Project OS. Crie um plano de execução detalhado em tarefas para entregar o MVP em até 7 dias. Responda em português.`,
      user: `${base}\n\nCrie o plano de tarefas e retorne um JSON com:\n{\n  "estimatedDays": number,\n  "tasks": [\n    {\n      "title": "string",\n      "description": "string",\n      "requirements": ["array"],\n      "acceptanceCriteria": ["array"],\n      "targetFiles": ["array de arquivos principais"]\n    }\n  ],\n  "summary": "string — resumo executivo do plano"\n}`,
    },
  };
}

export function buildDocumentationPrompts(project: Project) {
  const ctx = project.projectContext;
  const base = `
Projeto: "${project.name}"
Descrição: ${project.description}
Arquitetura: ${ctx.architecture || "Não definida"}
Tech Stack: ${ctx.techStack?.join(", ") || "Não definida"}
MVP Scope: ${ctx.mvpScope?.join(", ") || "Não definido"}
`.trim();

  return {
    readme: {
      system: `Você é o Documenter do IO Project OS. Gere documentação técnica de alta qualidade em Markdown. Use emojis com moderação. Responda em português.`,
      user: `${base}\n\nGere um README.md completo e profissional para este projeto. Inclua: visão geral, features, como rodar localmente, stack, estrutura de pastas, e contribuição. Retorne apenas o conteúdo Markdown, sem explicações adicionais.`,
    },
    architecture: {
      system: `Você é o Architect Documenter do IO Project OS. Gere documentação de arquitetura clara e detalhada. Responda em português.`,
      user: `${base}\n\nGere um ARCHITECTURE.md descrevendo: visão geral da arquitetura, camadas do sistema, fluxo de dados, decisões técnicas e diagrama ASCII simples. Retorne apenas o conteúdo Markdown.`,
    },
    decisions: {
      system: `Você é o ADR Writer do IO Project OS. Gere Architecture Decision Records (ADRs) no formato padrão. Responda em português.`,
      user: `${base}\n\nGere um DECISIONS.md com os principais ADRs do projeto (mínimo 3). Use o formato: # Título, ## Contexto, ## Decisão, ## Consequências. Retorne apenas o conteúdo Markdown.`,
    },
  };
}

export function buildGrowingPrompts(project: Project) {
  const ctx = project.projectContext;
  const base = `
Projeto: "${project.name}"
Descrição: ${project.description}
Problema resolvido: ${ctx.problem || "N/A"}
Usuários-alvo: ${ctx.targetUsers?.join(", ") || "N/A"}
Tech Stack: ${ctx.techStack?.join(", ") || "N/A"}
`.trim();

  return {
    portfolioCase: {
      system: `Você é o Portfolio Writer do IO Project OS. Crie portfolio cases impactantes para desenvolvedores que querem se destacar. Escreva em português, com linguagem profissional e persuasiva.`,
      user: `${base}\n\nGere um portfolio case completo e retorne um JSON com:\n{\n  "title": "string — título impactante",\n  "summary": "string — resumo de 2-3 frases",\n  "markdownContent": "string — portfolio case completo em Markdown (inclua contexto, desafio, solução, impacto, aprendizados, tech stack, links)"\n}`,
    },
    linkedinPost: {
      system: `Você é um especialista em marketing para desenvolvedores. Crie posts que geram engajamento real no LinkedIn. Responda em português.`,
      user: `${base}\n\nCrie um post de anúncio para o LinkedIn sobre o lançamento deste projeto. Deve ser autêntico, técnico mas acessível, com call-to-action. Máximo de 1300 caracteres. Retorne apenas o texto do post.`,
    },
    devToPost: {
      system: `Você é um technical writer especializado em dev.to. Crie artigos técnicos que ensinam algo valioso enquanto mostram o projeto. Responda em português.`,
      user: `${base}\n\nCrie o título e outline de um artigo técnico para dev.to sobre este projeto. Retorne um JSON com:\n{\n  "title": "string",\n  "tags": ["array", "de", "tags"],\n  "outline": ["string — seção 1", "string — seção 2", "..."]\n}`,
    },
  };
}
