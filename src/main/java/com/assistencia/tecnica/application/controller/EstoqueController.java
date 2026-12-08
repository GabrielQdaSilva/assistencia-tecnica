package com.assistencia.tecnica.application.controller;

import com.assistencia.tecnica.application.dto.request.EstoqueAtualizarRequest;
import com.assistencia.tecnica.application.dto.request.EstoqueCriarRequest;
import com.assistencia.tecnica.application.dto.response.EstoqueDTO;
import com.assistencia.tecnica.application.dto.response.PaginatedResponse;
import com.assistencia.tecnica.application.exception.ResourceNotFoundException;
import com.assistencia.tecnica.domain.model.Estoque;
import com.assistencia.tecnica.domain.repository.EstoqueRepository;
import com.assistencia.tecnica.application.mapper.EstoqueMapper;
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
@RequestMapping("/api/estoque")
@Tag(name = "Estoque", description = "CRUD de peças e estoque mínimo")
@SecurityRequirement(name = "bearerAuth")
public class EstoqueController {

    private final EstoqueRepository repository;

    public EstoqueController(EstoqueRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Listar itens de estoque")
    public ResponseEntity<PaginatedResponse<EstoqueDTO>> listar(Pageable pageable) {
        var page = repository.findAll(pageable).map(EstoqueMapper::toDto);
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
    @Operation(summary = "Buscar item por ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Item encontrado"),
        @ApiResponse(responseCode = "404", description = "Item não encontrado")
    })
    public EstoqueDTO buscarPorId(@PathVariable Long id) {
        return repository.findById(id)
            .map(EstoqueMapper::toDto)
            .orElseThrow(() -> new ResourceNotFoundException("Item de estoque", id));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Criar item de estoque")
    public EstoqueDTO criar(@Valid @RequestBody EstoqueCriarRequest request) {
        Estoque e = new Estoque();
        e.setNome(request.nome());
        e.setDescricao(request.descricao());
        e.setQuantidade(request.quantidade());
        e.setEstoqueMinimo(request.estoqueMinimo());
        e.setValorCusto(request.valorCusto());
        e.setValorVenda(request.valorVenda());
        e.setCategoria(request.categoria());
        e.setFornecedor(request.fornecedor());
        e.setLocalizacao(request.localizacao());
        e.setAtivo(true);
        return EstoqueMapper.toDto(repository.save(e));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Atualizar item de estoque")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Item atualizado"),
        @ApiResponse(responseCode = "404", description = "Item não encontrado")
    })
    public EstoqueDTO atualizar(@PathVariable Long id, @Valid @RequestBody EstoqueAtualizarRequest request) {
        Estoque e = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Item de estoque", id));

        if (request.nome() != null) e.setNome(request.nome());
        if (request.descricao() != null) e.setDescricao(request.descricao());
        if (request.quantidade() != null) e.setQuantidade(request.quantidade());
        if (request.estoqueMinimo() != null) e.setEstoqueMinimo(request.estoqueMinimo());
        if (request.valorCusto() != null) e.setValorCusto(request.valorCusto());
        if (request.valorVenda() != null) e.setValorVenda(request.valorVenda());
        if (request.categoria() != null) e.setCategoria(request.categoria());
        if (request.fornecedor() != null) e.setFornecedor(request.fornecedor());
        if (request.localizacao() != null) e.setLocalizacao(request.localizacao());
        if (request.ativo() != null) e.setAtivo(request.ativo());

        return EstoqueMapper.toDto(repository.save(e));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('GERENTE')")
    @Operation(summary = "Excluir item (soft delete)", description = "Apenas gerentes")
    public void excluir(@PathVariable Long id) {
        Estoque e = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Item de estoque", id));
        e.setAtivo(false);
        e.setDeletadoEm(Instant.now());
        repository.save(e);
    }

    @GetMapping("/baixo-estoque")
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Itens abaixo do estoque mínimo")
    public ResponseEntity<PaginatedResponse<EstoqueDTO>> baixoEstoque(Pageable pageable) {
        var page = repository.findByAtivoTrueAndQuantidadeLessThanEqualEstoqueMinimo(pageable).map(EstoqueMapper::toDto);
        return ResponseEntity.ok(new PaginatedResponse<>(
            page.getContent(),
            page.getTotalElements(),
            page.getNumber(),
            page.getSize(),
            page.getTotalPages()
        ));
    }
}