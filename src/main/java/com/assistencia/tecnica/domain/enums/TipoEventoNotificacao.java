package com.assistencia.tecnica.domain.enums;

public enum TipoEventoNotificacao {
    CRIACAO("Criação de OS"),
    STATUS_ALTERADO("Alteração de status"),
    CANCELAMENTO("Cancelamento de OS");

    private final String descricao;

    TipoEventoNotificacao(String descricao) {
        this.descricao = descricao;
    }

    public String getDescricao() {
        return descricao;
    }
}