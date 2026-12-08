package com.assistencia.tecnica.application.dto.response;

import java.time.Instant;

public record EstoqueDTO(
    Long id,
    String nome,
    String descricao,
    Integer quantidade,
    Integer estoqueMinimo,
    Double valorCusto,
    Double valorVenda,
    String categoria,
    String fornecedor,
    String localizacao,
    Boolean ativo,
    Instant criadoEm,
    Instant atualizadoEm
) {}