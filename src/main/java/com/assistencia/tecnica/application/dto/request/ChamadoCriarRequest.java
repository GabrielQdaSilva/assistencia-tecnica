package com.assistencia.tecnica.application.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record ChamadoCriarRequest(
    @NotNull(message = "Cliente ID é obrigatório")
    @Positive(message = "Cliente ID deve ser positivo")
    Long clienteId,

    @NotNull(message = "Equipamento ID é obrigatório")
    @Positive(message = "Equipamento ID deve ser positivo")
    Long equipamentoId,

    Long ordemId,

    @NotBlank(message = "Descrição é obrigatória")
    String descricao,

    String status,

    String observacoes
) {}