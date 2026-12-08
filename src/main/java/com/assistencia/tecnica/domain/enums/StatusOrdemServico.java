package com.assistencia.tecnica.domain.enums;

import com.fasterxml.jackson.annotation.JsonValue;

public enum StatusOrdemServico {
    NA_FILA("Na Fila"),
    EM_ANALISE("Em Análise"),
    ORCAMENTO_APROVADO("Orçamento Aprovado"),
    EM_REPARO("Em Reparo"),
    PRONTO("Pronto"),
    ENTREGUE("Entregue"),
    CANCELADO("Cancelado");

    private final String descricao;

    StatusOrdemServico(String descricao) {
        this.descricao = descricao;
    }

    @JsonValue
    public String getDescricao() {
        return descricao;
    }

    public static StatusOrdemServico fromString(String value) {
        for (StatusOrdemServico s : values()) {
            if (s.name().equalsIgnoreCase(value) || s.descricao.equalsIgnoreCase(value)) {
                return s;
            }
        }
        throw new IllegalArgumentException("Status inválido: " + value);
    }
}