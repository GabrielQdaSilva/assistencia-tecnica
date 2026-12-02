package com.assistencia.tecnica.application.controller;

import com.assistencia.tecnica.application.dto.request.ClienteCriarRequest;
import com.assistencia.tecnica.application.dto.response.ClienteDTO;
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
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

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
    @PreAuthorize("hasAnyRole('ROLE_GERENTE', 'ROLE_TECNICO', 'ROLE_ATENDENTE')")
    @Operation(summary = "Listar clientes")
    public List<ClienteDTO> listar() {
        return repository.findAll().stream()
            .map(ClienteMapper::toDto)
            .toList();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ROLE_GERENTE', 'ROLE_TECNICO', 'ROLE_ATENDENTE')")
    @Operation(summary = "Buscar cliente por ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Cliente encontrado"),
        @ApiResponse(responseCode = "404", description = "Cliente não encontrado")
    })
    public ClienteDTO buscarPorId(@PathVariable Long id) {
        Cliente c = repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));
        return ClienteMapper.toDto(c);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ROLE_GERENTE', 'ROLE_TECNICO', 'ROLE_ATENDENTE')")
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

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_GERENTE')")
    @Operation(summary = "Excluir cliente (soft delete)", description = "Apenas gerentes")
    public void excluir(@PathVariable Long id) {
        Cliente c = repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));
        c.setAtivo(false);
        c.setDeletadoEm(Instant.now());
        repository.save(c);
    }
}