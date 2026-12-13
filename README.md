# io-project-os

> *Integrante do ecossistema **MultiVerso IO · IO Santos Group** — documentação técnica mantida pelo **Agente CLIO** (`Pantheon IO · penta-spec-cli`).*

<div align="center">

**Um ambiente pessoal de orquestração de projetos que transforma uma ideia em software publicado e posteriormente em portfólio/oportunidades, executando um processo rígido de cinco fases através de agentes e ferramentas especializadas, sem exigir que o usuário f**

![Version](https://img.shields.io/badge/version-0.1.0-4f46e5)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-1E293B?logo=next.js&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![React](https://img.shields.io/badge/React-18+-61DAFB?logo=react&logoColor=black)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5+-3178C6?logo=typescript&logoColor=white)
![CLIO](https://img.shields.io/badge/CLIO_Docs-Pantheon_IO-059669)

</div>

---

## 📖 Sumário

- [Visão Geral](#-visão-geral)
- [Arquitetura & Fluxo](#-arquitetura--fluxo)
- [Stack & Tecnologias Reais](#-stack--tecnologias-reais)
- [Estrutura de Pastas](#-estrutura-de-pastas)
- [Comandos CLI & Scripts](#-comandos-cli--scripts)
- [Variáveis de Ambiente](#-variáveis-de-ambiente)
- [Documentação Completa (`docs/`)](#-documentação-completa-docs)
- [Como Executar Localmente](#-como-executar-localmente)
- [Testes & Qualidade](#-testes--qualidade)

---

## 🌟 Visão Geral

Um ambiente pessoal de orquestração de projetos que transforma uma ideia em software publicado e posteriormente em portfólio/oportunidades, executando um processo rígido de cinco fases através de agentes e ferramentas especializadas, sem exigir que o usuário f

| Dimensão | Estado Mapeado no Repositório |
| :--- | :--- |
| **Stack Principal** | `Node.js (TypeScript)` |
| **Versão** | `0.1.0` |
| **Base de Código** | `40` arquivo(s)-fonte · `1` arquivo(s) de teste |
| **Containerização** | Docker Compose + Dockerfiles disponíveis |
| **Endpoints / Scripts** | `0` rota(s) HTTP · `4` script(s) · `0` comando(s) CLI |

---

## 🏗️ Arquitetura & Fluxo

```mermaid
flowchart TB
    USER["Usuário / Cliente / API"]
    subgraph CORE["io-project-os (Node.js (TypeScript))"]
        app["app (22 arq.)"]
        components["components (8 arq.)"]
        core["core (2 arq.)"]
        database["database (1 arq.)"]
        features["features (1 arq.)"]
        lib["lib (5 arq.)"]
        prompts["prompts (1 arq.)"]
    end
    USER --> app
    app --> components
    components --> core
    core --> database
    database --> features
    features --> lib
    lib --> prompts
    subgraph INFRA["Dados, Mensageria & IA"]
        PG["PostgreSQL / pgvector"]
    end
    prompts -.-> PG
```

---

## 🛠️ Stack & Tecnologias Reais

| Categoria / Tecnologia | Status no Repositório |
| :--- | :--- |
| **CSS3** | Detectado nos manifestos e código-fonte real |
| **Docker** | Detectado nos manifestos e código-fonte real |
| **Next.js** | Detectado nos manifestos e código-fonte real |
| **Node.js** | Detectado nos manifestos e código-fonte real |
| **PostgreSQL** | Detectado nos manifestos e código-fonte real |
| **React** | Detectado nos manifestos e código-fonte real |
| **Supabase** | Detectado nos manifestos e código-fonte real |
| **Tailwind CSS** | Detectado nos manifestos e código-fonte real |
| **TypeScript** | Detectado nos manifestos e código-fonte real |

---

## 📁 Estrutura de Pastas

| Módulo | Caminho | Arquivos | Docker | Papel Identificado |
| :--- | :--- | :---: | :---: | :--- |
| **app** | `app/` | 22 | Não | Módulo `app` |
| **components** | `components/` | 8 | Não | Módulo `components` |
| **core** | `core/` | 2 | Não | Módulo `core` |
| **database** | `database/` | 1 | Não | Módulo `database` |
| **features** | `features/` | 1 | Não | Módulo `features` |
| **lib** | `lib/` | 5 | Não | Módulo `lib` |
| **prompts** | `prompts/` | 1 | Não | Módulo `prompts` |
| **tests** | `tests/` | 1 | Não | Módulo `tests` |

```text
projectsos/
├── .github/
│   └── workflows/
├── app/
│   ├── (app)/
│   ├── api/
│   ├── new/
│   ├── projects/
│   ├── favicon.ico
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── layout/
│   ├── project/
│   └── ui/
├── core/
│   └── workflow/
├── database/
│   └── schema.sql
├── docker/
│   └── Dockerfile
├── features/
│   └── projects/
├── lib/
│   ├── db.ts
│   ├── store.ts
│   ├── supabase.ts
│   ├── types.ts
│   └── utils.ts
├── prompts/
│   └── agents.ts
├── public/
│   ├── file.svg
│   ├── globe.svg
│   ├── next.svg
│   ├── vercel.svg
│   └── window.svg
├── tests/
│   └── hostile-qa.test.ts
├── .gitignore
├── AGENTS.md
├── ARCHITECTURE.md
├── CLAUDE.md
├── components.json
├── docker-compose.yml
├── eslint.config.mjs
├── next.config.ts
├── package-lock.json
├── package.json
├── postcss.config.mjs
├── PROJECT_SPEC.md
├── README.md
├── sprint.md
├── tsconfig.json
└── WORKFLOW.md
```

---

## ⚡ Comandos CLI & Scripts

- `npm run dev` → `next dev`
- `npm run build` → `next build`
- `npm run start` → `next start`
- `npm run lint` → `eslint`

---

## 🔐 Variáveis de Ambiente

Configure estas variáveis em um arquivo `.env` local (nunca versione segredos no Git):

```env
ANTHROPIC_API_KEY=
DATABASE_URL=
HOSTNAME=
IS_DOCKER=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_SUPABASE_URL=
NODE_ENV=
```

---

## 📚 Documentação Completa (`docs/`)

| Guia | Descrição |
| :--- | :--- |
| [**docs/ARCHITECTURE.md**](docs/ARCHITECTURE.md) | Topologia do sistema, diagrama Mermaid, responsabilidades dos módulos e superfícies de integração. |
| [**docs/CONTRIBUTING.md**](docs/CONTRIBUTING.md) | Fluxo de contribuição, padrões de commit e checklist de validação Zero-Trust. |

---

## 💻 Como Executar Localmente

### Node.js / Frontend

```bash
npm install
npm run dev
```

### Com Docker Compose

```bash
cp .env.example .env
docker compose up --build
```

---

## ✅ Testes & Qualidade

```bash
# Nenhum comando de teste automatizado detectado ainda
penta-spec doctor -p .
```

---

<div align="center">
Desenvolvido por <b>IO Santos Group / MultiVerso IO</b> · Documentado pelo <b>Agente CLIO (Pantheon IO)</b> em 2026-12-13 23:21 UTC
</div>
