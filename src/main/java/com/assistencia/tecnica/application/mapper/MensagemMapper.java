package com.assistencia.tecnica.application.mapper;

import com.assistencia.tecnica.application.dto.response.MensagemDTO;
import com.assistencia.tecnica.domain.model.Mensagem;

public final class MensagemMapper {
    private MensagemMapper() {}

    public static MensagemDTO toDto(Mensagem mensagem) {
        return new MensagemDTO(
            mensagem.getId(),
            mensagem.getOrdem() != null ? mensagem.getOrdem().getId() : null,
            mensagem.getOrdem() != null ? mensagem.getOrdem().getAparelho() : null,
            mensagem.getOrdem() != null && mensagem.getOrdem().getCliente() != null ? mensagem.getOrdem().getCliente().getNome() : null,
            mensagem.getRemetente() != null ? mensagem.getRemetente().name() : null,
            mensagem.getRemetenteNome(),
            mensagem.getTexto(),
            mensagem.getLida(),
            mensagem.getCriadoEm()
        );
    }
}