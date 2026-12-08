package com.assistencia.tecnica.application.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record EquipamentoAtualizarRequest(
    @NotNull(message = "Cliente ID é obrigatório")
    @Positive(message = "Cliente ID deve ser positivo")
    Long clienteId,

    String tipo,

    String marca,

    String modelo,

    String numeroSerie,

    String defeito,

    String observacoes,

    Boolean ativo
) {}