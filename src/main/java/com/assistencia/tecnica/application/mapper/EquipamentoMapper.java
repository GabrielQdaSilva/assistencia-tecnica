package com.assistencia.tecnica.application.mapper;

import com.assistencia.tecnica.application.dto.response.EquipamentoDTO;
import com.assistencia.tecnica.domain.model.Equipamento;

public final class EquipamentoMapper {
    private EquipamentoMapper() {}

    public static EquipamentoDTO toDto(Equipamento equipamento) {
        return new EquipamentoDTO(
            equipamento.getId(),
            equipamento.getCliente() != null ? equipamento.getCliente().getId() : null,
            equipamento.getCliente() != null ? equipamento.getCliente().getNome() : null,
            equipamento.getTipo(),
            equipamento.getMarca(),
            equipamento.getModelo(),
            equipamento.getNumeroSerie(),
            equipamento.getDefeito(),
            equipamento.getObservacoes(),
            equipamento.getAtivo(),
            equipamento.getCriadoEm(),
            equipamento.getAtualizadoEm()
        );
    }
}