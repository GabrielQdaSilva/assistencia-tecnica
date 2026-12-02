package com.assistencia.tecnica.application.service;

import com.assistencia.tecnica.domain.enums.TipoEventoNotificacao;
import jakarta.mail.internet.MimeMessage;
import java.util.Map;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;

@Component
public class EmailNotificationSender implements NotificationSender {

    private static final Map<TipoEventoNotificacao, String> ASSUNTOS = Map.of(
        TipoEventoNotificacao.CRIACAO, "Sua OS foi criada",
        TipoEventoNotificacao.STATUS_ALTERADO, "Atualização de status da sua OS",
        TipoEventoNotificacao.CANCELAMENTO, "Sua OS foi cancelada"
    );

    private final JavaMailSender mailSender;
    private final String remetente;

    public EmailNotificationSender(JavaMailSender mailSender,
                                   @org.springframework.beans.factory.annotation.Value("${MAIL_FROM:noreply@seudominio.com}") String remetente) {
        this.mailSender = mailSender;
        this.remetente = remetente;
    }

    @Override
    public String getCanal() {
        return "EMAIL";
    }

    @Override
    public void enviar(String destinatario, TipoEventoNotificacao tipoEvento, String ordemInfo) {
        String assunto = ASSUNTOS.getOrDefault(tipoEvento, "Notificação da Assistência Técnica");
        String corpo = montarTemplate(tipoEvento, ordemInfo);

        try {
            MimeMessage mensagem = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mensagem, "UTF-8");
            helper.setFrom(remetente);
            helper.setTo(mascarar(destinatario));
            helper.setSubject(assunto);
            helper.setText(corpo, true);
            mailSender.send(mensagem);
        } catch (Exception e) {
            throw new NotificationSenderException("Falha ao enviar e-mail para " + mascarar(destinatario), e);
        }
    }

    private String montarTemplate(TipoEventoNotificacao tipoEvento, String ordemInfo) {
        return """
            <html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6;">
            <h2>Assistência Técnica</h2>
            <p>Olá,</p>
            <p>%s</p>
            <p><strong>Detalhes:</strong> %s</p>
            <p>Atenciosamente,<br>Sua Assistência Técnica</p>
            </body>
            </html>
            """.formatted(mensagemTipoEvento(tipoEvento), ordemInfo);
    }

    private String mensagemTipoEvento(TipoEventoNotificacao tipoEvento) {
        return switch (tipoEvento) {
            case CRIACAO -> "Sua Ordem de Serviço foi criada com sucesso.";
            case STATUS_ALTERADO -> "O status da sua Ordem de Serviço foi alterado.";
            case CANCELAMENTO -> "Sua Ordem de Serviço foi cancelada.";
        };
    }

    private String mascarar(String email) {
        if (email == null || !email.contains("@")) return email;
        String[] partes = email.split("@", 2);
        String local = partes[0];
        String mascarado = local.length() > 2 ? local.substring(0, 2) + "***" : local;
        return mascarado + "@" + partes[1];
    }
}