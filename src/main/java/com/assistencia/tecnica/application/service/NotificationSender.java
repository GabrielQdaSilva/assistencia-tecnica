package com.assistencia.tecnica.application.service;

import com.assistencia.tecnica.domain.enums.TipoEventoNotificacao;

public interface NotificationSender {
    String getCanal();
    void enviar(String destinatario, TipoEventoNotificacao tipoEvento, String ordemInfo);
}