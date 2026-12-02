package com.assistencia.tecnica.application.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record EstoqueCriarRequest(
    @NotBlank(message = "Nome é obrigatório")
    String nome,

    String descricao,

    @PositiveOrZero(message = "Quantidade não pode ser negativa")
    Integer quantidade,

    @PositiveOrZero(message = "Estoque mínimo não pode ser negativo")
    Integer estoqueMinimo,

    @DecimalMin(value = "0", message = "Valor de custo deve ser positivo")
    Double valorCusto,

    @DecimalMin(value = "0", message = "Valor de venda deve ser positivo")
    Double valorVenda,

    @NotBlank(message = "Categoria é obrigatória")
    String categoria,

    String fornecedor,

    String localizacao
) {}