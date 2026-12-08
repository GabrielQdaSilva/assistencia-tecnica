package com.assistencia.tecnica.application.service;

import com.assistencia.tecnica.application.dto.response.NotificationDTO;
import com.assistencia.tecnica.application.mapper.NotificationMapper;
import com.assistencia.tecnica.domain.enums.CanalNotificacao;
import com.assistencia.tecnica.domain.enums.StatusNotificacao;
import com.assistencia.tecnica.domain.enums.TipoEventoNotificacao;
import com.assistencia.tecnica.domain.model.NotificationHistory;
import com.assistencia.tecnica.domain.model.NotificationOutbox;
import com.assistencia.tecnica.domain.repository.NotificationHistoryRepository;
import com.assistencia.tecnica.domain.repository.NotificationOutboxRepository;
import java.time.Instant;
import java.util.List;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationService {

    private final NotificationOutboxRepository outboxRepository;
    private final NotificationHistoryRepository historyRepository;
    private final List<NotificationSender> senders;

    public NotificationService(NotificationOutboxRepository outboxRepository,
                               NotificationHistoryRepository historyRepository,
                               List<NotificationSender> senders) {
        this.outboxRepository = outboxRepository;
        this.historyRepository = historyRepository;
        this.senders = senders;
    }

    public List<NotificationSender> getSenders() {
        return senders;
    }

    @Transactional
    public void agendar(Long ordemId, TipoEventoNotificacao tipoEvento,
                        CanalNotificacao canal, String destinatario) {
        agendar(ordemId, tipoEvento, canal, destinatario, null);
    }

    @Transactional
    public void agendar(Long ordemId, TipoEventoNotificacao tipoEvento,
                        CanalNotificacao canal, String destinatario, String statusNovo) {
        String chave;
        if (tipoEvento == TipoEventoNotificacao.STATUS_ALTERADO && statusNovo != null) {
            chave = "%d:%s:%s:%s".formatted(ordemId, tipoEvento.name(), canal.name(), statusNovo);
        } else {
            chave = "%d:%s:%s:%d".formatted(ordemId, tipoEvento.name(), canal.name(), System.currentTimeMillis());
        }

        if (outboxRepository.existsByChaveIdempotencia(chave)) {
            return;
        }

        NotificationOutbox item = new NotificationOutbox(ordemId, tipoEvento, canal, destinatario, chave);
        outboxRepository.save(item);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void processarItem(NotificationOutbox item) {
        NotificationSender sender = senders.stream()
            .filter(s -> s.getCanal().equals(item.getCanal().name()))
            .findFirst()
            .orElseThrow(() -> new IllegalStateException("Nenhum sender para canal: " + item.getCanal()));

        String ordemInfo = "OS #" + item.getOrdemId();

        try {
            sender.enviar(item.getDestinatario(), item.getTipoEvento(), ordemInfo);

            item.setStatus(StatusNotificacao.ENVIADO);
            item.setUltimoErro(null);
            outboxRepository.save(item);

            gravarHistorico(item, StatusNotificacao.ENVIADO, item.getTentativa() + 1, null, Instant.now());
        } catch (Exception e) {
            int novaTentativa = item.getTentativa() + 1;
            item.setTentativa(novaTentativa);
            item.setUltimoErro(e.getMessage());

            if (novaTentativa >= item.getMaxTentativas()) {
                item.setStatus(StatusNotificacao.FALHOU);
            } else {
                item.setStatus(StatusNotificacao.PENDENTE);
            }
            outboxRepository.save(item);

            gravarHistorico(item, item.getStatus(), novaTentativa, e.getMessage(),
                item.getStatus() == StatusNotificacao.ENVIADO ? Instant.now() : null);
        }
    }

    @Async("notificationExecutor")
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void processarPendentes() {
        List<NotificationOutbox> pendentes = outboxRepository.findPendentesParaProcessar(StatusNotificacao.PENDENTE);
        for (NotificationOutbox item : pendentes) {
            processarItem(item);
        }
    }

    private void gravarHistorico(NotificationOutbox item, StatusNotificacao status,
                                 Integer tentativas, String ultimoErro, Instant enviadoEm) {
        NotificationHistory historico = new NotificationHistory(
            item.getOrdemId(),
            item.getCanal(),
            mascarar(item.getDestinatario()),
            item.getTipoEvento(),
            status,
            tentativas,
            ultimoErro,
            enviadoEm
        );
        historyRepository.save(historico);
    }

    private String mascarar(String destinatario) {
        if (destinatario == null) return null;
        if (destinatario.contains("@")) {
            String[] partes = destinatario.split("@", 2);
            String local = partes[0];
            String mascarado = local.length() > 2 ? local.substring(0, 2) + "***" : local;
            return mascarado + "@" + partes[1];
        }
        return "****" + (destinatario.length() > 4 ? destinatario.substring(destinatario.length() - 4) : destinatario);
    }

    public List<NotificationDTO> listarHistoricoPorOrdem(Long ordemId) {
        return historyRepository.findByOrdemId(ordemId).stream()
            .map(NotificationMapper::toDto).toList();
    }
}