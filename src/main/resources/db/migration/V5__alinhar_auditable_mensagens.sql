-- ============================================
-- V5: Alinhar schema com entidades Auditable
-- Adiciona colunas atualizado_em e deletado_em na tabela mensagens
-- (timestamps gerenciados por JPA @LastModifiedDate/@CreatedDate)
-- ============================================

ALTER TABLE mensagens ADD COLUMN atualizado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW();
ALTER TABLE mensagens ADD COLUMN deletado_em TIMESTAMP WITH TIME ZONE;