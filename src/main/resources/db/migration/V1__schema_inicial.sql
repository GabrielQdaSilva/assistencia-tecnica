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
    criado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deletado_em TIMESTAMP WITH TIME ZONE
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
    criado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deletado_em TIMESTAMP WITH TIME ZONE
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
    criado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deletado_em TIMESTAMP WITH TIME ZONE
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
    garantia_inicio TIMESTAMP WITH TIME ZONE,
    garantia_fim TIMESTAMP WITH TIME ZONE,
    observacoes TEXT,
    ativo BOOLEAN NOT NULL DEFAULT true,
    versao INTEGER NOT NULL DEFAULT 0,
    criado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deletado_em TIMESTAMP WITH TIME ZONE
);

-- ============================================
-- Tabela: estoque (criada ANTES de itens_ordem por causa da FK)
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
    criado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deletado_em TIMESTAMP WITH TIME ZONE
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
    criado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- ============================================
-- Tabela: mensagens
-- ============================================
CREATE TABLE mensagens (
    id SERIAL PRIMARY KEY,
    ordem_id INTEGER NOT NULL REFERENCES ordens(id) ON DELETE CASCADE,
    remetente VARCHAR(20) NOT NULL CHECK (remetente IN ('TECNICO', 'CLIENTE')),
    remetente_nome VARCHAR(255) NOT NULL,
    texto TEXT NOT NULL,
    lida BOOLEAN NOT NULL DEFAULT false,
    criado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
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
    data TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    criado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deletado_em TIMESTAMP WITH TIME ZONE
);

-- ============================================
-- Indices
-- ============================================
CREATE INDEX idx_ordens_status ON ordens(status);
CREATE INDEX idx_ordens_tecnico_id ON ordens(tecnico_id);
CREATE INDEX idx_ordens_cliente_id ON ordens(cliente_id);
CREATE INDEX idx_ordens_ativo ON ordens(ativo);
CREATE INDEX idx_clientes_email ON clientes(email);
CREATE INDEX idx_clientes_cpf_cnpj ON clientes(cpf_cnpj);
CREATE INDEX idx_equipamentos_cliente_id ON equipamentos(cliente_id);
CREATE INDEX idx_mensagens_ordem_id ON mensagens(ordem_id);
CREATE INDEX idx_chamados_cliente_id ON chamados(cliente_id);
CREATE INDEX idx_chamados_status ON chamados(status);

-- ============================================
-- Constraint de status validos (ordens)
-- ============================================
ALTER TABLE ordens
    ADD CONSTRAINT chk_ordens_status
    CHECK (status IN ('NA_FILA', 'EM_ANALISE', 'ORCAMENTO_APROVADO', 'EM_REPARO', 'PRONTO', 'ENTREGUE', 'CANCELADO'));

-- ============================================
-- Constraint de versao nao negativo
-- ============================================
ALTER TABLE ordens
    ADD CONSTRAINT chk_ordens_versao_nao_negativo CHECK (versao >= 0);
