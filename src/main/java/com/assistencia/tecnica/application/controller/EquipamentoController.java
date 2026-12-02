package com.assistencia.tecnica.application.controller;

import com.assistencia.tecnica.application.dto.request.EquipamentoCriarRequest;
import com.assistencia.tecnica.domain.model.Equipamento;
import com.assistencia.tecnica.domain.repository.ClienteRepository;
import com.assistencia.tecnica.domain.repository.EquipamentoRepository;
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
    @PreAuthorize("hasAnyRole('ROLE_GERENTE', 'ROLE_TECNICO', 'ROLE_ATENDENTE')")
    @Operation(summary = "Listar equipamentos")
    public List<Equipamento> listar() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ROLE_GERENTE', 'ROLE_TECNICO', 'ROLE_ATENDENTE')")
    @Operation(summary = "Buscar equipamento por ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Equipamento encontrado"),
        @ApiResponse(responseCode = "404", description = "Equipamento não encontrado")
    })
    public Equipamento buscarPorId(@PathVariable Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Equipamento não encontrado"));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ROLE_GERENTE', 'ROLE_TECNICO', 'ROLE_ATENDENTE')")
    @Operation(summary = "Criar equipamento")
    public Equipamento criar(@Valid @RequestBody EquipamentoCriarRequest request) {
        var cliente = clienteRepository.findById(request.clienteId())
            .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));
        Equipamento e = new Equipamento();
        e.setCliente(cliente);
        e.setTipo(request.tipo());
        e.setMarca(request.marca());
        e.setModelo(request.modelo());
        e.setNumeroSerie(request.numeroSerie());
        e.setDefeito(request.defeito());
        e.setObservacoes(request.observacoes());
        e.setAtivo(true);
        return repository.save(e);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_GERENTE')")
    @Operation(summary = "Excluir equipamento (soft delete)", description = "Apenas gerentes")
    public void excluir(@PathVariable Long id) {
        Equipamento e = repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Equipamento não encontrado"));
        e.setAtivo(false);
        e.setDeletadoEm(Instant.now());
        repository.save(e);
    }
}