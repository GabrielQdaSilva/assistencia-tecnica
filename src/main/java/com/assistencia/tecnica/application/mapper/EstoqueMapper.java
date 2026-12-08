package com.assistencia.tecnica.application.mapper;

import com.assistencia.tecnica.application.dto.response.EstoqueDTO;
import com.assistencia.tecnica.domain.model.Estoque;

public final class EstoqueMapper {
    private EstoqueMapper() {}

    public static EstoqueDTO toDto(Estoque estoque) {
        return new EstoqueDTO(
            estoque.getId(),
            estoque.getNome(),
            estoque.getDescricao(),
            estoque.getQuantidade(),
            estoque.getEstoqueMinimo(),
            estoque.getValorCusto(),
            estoque.getValorVenda(),
            estoque.getCategoria(),
            estoque.getFornecedor(),
            estoque.getLocalizacao(),
            estoque.getAtivo(),
            estoque.getCriadoEm(),
            estoque.getAtualizadoEm()
        );
    }
}