package com.assistencia.tecnica.application.mapper;

import com.assistencia.tecnica.application.dto.request.OrdemCriarRequest;
import com.assistencia.tecnica.application.dto.request.OrdemAtualizarRequest;
import com.assistencia.tecnica.application.dto.response.OrdemDTO;
import com.assistencia.tecnica.domain.enums.Prioridade;
import com.assistencia.tecnica.domain.enums.StatusOrdemServico;
import com.assistencia.tecnica.domain.model.OrdemServico;
import java.math.BigDecimal;

public final class OrdemMapper {

    private OrdemMapper() {}

    public static OrdemServico toEntity(OrdemCriarRequest request) {
        OrdemServico ordem = new OrdemServico();
        ordem.setAparelho(request.aparelho());
        ordem.setTipoAparelho(request.tipoAparelho());
        ordem.setDefeito(request.defeito());
        ordem.setDiagnostico(request.diagnostico());
        ordem.setSolucao(request.solucao());
        ordem.setValorPecas(request.valorPecas());
        ordem.setValorMaoObra(request.valorMaoObra());
        ordem.calcularValorTotal();
        ordem.setObservacoes(request.observacoes());
        ordem.setStatus(StatusOrdemServico.NA_FILA);
        ordem.setPrioridade(request.prioridade() != null ? Prioridade.fromString(request.prioridade()) : Prioridade.NORMAL);
        return ordem;
    }

    public static void applyUpdate(OrdemServico entity, OrdemAtualizarRequest request) {
        if (request.aparelho() != null) entity.setAparelho(request.aparelho());
        if (request.tipoAparelho() != null) entity.setTipoAparelho(request.tipoAparelho());
        if (request.defeito() != null) entity.setDefeito(request.defeito());
        if (request.diagnostico() != null) entity.setDiagnostico(request.diagnostico());
        if (request.solucao() != null) entity.setSolucao(request.solucao());
        if (request.valorPecas() != null) entity.setValorPecas(request.valorPecas());
        if (request.valorMaoObra() != null) entity.setValorMaoObra(request.valorMaoObra());
        if (request.valorPecas() != null || request.valorMaoObra() != null) {
            entity.calcularValorTotal();
        }
        if (request.observacoes() != null) entity.setObservacoes(request.observacoes());
        if (request.prioridade() != null) entity.setPrioridade(Prioridade.fromString(request.prioridade()));
    }

    public static OrdemDTO toDto(OrdemServico ordem) {
        return new OrdemDTO(
            ordem.getId(),
            ordem.getTecnico() != null ? ordem.getTecnico().getId() : null,
            ordem.getTecnico() != null ? ordem.getTecnico().getNome() : null,
            ordem.getCliente() != null ? ordem.getCliente().getId() : null,
            ordem.getCliente() != null ? ordem.getCliente().getNome() : null,
            ordem.getCliente() != null ? ordem.getCliente().getEmail() : null,
            ordem.getCliente() != null ? ordem.getCliente().getTelefone() : null,
            ordem.getEquipamento() != null ? ordem.getEquipamento().getId() : null,
            ordem.getEquipamento() != null ? ordem.getEquipamento().getTipo() : null,
            ordem.getEquipamento() != null ? ordem.getEquipamento().getMarca() : null,
            ordem.getEquipamento() != null ? ordem.getEquipamento().getModelo() : null,
            ordem.getAparelho(),
            ordem.getTipoAparelho(),
            ordem.getDefeito(),
            ordem.getDiagnostico(),
            ordem.getSolucao(),
            ordem.getValorPecas(),
            ordem.getValorMaoObra(),
            ordem.getValorTotal(),
            ordem.getStatus(),
            ordem.getStatus() != null ? ordem.getStatus().getDescricao() : null,
            ordem.getPrioridade(),
            ordem.getCriadoEm(),
            ordem.getGarantiaInicio(),
            ordem.getGarantiaFim(),
            ordem.getObservacoes(),
            ordem.getCriadoEm(),
            ordem.getAtualizadoEm(),
            ordem.getVersao()
        );
    }
}