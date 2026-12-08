package com.assistencia.tecnica.application.dto.response;

import java.time.Instant;

public record ChamadoDTO(
    Long id,
    Long clienteId,
    String clienteNome,
    Long equipamentoId,
    String equipamentoNome,
    Long ordemId,
    String ordemStatus,
    String descricao,
    String status,
    String observacoes,
    Instant data,
    Boolean ativo,
    Instant criadoEm,
    Instant atualizadoEm
) {}