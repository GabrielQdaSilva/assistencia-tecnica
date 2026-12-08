package com.assistencia.tecnica.application.mapper;

import com.assistencia.tecnica.application.dto.response.FuncionarioDTO;
import com.assistencia.tecnica.domain.model.Funcionario;
import org.springframework.stereotype.Component;

@Component
public class FuncionarioMapper {

    public static FuncionarioDTO toDto(Funcionario funcionario) {
        return new FuncionarioDTO(
            funcionario.getId(),
            funcionario.getNome(),
            funcionario.getCargo().name(),
            funcionario.getTelefone(),
            funcionario.getEmail(),
            funcionario.getSalario(),
            funcionario.getAtivo(),
            funcionario.getCriadoEm(),
            funcionario.getAtualizadoEm()
        );
    }
}