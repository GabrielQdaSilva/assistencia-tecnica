package com.assistencia.tecnica.application.exception;

public class VersionConflictException extends BusinessException {
    public VersionConflictException(Long id, Long versaoRequisitada, Long versaoAtual) {
        super("VERSION_CONFLICT",
            "A ordem #%d foi modificada por outro usuário (versão solicitada: %d, versão atual: %d). Recarregue e tente novamente."
                .formatted(id, versaoRequisitada, versaoAtual));
    }
}