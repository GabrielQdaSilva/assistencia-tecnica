# Assistência Técnica

Sistema de gestão para assistência técnica — projeto acadêmico do 2º semestre de Análise e Desenvolvimento de Sistemas.

## Funcionalidades

- Cadastro e gerenciamento de **funcionários**, **clientes** e **equipamentos**
- Controle de **ordens de serviço** com status (Na Fila, Em Análise, Orçamento Aprovado, Em Reparo, Pronto, Entregue, Cancelado) e prioridade
- **Dashboard** com analytics: total de ordens, faturamento, ticket médio, taxa de aprovação, equipamentos em garantia
- **Estoque** de peças e componentes com alerta de estoque mínimo
- **Mensagens** internas e **chamados** de suporte com conversa por chamado
- Área do **técnico** e área do **gerente** com visões distintas
- **Minha Conta** para técnico (perfil, suas OS)
- **Kanban** de ordens de serviço (arrastar para mudar status)
- Exportação de ordens e **chamados** para **CSV** e impressão de OS
- **Relatórios agregados** via API (`/api/relatorios/resumo`, `/api/relatorios/garantia-vencendo`, `/api/relatorios/faturamento-por-periodo`, `/api/relatorios/tecnico-performance`, `/api/estoque/baixo-estoque`)
- **Notificações** por e-mail (outbox pattern, retentativas, idempotência)
- **Autenticação JWT** com access/refresh tokens, revogação server-side

## Tecnologias

- **Frontend:** Angular 21, TypeScript, SCSS (design system próprio com tokens/mixins), RxJS, Standalone Components
- **Backend:** Spring Boot 3.3, Java 21, Spring Security, Spring Data JPA, Flyway, PostgreSQL/H2
- **Build:** Maven, npm
- **Container:** Docker, Docker Compose

## Pré-requisitos

- Java 21 (JDK)
- Maven 3.9+
- Node.js 20+ e npm 11+
- PostgreSQL 16 (opcional — usa H2 em memória por padrão)
- Docker & Docker Compose (opcional)

## Como rodar

### Opção 1: Docker Compose (recomendado)

```bash
docker compose up --build
```

- API: `http://localhost:8080` (Swagger em `/swagger-ui.html`)
- Frontend: `http://localhost:4200`
- Mailpit (e-mail dev): `http://localhost:8025`

### Opção 2: Desenvolvimento local (sem Docker)

**Terminal 1 — Backend:**
```bash
# Usa H2 em memória por padrão (zero config)
mvn spring-boot:run
```

**Terminal 2 — Frontend:**
```bash
cd site
npm install
npm start
```

- API: `http://localhost:8080` (Swagger em `/swagger-ui.html`)
- Frontend: `http://localhost:4200` (proxy `/api` → backend)

### Opção 3: PostgreSQL local

```bash
# Configure variáveis de ambiente
export DATABASE_URL=jdbc:postgresql://localhost:5432/assistencia_tecnica
export DB_USERNAME=postgres
export DB_PASSWORD=postgres
export JWT_SECRET=$(openssl rand -base64 48 | tr -d '\n')
mvn spring-boot:run
```

## Variáveis de ambiente

Copie `.env.example` para `.env` e ajuste conforme necessário:

```bash
cp .env.example .env
```

Principais variáveis:

| Variável | Descrição | Padrão |
|---|---|---|
| `DATABASE_URL` | JDBC URL do PostgreSQL | H2 em memória |
| `DB_USERNAME` | Usuário do banco | `sa` |
| `DB_PASSWORD` | Senha do banco | (vazio) |
| `JWT_SECRET` | **Obrigatório em prod** - Chave Base64URL ≥ 32 bytes para HS256 | Aleatória em dev |
| `CORS_ALLOWED_ORIGINS` | Origens CORS permitidas | `http://localhost:4200` |
| `MAIL_HOST` | SMTP host | `smtp.resend.com` |
| `MAIL_PORT` | SMTP porta | `587` |
| `MAIL_USERNAME` | SMTP usuário | `resend` |
| `MAIL_API_KEY` | SMTP senha / API key | (vazio) |
| `MAIL_FROM` | Remetente e-mails | `noreply@seudominio.com` |

> ⚠️ **Segurança:** Em produção, `JWT_SECRET` **deve** ser definida via variável de ambiente. A aplicação falha na inicialização se ausente ou curta (< 32 bytes).

## Credenciais de teste (apenas demonstração)

> As credenciais abaixo são **seed de desenvolvimento** e não devem ser usadas em produção.

| Cargo | Email | Senha |
|---|---|---|
| Técnico | joao@email.com | 1234 |
| Gerente | maria@email.com | 1234 |
| Admin | admin@email.com | 1234 |

## Roteiro de próximos passos

- [x] **Fase 2 — Modelo de dados:** Migration V7 para histórico de status da OS, trigger de baixa de estoque em `itens_ordem`, índices extras, seed idempotente; DER Mermaid no README
- [x] **Fase 3 — API:** Validações (CPF/CNPJ, email, telefone), erros padronizados, endpoints de relatório faltantes, contratos travados com Angular
- [x] **Fase 4 — Auth/Autorização:** Rate limit login, CORS por env, `.env.example` completo, JWT curto + refresh
- [x] **Fase 5 — Testes & Integração:** Smoke tests (auth, version conflict, pagination, Angular auth), Docker Compose full stack, README final

## Testes automatizados

```bash
# Roda todos os testes (inclui smoke tests de integração)
mvn test

# Roda apenas smoke tests
mvn test -Dtest=SmokeTests
```

**Smoke tests cobertos:**
- Auth: login, rate limiting (5 tentativas = bloqueio 5 min), refresh token rotation, reuse detection, logout, /me
- Ordens: paginação, filtros (prioridade, data), conflito de versão (optimistic lock)
- Relatórios: /resumo, /baixo-estoque, /health
- Validação: CPF/CNPJ, telefone BR

## Scripts disponíveis (raiz)

| Script | Descrição |
|---|---|
| `mvn spring-boot:run` | Inicia backend |
| `cd site && npm start` | Inicia frontend (dev server) |
| `cd site && npm run build` | Build de produção do Angular |
| `docker compose up --build` | Sobe stack completa |

## Estrutura

```
assistencia-tecnica/
├── src/main/java/...      # Backend Spring Boot
│   ├── application/       # Controllers, DTOs, mappers, services, exceptions
│   ├── domain/            # Entidades, repositórios, enums, services
│   ├── infrastructure/    # Security, JWT, filters
│   └── config/            # CORS, OpenAPI, Async, MethodSecurity
├── src/main/resources/
│   ├── application.yml    # Configuração
│   └── db/migration/      # Flyway migrations (V1..V8)
├── src/test/java/...      # Testes de integração (SmokeTests)
├── site/                  # Frontend Angular
│   ├── src/app/core/      # Services, guards, interceptors, pipes, types
│   ├── src/app/components/# UI components reutilizáveis
│   ├── src/app/pages/     # Páginas (login, áreas, minha conta)
│   └── src/styles.scss    # Design system (tokens, mixins)
├── docker-compose.yml     # Orquestração (Postgres, Mailpit, API, Frontend)
├── Dockerfile             # Backend image
├── site/Dockerfile.frontend # Frontend image
├── pom.xml                # Maven build
├── .env.example           # Exemplo de variáveis de ambiente
├── dev.sh                 # Script de dev (backend + frontend)
└── docs/                  # Documentação adicional (schema.sql, seed.sql)
```

## DER (Diagrama Entidade-Relacionamento)

```mermaid
erDiagram
    FUNCIONARIOS ||--o{ ORDENS : tecnico
    CLIENTES ||--o{ ORDENS : cliente
    EQUIPAMENTOS ||--o{ ORDENS : equipamento
    CLIENTES ||--o{ EQUIPAMENTOS : possui
    ORDENS ||--o{ ITENS_ORDEM : contem
    ESTOQUE ||--o{ ITENS_ORDEM : baixa
    ORDENS ||--o{ HISTORICO_STATUS_OS : historico
    FUNCIONARIOS ||--o{ HISTORICO_STATUS_OS : responsavel
    ORDENS ||--o{ MENSAGENS : chat
    CLIENTES ||--o{ CHAMADOS : solicitante
    EQUIPAMENTOS ||--o{ CHAMADOS : equipamento
    ORDENS ||--o{ CHAMADOS : origem
    FUNCIONARIOS ||--o{ REFRESH_TOKENS : tokens

    FUNCIONARIOS {
        BIGINT id PK
        VARCHAR nome
        VARCHAR cargo
        VARCHAR telefone
        VARCHAR email UK
        DECIMAL salario
        VARCHAR senha_hash
        BOOLEAN ativo
        INTEGER tentativas_login
        TIMESTAMP bloqueado_ate
        TIMESTAMP criado_em
        TIMESTAMP atualizado_em
        TIMESTAMP deletado_em
    }

    CLIENTES {
        BIGINT id PK
        VARCHAR nome
        VARCHAR email UK
        VARCHAR telefone
        VARCHAR cpf_cnpj UK
        VARCHAR tipo
        VARCHAR endereco
        VARCHAR cep
        VARCHAR cidade
        VARCHAR estado
        TEXT observacoes
        BOOLEAN ativo
        BOOLEAN consentimento_notificacao
        TIMESTAMP criado_em
        TIMESTAMP atualizado_em
        TIMESTAMP deletado_em
    }

    EQUIPAMENTOS {
        BIGINT id PK
        BIGINT cliente_id FK
        VARCHAR tipo
        VARCHAR marca
        VARCHAR modelo
        VARCHAR numero_serie UK
        TEXT defeito
        TEXT observacoes
        BOOLEAN ativo
        TIMESTAMP criado_em
        TIMESTAMP atualizado_em
        TIMESTAMP deletado_em
    }

    ORDENS {
        BIGINT id PK
        BIGINT tecnico_id FK
        BIGINT cliente_id FK
        BIGINT equipamento_id FK
        VARCHAR aparelho
        VARCHAR tipo_aparelho
        TEXT defeito
        TEXT diagnostico
        TEXT solucao
        DECIMAL valor_pecas
        DECIMAL valor_mao_obra
        DECIMAL valor_total
        VARCHAR status
        VARCHAR prioridade
        TIMESTAMP garantia_inicio
        TIMESTAMP garantia_fim
        TEXT observacoes
        BIGINT versao
        BOOLEAN ativo
        TIMESTAMP criado_em
        TIMESTAMP atualizado_em
        TIMESTAMP deletado_em
    }

    ESTOQUE {
        BIGINT id PK
        VARCHAR nome
        TEXT descricao
        INTEGER quantidade
        INTEGER estoque_minimo
        DECIMAL valor_custo
        DECIMAL valor_venda
        VARCHAR categoria
        VARCHAR fornecedor
        VARCHAR localizacao
        BOOLEAN ativo
        TIMESTAMP criado_em
        TIMESTAMP atualizado_em
        TIMESTAMP deletado_em
    }

    ITENS_ORDEM {
        BIGINT id PK
        BIGINT ordem_id FK
        BIGINT estoque_id FK
        VARCHAR descricao
        INTEGER quantidade
        DECIMAL valor_unitario
        DECIMAL valor_total
    }

    HISTORICO_STATUS_OS {
        BIGINT id PK
        BIGINT ordem_id FK
        VARCHAR status_anterior
        VARCHAR status_novo
        BIGINT responsavel_id FK
        TIMESTAMP alterado_em
        TEXT observacao
    }

    MENSAGENS {
        BIGINT id PK
        BIGINT ordem_id FK
        VARCHAR remetente
        VARCHAR remetente_nome
        TEXT texto
        BOOLEAN lida
        TIMESTAMP criado_em
    }

    CHAMADOS {
        BIGINT id PK
        BIGINT cliente_id FK
        BIGINT equipamento_id FK
        BIGINT ordem_id FK
        TEXT descricao
        VARCHAR status
        TEXT observacoes
        TIMESTAMP data
        BOOLEAN ativo
        TIMESTAMP criado_em
        TIMESTAMP atualizado_em
    }

    REFRESH_TOKENS {
        BIGINT id PK
        VARCHAR jti UK
        BIGINT funcionario_id FK
        TIMESTAMP expires_at
        TIMESTAMP revoked_at
    }
```

## Licença

Projeto acadêmico — uso livre para estudo.
