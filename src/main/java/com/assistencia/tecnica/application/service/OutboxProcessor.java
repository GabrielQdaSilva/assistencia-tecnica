package com.assistencia.tecnica.application.service;

import com.assistencia.tecnica.domain.enums.StatusNotificacao;
import com.assistencia.tecnica.domain.model.NotificationOutbox;
import com.assistencia.tecnica.domain.repository.NotificationOutboxRepository;
import java.util.List;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class OutboxProcessor {

    private final NotificationOutboxRepository outboxRepository;
    private final NotificationService notificationService;

    public OutboxProcessor(NotificationOutboxRepository outboxRepository,
                           NotificationService notificationService) {
        this.outboxRepository = outboxRepository;
        this.notificationService = notificationService;
    }

    @Scheduled(fixedDelayString = "${app.notification.poll-interval-ms:30000}")
    @Transactional
    public void processarOutbox() {
        List<NotificationOutbox> pendentes = outboxRepository.findByStatusAndTentativaLessThan(
            StatusNotificacao.PENDENTE, 5);

        for (NotificationOutbox item : pendentes) {
            notificationService.processarItem(item);
        }
    }
}