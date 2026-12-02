package com.assistencia.tecnica.application.service;

import com.assistencia.tecnica.domain.enums.TipoEventoNotificacao;
import org.springframework.stereotype.Component;

@Component
public class WhatsAppNotificationSender implements NotificationSender {

    @Override
    public String getCanal() {
        return "WHATSAPP";
    }

    @Override
    public void enviar(String destinatario, TipoEventoNotificacao tipoEvento, String ordemInfo) {
        System.out.printf("[WHATSAPP STUB] Para %s | Evento: %s | OS: %s%n",
            mascarar(destinatario), tipoEvento, ordemInfo);
    }

    private String mascarar(String telefone) {
        if (telefone == null || telefone.length() < 4) return telefone;
        return "****" + telefone.substring(telefone.length() - 4);
    }
}