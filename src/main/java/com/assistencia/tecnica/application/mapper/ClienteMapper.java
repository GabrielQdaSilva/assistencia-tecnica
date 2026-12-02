package com.assistencia.tecnica.application.mapper;

import com.assistencia.tecnica.application.dto.response.ClienteDTO;
import com.assistencia.tecnica.domain.model.Cliente;

public final class ClienteMapper {
    private ClienteMapper() {}

    public static ClienteDTO toDto(Cliente cliente) {
        return new ClienteDTO(
            cliente.getId(),
            cliente.getNome(),
            cliente.getEmail(),
            cliente.getTelefone(),
            cliente.getCpfCnpj(),
            cliente.getTipo() != null ? cliente.getTipo().name() : null,
            cliente.getEndereco(),
            cliente.getCep(),
            cliente.getCidade(),
            cliente.getEstado(),
            cliente.getObservacoes(),
            cliente.getAtivo(),
            cliente.getCriadoEm(),
            cliente.getAtualizadoEm()
        );
    }
}