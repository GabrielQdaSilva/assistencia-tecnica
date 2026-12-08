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
./mvnw spring-boot:run
# ou no Windows:
mvnw.cmd spring-boot:run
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
./mvnw spring-boot:run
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

## Endpoints da API

Base path: `/api`

| Recurso | Métodos | Descrição |
|---|---|---|
| `/auth/login` | POST | Login (retorna accessToken + refreshToken) |
| `/auth/refresh` | POST | Renovar access token |
| `/auth/logout` | POST | Revogar refresh token |
| `/auth/me` | GET | Perfil do usuário autenticado |
| `/funcionarios` | GET, POST, PUT, DELETE | CRUD funcionários |
| `/clientes` | GET, POST, PUT, DELETE | CRUD clientes |
| `/equipamentos` | GET, POST, PUT, DELETE | CRUD equipamentos |
| `/ordens` | GET, POST, PATCH, DELETE | CRUD ordens de serviço |
| `/ordens/{id}/status` | PATCH | Alterar status (máquina de estados) |
| `/estoque` | GET, POST, PUT, DELETE | CRUD peças |
| `/estoque/baixo-estoque` | GET | Itens abaixo do mínimo |
| `/mensagens` | GET, POST, PATCH | Mensagens vinculadas a ordens |
| `/chamados` | GET, POST, PUT, DELETE | CRUD chamados de suporte |
| `/relatorios/resumo` | GET | Estatísticas agregadas |
| `/relatorios/garantia-vencendo` | GET | Garantia vencendo/expirada |
| `/relatorios/faturamento-por-periodo` | GET | Faturamento por dia no intervalo |
| `/relatorios/tecnico-performance` | GET | Performance por técnico |
| `/backup/exportar` | GET | Exportar backup JSON (apenas gerente) |
| `/backup/importar` | POST | Importar backup (placeholder) |
| `/health` | GET | Health check (Actuator) |

### Paginação

Endpoints de listagem aceitam:
- `page` (base 0, default 0)
- `size` / `limit` (default 20)
- `sort` (ex: `criadoEm,desc`)

Resposta padronizada:
```json
{
  "data": [...],
  "total": 100,
  "page": 0,
  "limit": 20,
  "totalPages": 5
}
```

### Autenticação

Todas as rotas (exceto `/auth/login`, `/auth/refresh`, `/auth/logout`, `/health`, Swagger) exigem header:
```
Authorization: Bearer <access_token>
```

Roles: `GERENTE`, `TECNICO`, `ATENDENTE`

| Cargo | Email (seed dev) | Senha |
|---|---|---|
| Técnico | joao@email.com | 1234 |
| Gerente | maria@email.com | 1234 |
| Admin | admin@email.com | 1234 |

## Scripts disponíveis (raiz)

| Script | Descrição |
|---|---|
| `mvnw.cmd spring-boot:run` | Inicia backend (Windows) |
| `./mvnw spring-boot:run` | Inicia backend (Linux/Mac) |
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
│   └── db/migration/      # Flyway migrations (V1..V5)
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
└── legacy/                # Arquivos legados (JSON Server, mocks)
```

## Licença

Projeto acadêmico — uso livre para estudo.
