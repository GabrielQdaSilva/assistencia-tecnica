package com.assistencia.tecnica.domain.enums;

public enum CanalNotificacao {
    EMAIL("E-mail"),
    WHATSAPP("WhatsApp");

    private final String descricao;

    CanalNotificacao(String descricao) {
        this.descricao = descricao;
    }

    public String getDescricao() {
        return descricao;
    }
}