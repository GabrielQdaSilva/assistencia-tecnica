package com.assistencia.tecnica.application.controller;

import com.assistencia.tecnica.application.dto.request.EstoqueCriarRequest;
import com.assistencia.tecnica.domain.model.Estoque;
import com.assistencia.tecnica.domain.repository.EstoqueRepository;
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
@RequestMapping("/api/estoque")
@Tag(name = "Estoque", description = "CRUD de peças e estoque mínimo")
@SecurityRequirement(name = "bearerAuth")
public class EstoqueController {

    private final EstoqueRepository repository;

    public EstoqueController(EstoqueRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ROLE_GERENTE', 'ROLE_TECNICO', 'ROLE_ATENDENTE')")
    @Operation(summary = "Listar itens de estoque")
    public List<Estoque> listar() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ROLE_GERENTE', 'ROLE_TECNICO', 'ROLE_ATENDENTE')")
    @Operation(summary = "Buscar item por ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Item encontrado"),
        @ApiResponse(responseCode = "404", description = "Item não encontrado")
    })
    public Estoque buscarPorId(@PathVariable Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Item não encontrado"));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ROLE_GERENTE', 'ROLE_TECNICO', 'ROLE_ATENDENTE')")
    @Operation(summary = "Criar item de estoque")
    public Estoque criar(@Valid @RequestBody EstoqueCriarRequest request) {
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
        return repository.save(e);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_GERENTE')")
    @Operation(summary = "Excluir item (soft delete)", description = "Apenas gerentes")
    public void excluir(@PathVariable Long id) {
        Estoque e = repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Item não encontrado"));
        e.setAtivo(false);
        e.setDeletadoEm(Instant.now());
        repository.save(e);
    }

    @GetMapping("/baixo-estoque")
    @PreAuthorize("hasAnyRole('ROLE_GERENTE', 'ROLE_TECNICO', 'ROLE_ATENDENTE')")
    @Operation(summary = "Itens abaixo do estoque mínimo")
    public List<Estoque> baixoEstoque() {
        return repository.findByAtivoTrueAndQuantidadeLessThanEqualEstoqueMinimo();
    }
}