-- ============================================================================
-- schema.sql — Schema completo do banco (PostgreSQL)
-- Sistema de Assistência Técnica — disciplina de ADS
--
-- Este arquivo é gerado a partir das migrações Flyway
-- (src/main/resources/db/migration/V1..V4) e serve para:
--   1) criar o banco manualmente em qualquer PostgreSQL 14+:
--        createdb assistencia_tecnica
--        psql -d assistencia_tecnica -f docs/schema.sql
--   2) consultar a estrutura do banco sem rodar a aplicação
--
-- Normalmente você NÃO precisa dele: ao iniciar a API, o Flyway aplica as
-- migrações automaticamente (inclusive no H2 embarcado de desenvolvimento).
-- ============================================================================

-- ============================================
-- Tabela: funcionarios
-- ============================================
CREATE TABLE funcionarios (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    cargo VARCHAR(100) NOT NULL,
    telefone VARCHAR(20),
    email VARCHAR(255) UNIQUE,
    salario NUMERIC(10,2),
    senha_hash VARCHAR(255) NOT NULL,
    ativo BOOLEAN NOT NULL DEFAULT true,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deletado_em TIMESTAMPTZ
);

-- ============================================
-- Tabela: clientes
-- ============================================
CREATE TABLE clientes (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE,
    telefone VARCHAR(20),
    cpf_cnpj VARCHAR(20) UNIQUE,
    tipo VARCHAR(2),
    endereco VARCHAR(255),
    cep VARCHAR(10),
    cidade VARCHAR(100),
    estado VARCHAR(2),
    observacoes TEXT,
    ativo BOOLEAN NOT NULL DEFAULT true,
    consentimento_notificacao BOOLEAN NOT NULL DEFAULT true,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deletado_em TIMESTAMPTZ
);

-- ============================================
-- Tabela: equipamentos
-- ============================================
CREATE TABLE equipamentos (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
    tipo VARCHAR(100) NOT NULL,
    marca VARCHAR(100) NOT NULL,
    modelo VARCHAR(100) NOT NULL,
    numero_serie VARCHAR(100) UNIQUE,
    defeito TEXT,
    observacoes TEXT,
    ativo BOOLEAN NOT NULL DEFAULT true,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deletado_em TIMESTAMPTZ
);

-- ============================================
-- Tabela: ordens
-- ============================================
CREATE TABLE ordens (
    id SERIAL PRIMARY KEY,
    tecnico_id INTEGER NOT NULL REFERENCES funcionarios(id) ON DELETE RESTRICT,
    cliente_id INTEGER NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
    equipamento_id INTEGER NOT NULL REFERENCES equipamentos(id) ON DELETE CASCADE,
    aparelho VARCHAR(255) NOT NULL,
    tipo_aparelho VARCHAR(100) NOT NULL,
    defeito TEXT NOT NULL,
    diagnostico TEXT,
    solucao TEXT,
    valor_pecas NUMERIC(10,2) NOT NULL DEFAULT 0,
    valor_mao_obra NUMERIC(10,2) NOT NULL DEFAULT 0,
    valor_total NUMERIC(10,2) NOT NULL DEFAULT 0,
    status VARCHAR(50) NOT NULL DEFAULT 'NA_FILA',
    prioridade VARCHAR(30) NOT NULL DEFAULT 'NORMAL',
    garantia_inicio TIMESTAMPTZ,
    garantia_fim TIMESTAMPTZ,
    observacoes TEXT,
    ativo BOOLEAN NOT NULL DEFAULT true,
    versao BIGINT NOT NULL DEFAULT 0,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deletado_em TIMESTAMPTZ
);

-- ============================================
-- Tabela: estoque
-- ============================================
CREATE TABLE estoque (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    descricao TEXT,
    quantidade INTEGER NOT NULL DEFAULT 0,
    estoque_minimo INTEGER NOT NULL DEFAULT 5,
    valor_custo NUMERIC(10,2) NOT NULL,
    valor_venda NUMERIC(10,2) NOT NULL,
    categoria VARCHAR(100) NOT NULL,
    fornecedor VARCHAR(255),
    localizacao VARCHAR(100),
    ativo BOOLEAN NOT NULL DEFAULT true,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deletado_em TIMESTAMPTZ
);

-- ============================================
-- Tabela: itens_ordem
-- ============================================
CREATE TABLE itens_ordem (
    id SERIAL PRIMARY KEY,
    ordem_id INTEGER NOT NULL REFERENCES ordens(id) ON DELETE CASCADE,
    estoque_id INTEGER REFERENCES estoque(id) ON DELETE SET NULL,
    descricao VARCHAR(255) NOT NULL,
    quantidade INTEGER NOT NULL DEFAULT 1,
    valor_unitario NUMERIC(10,2) NOT NULL,
    valor_total NUMERIC(10,2) NOT NULL,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- Tabela: mensagens (chat da ordem)
-- ============================================
CREATE TABLE mensagens (
    id SERIAL PRIMARY KEY,
    ordem_id INTEGER NOT NULL REFERENCES ordens(id) ON DELETE CASCADE,
    remetente VARCHAR(20) NOT NULL CHECK (remetente IN ('TECNICO', 'CLIENTE')),
    remetente_nome VARCHAR(255) NOT NULL,
    texto TEXT NOT NULL,
    lida BOOLEAN NOT NULL DEFAULT false,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- Tabela: chamados
-- ============================================
CREATE TABLE chamados (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
    equipamento_id INTEGER NOT NULL REFERENCES equipamentos(id) ON DELETE CASCADE,
    ordem_id INTEGER REFERENCES ordens(id) ON DELETE SET NULL,
    descricao TEXT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'ABERTO',
    observacoes TEXT,
    data TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deletado_em TIMESTAMPTZ
);

-- ============================================
-- Tabela: notification_outbox (outbox pattern)
-- ============================================
CREATE TABLE notification_outbox (
    id BIGSERIAL PRIMARY KEY,
    ordem_id BIGINT NOT NULL REFERENCES ordens(id),
    tipo_evento VARCHAR(50) NOT NULL,
    canal VARCHAR(20) NOT NULL CHECK (canal IN ('EMAIL', 'WHATSAPP')),
    destinatario VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDENTE' CHECK (status IN ('PENDENTE', 'ENVIADO', 'FALHOU')),
    tentativa INTEGER NOT NULL DEFAULT 0,
    max_tentativas INTEGER NOT NULL DEFAULT 5,
    ultimo_erro TEXT,
    chave_idempotencia VARCHAR(255) NOT NULL UNIQUE,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- Tabela: refresh_tokens (revogação de refresh tokens / logout server-side)
-- ============================================
CREATE TABLE refresh_tokens (
    id SERIAL PRIMARY KEY,
    jti VARCHAR(36) NOT NULL UNIQUE,
    funcionario_id INTEGER NOT NULL REFERENCES funcionarios(id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ
);

-- ============================================
-- Índices
-- ============================================
CREATE INDEX idx_ordens_status ON ordens(status);
CREATE INDEX idx_ordens_tecnico_id ON ordens(tecnico_id);
CREATE INDEX idx_ordens_cliente_id ON ordens(cliente_id);
CREATE INDEX idx_ordens_ativo ON ordens(ativo);
CREATE INDEX idx_ordens_prioridade ON ordens(prioridade);
CREATE INDEX idx_clientes_email ON clientes(email);
CREATE INDEX idx_clientes_cpf_cnpj ON clientes(cpf_cnpj);
CREATE INDEX idx_equipamentos_cliente_id ON equipamentos(cliente_id);
CREATE INDEX idx_mensagens_ordem_id ON mensagens(ordem_id);
CREATE INDEX idx_chamados_cliente_id ON chamados(cliente_id);
CREATE INDEX idx_chamados_status ON chamados(status);
CREATE INDEX idx_outbox_status_tentativa ON notification_outbox(status, tentativa);
CREATE INDEX idx_outbox_ordem_id ON notification_outbox(ordem_id);

-- ============================================
-- Tabela: notification_history (histórico LGPD / auditoria)
-- O destinatário é armazenado máscarado.
-- ============================================
CREATE TABLE notification_history (
    id BIGSERIAL PRIMARY KEY,
    ordem_id BIGINT NOT NULL REFERENCES ordens(id),
    canal VARCHAR(20) NOT NULL,
    destinatario VARCHAR(255) NOT NULL,
    tipo_evento VARCHAR(50) NOT NULL,
    status VARCHAR(20) NOT NULL,
    tentativas INTEGER NOT NULL DEFAULT 0,
    ultimo_erro TEXT,
    enviado_em TIMESTAMPTZ,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_history_ordem_id ON notification_history(ordem_id);
CREATE INDEX idx_history_criado_em ON notification_history(criado_em);

CREATE INDEX idx_refresh_tokens_jti ON refresh_tokens(jti);
CREATE INDEX idx_refresh_tokens_funcionario ON refresh_tokens(funcionario_id);

-- ============================================
-- Constraints de domínio
-- ============================================
ALTER TABLE ordens
    ADD CONSTRAINT chk_ordens_status
    CHECK (status IN ('NA_FILA', 'EM_ANALISE', 'ORCAMENTO_APROVADO', 'EM_REPARO', 'PRONTO', 'ENTREGUE', 'CANCELADO'));

ALTER TABLE ordens
    ADD CONSTRAINT chk_ordens_prioridade
    CHECK (prioridade IN ('BAIXA', 'NORMAL', 'ALTA', 'URGENTE'));

ALTER TABLE ordens
    ADD CONSTRAINT chk_ordens_versao_nao_negativo CHECK (versao >= 0);
