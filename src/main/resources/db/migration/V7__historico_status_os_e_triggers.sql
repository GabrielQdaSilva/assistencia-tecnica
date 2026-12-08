-- ============================================
-- V7: Tabela historico_status_os + índices extras
-- Triggers movidos para camada de serviço (OrdemService) para compatibilidade H2/PostgreSQL
-- ============================================

-- 1) Tabela de histórico de status da OS
CREATE TABLE historico_status_os (
    id BIGSERIAL PRIMARY KEY,
    ordem_id BIGINT NOT NULL REFERENCES ordens(id) ON DELETE CASCADE,
    status_anterior VARCHAR(30),
    status_novo VARCHAR(30) NOT NULL,
    responsavel_id INTEGER NOT NULL REFERENCES funcionarios(id) ON DELETE RESTRICT,
    alterado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    observacao TEXT
);

CREATE INDEX idx_historico_status_ordem ON historico_status_os(ordem_id);
CREATE INDEX idx_historico_status_alterado_em ON historico_status_os(alterado_em);

-- 2) Índices extras para performance de busca
CREATE INDEX IF NOT EXISTS idx_clientes_tipo ON clientes(tipo);
CREATE INDEX IF NOT EXISTS idx_equipamentos_numero_serie ON equipamentos(numero_serie);
CREATE INDEX IF NOT EXISTS idx_ordens_criado_em ON ordens(criado_em);
CREATE INDEX IF NOT EXISTS idx_ordens_atualizado_em ON ordens(atualizado_em);
CREATE INDEX IF NOT EXISTS idx_ordens_garantia_fim ON ordens(garantia_fim);
CREATE INDEX IF NOT EXISTS idx_itens_ordem_ordem ON itens_ordem(ordem_id);
CREATE INDEX IF NOT EXISTS idx_itens_ordem_estoque ON itens_ordem(estoque_id);
CREATE INDEX IF NOT EXISTS idx_mensagens_criado_em ON mensagens(criado_em);
CREATE INDEX IF NOT EXISTS idx_chamados_data ON chamados(data);
CREATE INDEX IF NOT EXISTS idx_chamados_criado_em ON chamados(criado_em);
CREATE INDEX IF NOT EXISTS idx_estoque_categoria ON estoque(categoria);
CREATE INDEX IF NOT EXISTS idx_estoque_ativo ON estoque(ativo);
CREATE INDEX IF NOT EXISTS idx_funcionarios_cargo ON funcionarios(cargo);
CREATE INDEX IF NOT EXISTS idx_funcionarios_ativo ON funcionarios(ativo);