package com.assistencia.tecnica.application.mapper;

import com.assistencia.tecnica.application.dto.response.NotificationDTO;
import com.assistencia.tecnica.domain.model.NotificationHistory;

public final class NotificationMapper {
    private NotificationMapper() {}

    public static NotificationDTO toDto(NotificationHistory history) {
        return new NotificationDTO(
            history.getId(),
            history.getOrdemId(),
            history.getCanal() != null ? history.getCanal().name() : null,
            history.getDestinatario(),
            history.getTipoEvento() != null ? history.getTipoEvento().name() : null,
            history.getStatus() != null ? history.getStatus().name() : null,
            history.getTentativas(),
            history.getEnviadoEm(),
            history.getCriadoEm()
        );
    }
}