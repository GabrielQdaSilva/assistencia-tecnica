-- ============================================
-- Tabela: notification_outbox
-- Eventos de notificação pendentes de envio.
-- Gravada na mesma transação da OS (outbox pattern).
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
    criado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deletado_em TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_outbox_status_tentativa ON notification_outbox(status, tentativa);
CREATE INDEX idx_outbox_ordem_id ON notification_outbox(ordem_id);

-- ============================================
-- Tabela: notification_history
-- Histórico de notificações (LGPD / auditoria).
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
    enviado_em TIMESTAMP WITH TIME ZONE,
    criado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deletado_em TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_history_ordem_id ON notification_history(ordem_id);
CREATE INDEX idx_history_criado_em ON notification_history(criado_em);