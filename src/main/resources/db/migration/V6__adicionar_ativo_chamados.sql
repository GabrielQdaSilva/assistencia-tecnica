-- ============================================
-- V6: Adicionar coluna ativo na tabela chamados
-- (timestamps gerenciados por JPA @LastModifiedDate/@CreatedDate)
-- ============================================

ALTER TABLE chamados ADD COLUMN ativo BOOLEAN NOT NULL DEFAULT true;
