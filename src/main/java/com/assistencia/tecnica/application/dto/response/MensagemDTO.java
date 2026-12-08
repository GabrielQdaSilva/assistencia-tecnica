package com.assistencia.tecnica.application.dto.response;

import java.time.Instant;

public record MensagemDTO(
    Long id,
    Long ordemId,
    String ordemAparelho,
    String clienteNome,
    String remetente,
    String remetenteNome,
    String texto,
    Boolean lida,
    Instant criadoEm
) {}