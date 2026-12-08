package com.assistencia.tecnica.application.service;

import com.assistencia.tecnica.domain.enums.StatusNotificacao;
import com.assistencia.tecnica.domain.model.NotificationOutbox;
import com.assistencia.tecnica.domain.repository.NotificationOutboxRepository;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class OutboxProcessor {

    private final NotificationOutboxRepository outboxRepository;
    private final NotificationService notificationService;
    private final int maxRetries;

    public OutboxProcessor(NotificationOutboxRepository outboxRepository,
                           NotificationService notificationService,
                           @Value("${app.notification.max-retries:5}") int maxRetries) {
        this.outboxRepository = outboxRepository;
        this.notificationService = notificationService;
        this.maxRetries = maxRetries;
    }

    @Scheduled(fixedDelayString = "${app.notification.poll-interval-ms:30000}")
    @Transactional
    public void processarOutbox() {
        List<NotificationOutbox> pendentes = outboxRepository.findByStatusAndTentativaLessThan(
            StatusNotificacao.PENDENTE, maxRetries);

        for (NotificationOutbox item : pendentes) {
            notificationService.processarItem(item);
        }
    }
}