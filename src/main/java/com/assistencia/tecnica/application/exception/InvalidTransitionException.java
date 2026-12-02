package com.assistencia.tecnica.application.exception;

import com.assistencia.tecnica.domain.enums.StatusOrdemServico;

public class InvalidTransitionException extends BusinessException {
    public InvalidTransitionException(StatusOrdemServico atual, StatusOrdemServico alvo) {
        super("INVALID_TRANSITION",
            "Transição de status não permitida: %s → %s".formatted(atual, alvo));
    }
}