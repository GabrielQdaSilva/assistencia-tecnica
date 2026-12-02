package com.assistencia.tecnica.application.dto.response;

import java.time.Instant;

public record FuncionarioDTO(
    Long id,
    String nome,
    String cargo,
    String telefone,
    String email,
    Double salario,
    Boolean ativo,
    Instant criadoEm,
    Instant atualizadoEm
) {}