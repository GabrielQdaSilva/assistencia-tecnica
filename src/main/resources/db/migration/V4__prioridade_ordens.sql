-- ============================================
-- Coluna prioridade nas ordens de serviço
-- Valores: BAIXA | NORMAL | ALTA | URGENTE (padrao NORMAL)
-- ============================================
ALTER TABLE ordens ADD COLUMN prioridade VARCHAR(30) NOT NULL DEFAULT 'NORMAL';

ALTER TABLE ordens
    ADD CONSTRAINT chk_ordens_prioridade
    CHECK (prioridade IN ('BAIXA', 'NORMAL', 'ALTA', 'URGENTE'));

CREATE INDEX idx_ordens_prioridade ON ordens(prioridade);
