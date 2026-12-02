package com.assistencia.tecnica.application.exception;

public class BusinessException extends RuntimeException {
    private final String codigo;

    public BusinessException(String mensagem) {
        super(mensagem);
        this.codigo = "BUSINESS_ERROR";
    }

    public BusinessException(String codigo, String mensagem) {
        super(mensagem);
        this.codigo = codigo;
    }

    public String getCodigo() {
        return codigo;
    }
}