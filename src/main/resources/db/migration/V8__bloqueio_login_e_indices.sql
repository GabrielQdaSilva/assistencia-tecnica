-- ============================================
-- V8: Campos de bloqueio de login + limpeza refresh_tokens expirados
-- ============================================

-- 1) Adiciona campos para rate limiting persistente na tabela funcionarios
ALTER TABLE funcionarios ADD COLUMN IF NOT EXISTS tentativas_login INTEGER NOT NULL DEFAULT 0;
ALTER TABLE funcionarios ADD COLUMN IF NOT EXISTS bloqueado_ate TIMESTAMP WITH TIME ZONE;

CREATE INDEX IF NOT EXISTS idx_funcionarios_bloqueado_ate ON funcionarios(bloqueado_ate);

-- 2) Índice composto para validação eficiente de refresh tokens
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_valido ON refresh_tokens(jti, revoked_at, expires_at);