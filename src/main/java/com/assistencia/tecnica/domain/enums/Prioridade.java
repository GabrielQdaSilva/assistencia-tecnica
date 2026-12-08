package com.assistencia.tecnica.domain.enums;

import com.fasterxml.jackson.annotation.JsonValue;

public enum Prioridade {
    BAIXA("Baixa"),
    NORMAL("Normal"),
    ALTA("Alta"),
    URGENTE("Urgente");

    private final String descricao;

    Prioridade(String descricao) {
        this.descricao = descricao;
    }

    @JsonValue
    public String getDescricao() {
        return descricao;
    }

    public static Prioridade fromString(String value) {
        for (Prioridade p : values()) {
            if (p.name().equalsIgnoreCase(value) || p.descricao.equalsIgnoreCase(value)) {
                return p;
            }
        }
        throw new IllegalArgumentException("Prioridade inválida: " + value);
    }
}
