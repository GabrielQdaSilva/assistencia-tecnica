package com.assistencia.tecnica.application.service;

public class NotificationSenderException extends RuntimeException {
    public NotificationSenderException(String mensagem, Throwable causa) {
        super(mensagem, causa);
    }
}