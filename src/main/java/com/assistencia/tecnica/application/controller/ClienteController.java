package com.assistencia.tecnica.application.controller;

import com.assistencia.tecnica.application.dto.request.ClienteAtualizarRequest;
import com.assistencia.tecnica.application.dto.request.ClienteCriarRequest;
import com.assistencia.tecnica.application.dto.response.ClienteDTO;
import com.assistencia.tecnica.application.dto.response.PaginatedResponse;
import com.assistencia.tecnica.application.exception.ResourceNotFoundException;
import com.assistencia.tecnica.domain.model.Cliente;
import com.assistencia.tecnica.domain.repository.ClienteRepository;
import com.assistencia.tecnica.application.mapper.ClienteMapper;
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
@RequestMapping("/api/clientes")
@Tag(name = "Clientes", description = "CRUD de clientes")
@SecurityRequirement(name = "bearerAuth")
public class ClienteController {

    private final ClienteRepository repository;

    public ClienteController(ClienteRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Listar clientes")
    public ResponseEntity<PaginatedResponse<ClienteDTO>> listar(Pageable pageable) {
        var page = repository.findAll(pageable).map(ClienteMapper::toDto);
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
    @Operation(summary = "Buscar cliente por ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Cliente encontrado"),
        @ApiResponse(responseCode = "404", description = "Cliente não encontrado")
    })
    public ClienteDTO buscarPorId(@PathVariable Long id) {
        Cliente c = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Cliente", id));
        return ClienteMapper.toDto(c);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Criar cliente")
    public ClienteDTO criar(@Valid @RequestBody ClienteCriarRequest request) {
        Cliente c = new Cliente();
        c.setNome(request.nome());
        c.setEmail(request.email());
        c.setTelefone(request.telefone());
        c.setCpfCnpj(request.cpfCnpj());
        c.setTipo(Cliente.TipoPessoa.valueOf(request.tipo()));
        c.setEndereco(request.endereco());
        c.setCep(request.cep());
        c.setCidade(request.cidade());
        c.setEstado(request.estado());
        c.setObservacoes(request.observacoes());
        c.setAtivo(true);
        c.setConsentimentoNotificacao(true);
        return ClienteMapper.toDto(repository.save(c));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Atualizar cliente")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Cliente atualizado"),
        @ApiResponse(responseCode = "404", description = "Cliente não encontrado")
    })
    public ClienteDTO atualizar(@PathVariable Long id, @Valid @RequestBody ClienteAtualizarRequest request) {
        Cliente c = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Cliente", id));

        if (request.nome() != null) c.setNome(request.nome());
        if (request.email() != null) c.setEmail(request.email());
        if (request.telefone() != null) c.setTelefone(request.telefone());
        if (request.cpfCnpj() != null) c.setCpfCnpj(request.cpfCnpj());
        if (request.tipo() != null) c.setTipo(Cliente.TipoPessoa.valueOf(request.tipo()));
        if (request.endereco() != null) c.setEndereco(request.endereco());
        if (request.cep() != null) c.setCep(request.cep());
        if (request.cidade() != null) c.setCidade(request.cidade());
        if (request.estado() != null) c.setEstado(request.estado());
        if (request.observacoes() != null) c.setObservacoes(request.observacoes());
        if (request.ativo() != null) c.setAtivo(request.ativo());

        return ClienteMapper.toDto(repository.save(c));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('GERENTE')")
    @Operation(summary = "Excluir cliente (soft delete)", description = "Apenas gerentes")
    public void excluir(@PathVariable Long id) {
        Cliente c = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Cliente", id));
        c.setAtivo(false);
        c.setDeletadoEm(Instant.now());
        repository.save(c);
    }
}