package com.assistencia.tecnica.application.dto.response;

import java.time.Instant;

public record EquipamentoDTO(
    Long id,
    Long clienteId,
    String clienteNome,
    String tipo,
    String marca,
    String modelo,
    String numeroSerie,
    String defeito,
    String observacoes,
    Boolean ativo,
    Instant criadoEm,
    Instant atualizadoEm
) {}