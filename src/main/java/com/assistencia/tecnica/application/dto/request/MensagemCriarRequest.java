package com.assistencia.tecnica.application.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record MensagemCriarRequest(
    @NotNull(message = "Ordem ID é obrigatório")
    @Positive(message = "Ordem ID deve ser positivo")
    Long ordemId,

    @NotBlank(message = "Remetente é obrigatório")
    String remetente,

    @NotBlank(message = "Nome do remetente é obrigatório")
    String remetenteNome,

    @NotBlank(message = "Texto não pode ser vazio")
    String texto
) {}