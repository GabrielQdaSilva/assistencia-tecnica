package com.assistencia.tecnica.application.controller;

import com.assistencia.tecnica.application.dto.request.ChamadoCriarRequest;
import com.assistencia.tecnica.domain.model.Chamado;
import com.assistencia.tecnica.domain.repository.ChamadoRepository;
import com.assistencia.tecnica.domain.repository.ClienteRepository;
import com.assistencia.tecnica.domain.repository.EquipamentoRepository;
import com.assistencia.tecnica.domain.repository.OrdemServicoRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/chamados")
@Tag(name = "Chamados", description = "CRUD de chamados de suporte")
@SecurityRequirement(name = "bearerAuth")
public class ChamadoController {

    private final ChamadoRepository repository;
    private final ClienteRepository clienteRepository;
    private final EquipamentoRepository equipamentoRepository;
    private final OrdemServicoRepository ordemRepository;

    public ChamadoController(ChamadoRepository repository, ClienteRepository clienteRepository,
                             EquipamentoRepository equipamentoRepository, OrdemServicoRepository ordemRepository) {
        this.repository = repository;
        this.clienteRepository = clienteRepository;
        this.equipamentoRepository = equipamentoRepository;
        this.ordemRepository = ordemRepository;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ROLE_GERENTE', 'ROLE_TECNICO', 'ROLE_ATENDENTE')")
    @Operation(summary = "Listar chamados", description = "Filtrar por status e/ou clienteId")
    public List<Chamado> listar(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long clienteId) {
        if (status != null && clienteId != null) {
            return repository.findByStatusAndClienteId(status, clienteId);
        }
        if (status != null) {
            return repository.findByStatus(status);
        }
        if (clienteId != null) {
            return repository.findByClienteId(clienteId);
        }
        return repository.findAll();
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ROLE_GERENTE', 'ROLE_TECNICO', 'ROLE_ATENDENTE')")
    @Operation(summary = "Criar chamado")
    public Chamado criar(@Valid @RequestBody ChamadoCriarRequest request) {
        var cliente = clienteRepository.findById(request.clienteId())
            .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));
        var equipamento = equipamentoRepository.findById(request.equipamentoId())
            .orElseThrow(() -> new RuntimeException("Equipamento não encontrado"));
        Chamado c = new Chamado();
        c.setCliente(cliente);
        c.setEquipamento(equipamento);
        c.setDescricao(request.descricao());
        c.setStatus(request.status() != null ? Chamado.StatusChamado.valueOf(request.status()) : Chamado.StatusChamado.ABERTO);
        c.setObservacoes(request.observacoes());
        c.setData(Instant.now());
        return repository.save(c);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_GERENTE')")
    @Operation(summary = "Excluir chamado (soft delete)", description = "Apenas gerentes")
    public void excluir(@PathVariable Long id) {
        Chamado c = repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Chamado não encontrado"));
        c.setDeletadoEm(Instant.now());
        repository.save(c);
    }
}