package com.assistencia.tecnica.application.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record EquipamentoCriarRequest(
    @NotNull(message = "Cliente ID é obrigatório")
    @Positive(message = "Cliente ID deve ser positivo")
    Long clienteId,

    @NotBlank(message = "Tipo é obrigatório")
    String tipo,

    @NotBlank(message = "Marca é obrigatória")
    String marca,

    @NotBlank(message = "Modelo é obrigatório")
    String modelo,

    String numeroSerie,

    String defeito,

    String observacoes
) {}