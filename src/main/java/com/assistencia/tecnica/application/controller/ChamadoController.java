package com.assistencia.tecnica.application.controller;

import com.assistencia.tecnica.application.dto.request.ChamadoCriarRequest;
import com.assistencia.tecnica.domain.model.Chamado;
import com.assistencia.tecnica.domain.repository.ChamadoRepository;
import com.assistencia.tecnica.domain.repository.ClienteRepository;
import com.assistencia.tecnica.domain.repository.EquipamentoRepository;
import com.assistencia.tecnica.domain.repository.OrdemServicoRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Listar chamados", description = "Filtrar por status e/ou clienteId")
    public ResponseEntity<List<Chamado>> listar(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long clienteId) {
        List<Chamado> chamados;
        
        if (status != null && clienteId != null) {
            chamados = repository.findByStatusAndClienteIdAndAtivoTrue(status, clienteId);
        } else if (status != null) {
            chamados = repository.findByStatusAndAtivoTrue(status);
        } else if (clienteId != null) {
            chamados = repository.findByClienteIdAndAtivoTrueOrderByDataDesc(clienteId);
        } else {
            chamados = repository.findByAtivoTrueOrderByDataDesc();
        }
        
        return ResponseEntity.ok(chamados);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Buscar chamado por ID")
    public ResponseEntity<Chamado> buscarPorId(@PathVariable Long id) {
        return repository.findByIdAndAtivoTrue(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Criar chamado")
    public ResponseEntity<Chamado> criar(@Valid @RequestBody ChamadoCriarRequest request) {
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
        c.setAtivo(true);
        Chamado salvo = repository.save(c);
        return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Atualizar chamado")
    public ResponseEntity<Chamado> atualizar(@PathVariable Long id, @Valid @RequestBody ChamadoCriarRequest request) {
        return repository.findByIdAndAtivoTrue(id)
                .map(chamado -> {
                    var cliente = clienteRepository.findById(request.clienteId())
                            .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));
                    var equipamento = equipamentoRepository.findById(request.equipamentoId())
                            .orElseThrow(() -> new RuntimeException("Equipamento não encontrado"));
                    chamado.setCliente(cliente);
                    chamado.setEquipamento(equipamento);
                    chamado.setDescricao(request.descricao());
                    chamado.setStatus(request.status() != null ? Chamado.StatusChamado.valueOf(request.status()) : Chamado.StatusChamado.ABERTO);
                    chamado.setObservacoes(request.observacoes());
                    repository.save(chamado);
                    return ResponseEntity.ok(chamado);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('GERENTE')")
    @Operation(summary = "Excluir chamado (soft delete)", description = "Apenas gerentes")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        return repository.findByIdAndAtivoTrue(id)
                .map(chamado -> {
                    chamado.setAtivo(false);
                    repository.save(chamado);
                    return ResponseEntity.noContent().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
