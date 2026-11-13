# Assistência Técnica

Sistema de gestão para assistência técnica desenvolvido como projeto acadêmico do 2º semestre de Análise e Desenvolvimento de Sistemas.

## Funcionalidades

- Cadastro e gerenciamento de **funcionários**, **clientes** e **equipamentos**
- Controle de **ordens de serviço** com status (Na Fila, Em Análise, Orçamento Aprovado, Pronto, Entregue) e prioridade
- **Dashboard** com analytics: total de ordens, faturamento, ticket médio, taxa de aprovação, equipamentos em garantia
- **Estoque** de peças e componentes com alerta de estoque mínimo
- **Mensagens** internas e **chamados** de suporte com conversa por chamado
- Área do **técnico** e área do **gerente** com visões distintas
- **Minha Conta** para cliente (pedidos, chat, chamados) e para **técnico** (perfil, suas OS)
- **Kanban** de ordens de serviço (arrastar para mudar status)
- Exportação de ordens e **chamados** para **CSV** e impressão de OS
- **Relatórios agregados** via API (`/relatorios/resumo`, `/relatorios/garantia-vencendo`, `/estoque/baixo-estoque`)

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
| Recurso | Método | Descrição | Autenticação |
|---|---|---|---|
| `/funcionarios` | GET/POST/PUT/DELETE | CRUD funcionários | Bearer para escrita |
| `/clientes` | GET/POST/PUT/DELETE | CRUD clientes | Bearer para escrita |
| `/equipamentos` | GET/POST/PUT/DELETE | CRUD equipamentos | Bearer para escrita |
| `/ordens` | GET/POST/PUT/DELETE | CRUD ordens de serviço | Bearer para escrita |
| `/estoque` | GET/POST/PUT/DELETE | CRUD peças | Bearer para escrita |
| `/estoque/baixo-estoque` | GET | Peças abaixo do mínimo | Não |
| `/mensagens` | GET/POST | Mensagens vinculadas a ordens | Bearer para escrita |
| `/chamados` | GET/POST/PUT/DELETE | CRUD chamados de suporte | Bearer para escrita |
| `/relatorios/resumo` | GET | Estatísticas agregadas | Não |
| `/relatorios/garantia-vencendo` | GET | Garantia vencendo/expirada | Não |
| `/health` | GET | Health check | Não |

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

## Melhorias aplicadas

- **Backend:** health check, relatórios agregados (`/relatorios/resumo`, `/relatorios/garantia-vencendo`), estoque baixo (`/estoque/baixo-estoque`), validação de entrada (email, CPF/CNPJ, telefone, obrigatórios), sanitização de senhas nas respostas, autenticação Bearer para escritas, `Dockerfile`, `package.json` próprio
- **Frontend:** interceptor HTTP global (401/403 com logout, erro de rede), lazy loading de rotas, pipes de máscara (telefone, CPF/CNPJ), export CSV de chamados, Minha Conta do Técnico, `environment.prod.ts`, proxy para `/relatorios`
- **Visual:** cards elevados, alertas coloridos, tabelas zebra, botões outline, skeleton aprimorado, scrollbar custom, focus-visible, tema claro/escuro
- **Docs:** README reescrito, `.env.example`, scripts úteis

## Scripts disponíveis (raiz)

| Script | Descrição |
|---|---|
| `npm run backend` | Inicia apenas o backend |
| `npm run frontend` | Inicia apenas o frontend |
| `npm run dev` | Inicia backend e frontend juntos |
| `npm run build:frontend` | Gera build de produção do Angular |
| `npm run lint:frontend` | Executa linter no frontend |

## Estrutura

```
assistencia-tecnica/
├── backend/           # JSON Server + db.json + server.js + Dockerfile
├── site/              # Frontend Angular 21
│   ├── src/app/core/  # Serviços, guards, interceptores, pipes, tipos
│   ├── src/app/pages/ # Páginas (login, cadastro, áreas, minha conta)
│   └── src/styles.css # Design system e melhorias visuais
├── docker-compose.yml # Orquestração backend + frontend
├── package.json       # Scripts raiz
├── dev.sh             # Script de início unificado
└── .env.example       # Exemplo de variáveis de ambiente
```

## Licença

Projeto acadêmico — uso livre para estudo.
