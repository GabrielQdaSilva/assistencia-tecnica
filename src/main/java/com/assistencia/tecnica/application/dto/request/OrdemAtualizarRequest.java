package com.assistencia.tecnica.application.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

public record OrdemAtualizarRequest(
    String aparelho,
    String tipoAparelho,
    String defeito,
    String diagnostico,
    String solucao,
    @DecimalMin(value = "0", message = "Valor de peças não pode ser negativo")
    BigDecimal valorPecas,
    @DecimalMin(value = "0", message = "Valor de mão de obra não pode ser negativo")
    BigDecimal valorMaoObra,
    String observacoes,
    String status,
    String prioridade,
    @NotNull(message = "Versão é obrigatória para controle de concorrência")
    @Positive(message = "Versão deve ser positiva")
    Long versao
) {}