package com.assistencia.tecnica.application.controller;

import com.assistencia.tecnica.application.dto.request.EquipamentoAtualizarRequest;
import com.assistencia.tecnica.application.dto.request.EquipamentoCriarRequest;
import com.assistencia.tecnica.application.dto.response.EquipamentoDTO;
import com.assistencia.tecnica.application.dto.response.PaginatedResponse;
import com.assistencia.tecnica.application.exception.ResourceNotFoundException;
import com.assistencia.tecnica.domain.model.Equipamento;
import com.assistencia.tecnica.domain.repository.ClienteRepository;
import com.assistencia.tecnica.domain.repository.EquipamentoRepository;
import com.assistencia.tecnica.application.mapper.EquipamentoMapper;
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
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;

@RestController
@RequestMapping("/api/equipamentos")
@Tag(name = "Equipamentos", description = "CRUD de equipamentos")
@SecurityRequirement(name = "bearerAuth")
public class EquipamentoController {

    private final EquipamentoRepository repository;
    private final ClienteRepository clienteRepository;

    public EquipamentoController(EquipamentoRepository repository, ClienteRepository clienteRepository) {
        this.repository = repository;
        this.clienteRepository = clienteRepository;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Listar equipamentos")
    public ResponseEntity<PaginatedResponse<EquipamentoDTO>> listar(Pageable pageable) {
        var page = repository.findAll(pageable).map(EquipamentoMapper::toDto);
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
    @Operation(summary = "Buscar equipamento por ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Equipamento encontrado"),
        @ApiResponse(responseCode = "404", description = "Equipamento não encontrado")
    })
    public EquipamentoDTO buscarPorId(@PathVariable Long id) {
        return repository.findById(id)
            .map(EquipamentoMapper::toDto)
            .orElseThrow(() -> new ResourceNotFoundException("Equipamento", id));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Criar equipamento")
    public EquipamentoDTO criar(@Valid @RequestBody EquipamentoCriarRequest request) {
        var cliente = clienteRepository.findById(request.clienteId())
            .orElseThrow(() -> new ResourceNotFoundException("Cliente", request.clienteId()));
        Equipamento e = new Equipamento();
        e.setCliente(cliente);
        e.setTipo(request.tipo());
        e.setMarca(request.marca());
        e.setModelo(request.modelo());
        e.setNumeroSerie(request.numeroSerie());
        e.setDefeito(request.defeito());
        e.setObservacoes(request.observacoes());
        e.setAtivo(true);
        return EquipamentoMapper.toDto(repository.save(e));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Atualizar equipamento")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Equipamento atualizado"),
        @ApiResponse(responseCode = "404", description = "Equipamento não encontrado")
    })
    public EquipamentoDTO atualizar(@PathVariable Long id, @Valid @RequestBody EquipamentoAtualizarRequest request) {
        Equipamento e = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Equipamento", id));

        if (request.clienteId() != null) {
            var cliente = clienteRepository.findById(request.clienteId())
                .orElseThrow(() -> new ResourceNotFoundException("Cliente", request.clienteId()));
            e.setCliente(cliente);
        }
        if (request.tipo() != null) e.setTipo(request.tipo());
        if (request.marca() != null) e.setMarca(request.marca());
        if (request.modelo() != null) e.setModelo(request.modelo());
        if (request.numeroSerie() != null) e.setNumeroSerie(request.numeroSerie());
        if (request.defeito() != null) e.setDefeito(request.defeito());
        if (request.observacoes() != null) e.setObservacoes(request.observacoes());
        if (request.ativo() != null) e.setAtivo(request.ativo());

        return EquipamentoMapper.toDto(repository.save(e));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('GERENTE')")
    @Operation(summary = "Excluir equipamento (soft delete)", description = "Apenas gerentes")
    public void excluir(@PathVariable Long id) {
        Equipamento e = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Equipamento", id));
        e.setAtivo(false);
        e.setDeletadoEm(Instant.now());
        repository.save(e);
    }
}