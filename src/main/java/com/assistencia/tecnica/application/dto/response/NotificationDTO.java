package com.assistencia.tecnica.application.dto.response;

import java.time.Instant;

public record NotificationDTO(
    Long id,
    Long ordemId,
    String canal,
    String destinatario,
    String tipoEvento,
    String status,
    Integer tentativas,
    Instant enviadoEm,
    Instant criadoEm
) {}