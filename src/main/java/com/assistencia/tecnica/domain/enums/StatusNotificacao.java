package com.assistencia.tecnica.domain.enums;

public enum StatusNotificacao {
    PENDENTE("Pendente"),
    ENVIADO("Enviado"),
    FALHOU("Falhou");

    private final String descricao;

    StatusNotificacao(String descricao) {
        this.descricao = descricao;
    }

    public String getDescricao() {
        return descricao;
    }
}