package com.assistencia.tecnica.application.mapper;

import com.assistencia.tecnica.application.dto.response.ChamadoDTO;
import com.assistencia.tecnica.domain.model.Chamado;

public final class ChamadoMapper {
    private ChamadoMapper() {}

    public static ChamadoDTO toDto(Chamado chamado) {
        return new ChamadoDTO(
            chamado.getId(),
            chamado.getCliente() != null ? chamado.getCliente().getId() : null,
            chamado.getCliente() != null ? chamado.getCliente().getNome() : null,
            chamado.getEquipamento() != null ? chamado.getEquipamento().getId() : null,
            chamado.getEquipamento() != null ? chamado.getEquipamento().getMarca() + " " + chamado.getEquipamento().getModelo() : null,
            chamado.getOrdem() != null ? chamado.getOrdem().getId() : null,
            chamado.getOrdem() != null ? chamado.getOrdem().getStatus().name() : null,
            chamado.getDescricao(),
            chamado.getStatus() != null ? chamado.getStatus().name() : null,
            chamado.getObservacoes(),
            chamado.getData(),
            chamado.getAtivo(),
            chamado.getCriadoEm(),
            chamado.getAtualizadoEm()
        );
    }
}