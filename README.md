# Assistência Técnica

Sistema de gestão para assistência técnica desenvolvido como projeto acadêmico do 2º semestre de Análise e Desenvolvimento de Sistemas.

## Funcionalidades

- Cadastro e gerenciamento de **funcionários**, **clientes** e **equipamentos**
- Controle de **ordens de serviço** com status (Na Fila, Em Análise, Orçamento Aprovado, Pronto, Entregue) e prioridade
- **Dashboard** com analytics: total de ordens, faturamento, ticket médio, taxa de aprovação, equipamentos em garantia
- **Estoque** de peças e componentes com alerta de estoque mínimo
- **Mensagens** internas e **chamados** de suporte
- Área do **técnico** e área do **gerente** com visões distintas
- **Kanban** de ordens de serviço (arrastar para mudar status)
- Exportação de ordens para **CSV** e impressão de OS
- **Relatórios agregados** via endpoint `/relatorios/resumo`

## Tecnologias

- **Frontend:** Angular 21, TypeScript, CSS vanilla (design system próprio)
- **Backend:** JSON Server (API REST fake) com middlewares customizados
- **Node.js** (runtime)

## Pré-requisitos

- Node.js (v20+)
- npm (v11+)

## Como rodar

### Opção 1: Tudo junto (recomendado)

```bash
# Instala dependências do frontend
npm install

# Inicia backend + frontend
npm run dev
```

O backend ficará em `http://localhost:3000` e o frontend em `http://localhost:4200`.

### Opção 2: Separado por terminal

**Terminal 1 — Backend:**
```bash
cd backend
npm install
npx json-server@1.0.0-beta.15 --watch db.json --port 3000
# ou use o servidor customizado:
node server.js
```

**Terminal 2 — Frontend:**
```bash
cd site
npm install
npm start
```

### Endpoints da API

| Recurso | Descrição |
|---|---|
| `/funcionarios` | CRUD de funcionários |
| `/clientes` | CRUD de clientes |
| `/equipamentos` | CRUD de equipamentos |
| `/ordens` | CRUD de ordens de serviço |
| `/estoque` | CRUD de peças/componentes |
| `/mensagens` | Mensagens vinculadas a ordens |
| `/chamados` | Chamados de suporte |
| `/relatorios/resumo` | Estatísticas agregadas (dashboard) |
| `/health` | Health check da API |

### Autenticação

Escritas (POST/PUT/PATCH/DELETE) exigem header `Authorization: Bearer <token>`. O frontend já envia automaticamente quando há usuário logado.

| Cargo | Email | Senha |
|---|---|---|
| Técnico | joao@email.com | 1234 |
| Gerente | maria@email.com | 1234 |
| Cliente | carlos@email.com | 1234 |

## Variáveis de ambiente

Copie `.env.example` para `.env` e ajuste conforme necessário:

```bash
cp .env.example .env
```

## Scripts disponíveis (raiz)

| Script | Descrição |
|---|---|
| `npm run backend` | Inicia apenas o backend (JSON Server customizado) |
| `npm run frontend` | Inicia apenas o frontend (Angular) |
| `npm run dev` | Inicia backend e frontend juntos |

## Estrutura

```
assistencia-tecnica/
├── backend/           # JSON Server + db.json (banco fake)
├── site/              # Frontend Angular 21
│   ├── src/app/core/  # Serviços, guards, interceptores, tipos
│   ├── src/app/pages/ # Páginas (login, cadastro, áreas, CRUD)
│   └── src/app/components/  # Componentes compartilhados
├── package.json       # Scripts raiz
├── dev.sh             # Script de início unificado
└── .env.example       # Exemplo de variáveis de ambiente
```

## Licença

Projeto acadêmico — uso livre para estudo.
