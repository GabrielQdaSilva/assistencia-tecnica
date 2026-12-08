package com.assistencia.tecnica.application.controller;

import com.assistencia.tecnica.application.dto.request.ChamadoCriarRequest;
import com.assistencia.tecnica.application.dto.request.ChamadoAtualizarRequest;
import com.assistencia.tecnica.application.dto.response.ChamadoDTO;
import com.assistencia.tecnica.application.dto.response.PaginatedResponse;
import com.assistencia.tecnica.application.exception.ResourceNotFoundException;
import com.assistencia.tecnica.domain.model.Chamado;
import com.assistencia.tecnica.domain.repository.ChamadoRepository;
import com.assistencia.tecnica.domain.repository.ClienteRepository;
import com.assistencia.tecnica.domain.repository.EquipamentoRepository;
import com.assistencia.tecnica.domain.repository.OrdemServicoRepository;
import com.assistencia.tecnica.application.mapper.ChamadoMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;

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
    public ResponseEntity<PaginatedResponse<ChamadoDTO>> listar(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long clienteId,
            Pageable pageable) {
        var page = repository.findAll(pageable).map(ChamadoMapper::toDto);
        return ResponseEntity.ok(new PaginatedResponse<>(
            page.getContent(),
            page.getTotalElements(),
            page.getNumber(),
            page.getSize(),
            page.getTotalPages()
        ));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Buscar chamado por ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Chamado encontrado"),
        @ApiResponse(responseCode = "404", description = "Chamado não encontrado")
    })
    public ResponseEntity<ChamadoDTO> buscarPorId(@PathVariable Long id) {
        return repository.findByIdAndAtivoTrue(id)
                .map(ChamadoMapper::toDto)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Criar chamado")
    public ResponseEntity<ChamadoDTO> criar(@Valid @RequestBody ChamadoCriarRequest request) {
        var cliente = clienteRepository.findById(request.clienteId())
                .orElseThrow(() -> new ResourceNotFoundException("Cliente", request.clienteId()));
        var equipamento = equipamentoRepository.findById(request.equipamentoId())
                .orElseThrow(() -> new ResourceNotFoundException("Equipamento", request.equipamentoId()));
        Chamado c = new Chamado();
        c.setCliente(cliente);
        c.setEquipamento(equipamento);
        c.setDescricao(request.descricao());
        c.setStatus(request.status() != null ? Chamado.StatusChamado.valueOf(request.status()) : Chamado.StatusChamado.ABERTO);
        c.setObservacoes(request.observacoes());
        c.setData(Instant.now());
        c.setAtivo(true);
        Chamado salvo = repository.save(c);
        return ResponseEntity.status(HttpStatus.CREATED).body(ChamadoMapper.toDto(salvo));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Atualizar chamado")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Chamado atualizado"),
        @ApiResponse(responseCode = "404", description = "Chamado não encontrado")
    })
    public ResponseEntity<ChamadoDTO> atualizar(@PathVariable Long id, @Valid @RequestBody ChamadoAtualizarRequest request) {
        Chamado chamado = repository.findByIdAndAtivoTrue(id)
                .orElseThrow(() -> new ResourceNotFoundException("Chamado", id));

        if (request.clienteId() != null) {
            var cliente = clienteRepository.findById(request.clienteId())
                    .orElseThrow(() -> new ResourceNotFoundException("Cliente", request.clienteId()));
            chamado.setCliente(cliente);
        }
        if (request.equipamentoId() != null) {
            var equipamento = equipamentoRepository.findById(request.equipamentoId())
                    .orElseThrow(() -> new ResourceNotFoundException("Equipamento", request.equipamentoId()));
            chamado.setEquipamento(equipamento);
        }
        if (request.descricao() != null) chamado.setDescricao(request.descricao());
        if (request.status() != null) chamado.setStatus(Chamado.StatusChamado.valueOf(request.status()));
        if (request.observacoes() != null) chamado.setObservacoes(request.observacoes());
        if (request.ativo() != null) chamado.setAtivo(request.ativo());

        repository.save(chamado);
        return ResponseEntity.ok(ChamadoMapper.toDto(chamado));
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
