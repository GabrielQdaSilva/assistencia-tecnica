package com.assistencia.tecnica.application.dto.response;

import com.assistencia.tecnica.domain.enums.Prioridade;
import com.assistencia.tecnica.domain.enums.StatusOrdemServico;
import java.math.BigDecimal;
import java.time.Instant;

public record OrdemDTO(
    Long id,
    Long tecnicoId,
    String tecnicoNome,
    Long clienteId,
    String clienteNome,
    String clienteEmail,
    String clienteTelefone,
    Long equipamentoId,
    String equipamentoTipo,
    String equipamentoMarca,
    String equipamentoModelo,
    String aparelho,
    String tipoAparelho,
    String defeito,
    String diagnostico,
    String solucao,
    BigDecimal valorPecas,
    BigDecimal valorMaoObra,
    BigDecimal valorTotal,
    StatusOrdemServico status,
    String statusDescricao,
    Prioridade prioridade,
    Instant dataEntrada,
    Instant garantiaInicio,
    Instant garantiaFim,
    String observacoes,
    Instant criadoEm,
    Instant atualizadoEm,
    Long versao
) {}