# Arquitetura Técnica — io-project-os

> **Versão:** `0.1.0` | **Stack Principal:** `Node.js (TypeScript)`

## 1. Visão Topológica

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

## 2. Responsabilidade dos Módulos

### `app/`
- **Arquivos mapeados:** 22
- **Container próprio (Dockerfile):** Não
- **Propósito identificado:** Módulo `app`

### `components/`
- **Arquivos mapeados:** 8
- **Container próprio (Dockerfile):** Não
- **Propósito identificado:** Módulo `components`

### `core/`
- **Arquivos mapeados:** 2
- **Container próprio (Dockerfile):** Não
- **Propósito identificado:** Módulo `core`

### `database/`
- **Arquivos mapeados:** 1
- **Container próprio (Dockerfile):** Não
- **Propósito identificado:** Módulo `database`

### `features/`
- **Arquivos mapeados:** 1
- **Container próprio (Dockerfile):** Não
- **Propósito identificado:** Módulo `features`

### `lib/`
- **Arquivos mapeados:** 5
- **Container próprio (Dockerfile):** Não
- **Propósito identificado:** Módulo `lib`

### `prompts/`
- **Arquivos mapeados:** 1
- **Container próprio (Dockerfile):** Não
- **Propósito identificado:** Módulo `prompts`

### `tests/`
- **Arquivos mapeados:** 1
- **Container próprio (Dockerfile):** Não
- **Propósito identificado:** Módulo `tests`

## 3. Superfícies de Integração

- **Rotas HTTP mapeadas:** 0
- **Subcomandos CLI mapeados:** 0
- **Variáveis de ambiente detectadas:** 7

*Mantido pelo Agente CLIO (`Pantheon IO · penta-spec-cli`).*
