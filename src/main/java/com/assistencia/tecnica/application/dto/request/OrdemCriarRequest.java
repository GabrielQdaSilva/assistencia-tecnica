package com.assistencia.tecnica.application.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.List;

public record OrdemCriarRequest(
    @NotNull(message = "Técnico ID é obrigatório")
    @Positive(message = "Técnico ID deve ser positivo")
    Long tecnicoId,

    @NotNull(message = "Cliente ID é obrigatório")
    @Positive(message = "Cliente ID deve ser positivo")
    Long clienteId,

    @NotNull(message = "Equipamento ID é obrigatório")
    @Positive(message = "Equipamento ID deve ser positivo")
    Long equipamentoId,

    @NotBlank(message = "Aparelho é obrigatório")
    @Size(min = 2, message = "Aparelho deve ter pelo menos 2 caracteres")
    String aparelho,

    @NotBlank(message = "Tipo de aparelho é obrigatório")
    @Size(min = 2, message = "Tipo de aparelho deve ter pelo menos 2 caracteres")
    String tipoAparelho,

    @NotBlank(message = "Defeito é obrigatório")
    @Size(min = 5, message = "Defeito deve ter pelo menos 5 caracteres")
    String defeito,

    String diagnostico,

    String solucao,

    @DecimalMin(value = "0", message = "Valor de peças não pode ser negativo")
    BigDecimal valorPecas,

    @DecimalMin(value = "0", message = "Valor de mão de obra não pode ser negativo")
    BigDecimal valorMaoObra,

    String observacoes,

    String prioridade,

    List<CreateItemOrdemRequest> itens
) {
    public OrdemCriarRequest {
        valorPecas = valorPecas == null ? BigDecimal.ZERO : valorPecas;
        valorMaoObra = valorMaoObra == null ? BigDecimal.ZERO : valorMaoObra;
        itens = itens == null ? List.of() : itens;
    }
}