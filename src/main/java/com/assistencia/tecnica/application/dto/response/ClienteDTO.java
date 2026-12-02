package com.assistencia.tecnica.application.dto.response;

import java.time.Instant;

public record ClienteDTO(
    Long id,
    String nome,
    String email,
    String telefone,
    String cpfCnpj,
    String tipo,
    String endereco,
    String cep,
    String cidade,
    String estado,
    String observacoes,
    Boolean ativo,
    Instant criadoEm,
    Instant atualizadoEm
) {}