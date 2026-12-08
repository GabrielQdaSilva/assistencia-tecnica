package com.assistencia.tecnica.application.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record CreateItemOrdemRequest(
    @NotNull(message = "Estoque ID é obrigatório")
    @Positive(message = "Estoque ID deve ser positivo")
    Long estoqueId,

    @NotBlank(message = "Descrição é obrigatória")
    @Size(min = 2, message = "Descrição deve ter pelo menos 2 caracteres")
    String descricao,

    @NotNull(message = "Quantidade é obrigatória")
    @Positive(message = "Quantidade deve ser positiva")
    Integer quantidade,

    @NotNull(message = "Valor unitário é obrigatório")
    @DecimalMin(value = "0.01", message = "Valor unitário deve ser maior que zero")
    BigDecimal valorUnitario
) {}