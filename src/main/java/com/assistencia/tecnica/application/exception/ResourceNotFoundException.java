package com.assistencia.tecnica.application.exception;

public class ResourceNotFoundException extends BusinessException {
    public ResourceNotFoundException(String recurso, Object identificador) {
        super("NOT_FOUND", "%s com identificador %s não encontrado.".formatted(recurso, identificador));
    }
}