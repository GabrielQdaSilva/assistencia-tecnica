package com.assistencia.tecnica.application.controller;

import java.util.List;
import com.assistencia.tecnica.application.dto.request.OrdemAtualizarRequest;
import com.assistencia.tecnica.application.dto.request.OrdemCriarRequest;
import com.assistencia.tecnica.application.dto.response.OrdemDTO;
import com.assistencia.tecnica.application.dto.response.PaginatedResponse;
import com.assistencia.tecnica.domain.enums.StatusOrdemServico;
import com.assistencia.tecnica.domain.service.OrdemService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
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

@RestController
@RequestMapping("/api/ordens")
@Tag(name = "Ordens de Serviço", description = "CRUD e ciclo de vida das OS")
@SecurityRequirement(name = "bearerAuth")
public class OrdemController {

    private final OrdemService ordemService;

    public OrdemController(OrdemService ordemService) {
        this.ordemService = ordemService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Listar ordens de serviço")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Lista retornada",
            content = @Content(schema = @Schema(implementation = PaginatedResponse.class))),
        @ApiResponse(responseCode = "401", description = "Não autenticado"),
        @ApiResponse(responseCode = "403", description = "Acesso negado")
    })
    public ResponseEntity<PaginatedResponse<OrdemDTO>> listar(
            @Parameter(description = "Filtrar por status") @RequestParam(required = false) String status,
            @Parameter(description = "ID do técnico") @RequestParam(required = false) Long tecnicoId,
            @Parameter(description = "ID do cliente") @RequestParam(required = false) Long clienteId,
            @Parameter(description = "Filtrar por prioridade (BAIXA, NORMAL, ALTA, URGENTE)") @RequestParam(required = false) String prioridade,
            @Parameter(description = "Data início (ISO 8601)") @RequestParam(required = false) String dataInicio,
            @Parameter(description = "Data fim (ISO 8601)") @RequestParam(required = false) String dataFim,
            @Parameter(description = "Busca por aparelho ou defeito") @RequestParam(required = false) String search,
            @PageableDefault(page = 0, size = 20) Pageable pageable) {

        var page = ordemService.listarComFiltrosPaginado(status, tecnicoId, clienteId, prioridade, dataInicio, dataFim, search, pageable);

        var response = new PaginatedResponse<>(
            page.getContent(),
            page.getTotalElements(),
            page.getNumber(),
            page.getSize(),
            page.getTotalPages()
        );
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Buscar OS por ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "OS encontrada",
            content = @Content(schema = @Schema(implementation = OrdemDTO.class))),
        @ApiResponse(responseCode = "404", description = "OS não encontrada")
    })
    public ResponseEntity<OrdemDTO> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(ordemService.buscarPorId(id));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Criar OS", description = "Cria uma nova ordem de serviço com status 'Na Fila' e dispara notificação")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "OS criada",
            content = @Content(schema = @Schema(implementation = OrdemDTO.class))),
        @ApiResponse(responseCode = "400", description = "Dados inválidos"),
        @ApiResponse(responseCode = "401", description = "Não autenticado")
    })
    public ResponseEntity<OrdemDTO> criar(@Valid @RequestBody OrdemCriarRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ordemService.criar(request));
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Atualizar OS", description = "Atualização parcial com controle de versão otimista")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "OS atualizada",
            content = @Content(schema = @Schema(implementation = OrdemDTO.class))),
        @ApiResponse(responseCode = "409", description = "Conflito de versão"),
        @ApiResponse(responseCode = "400", description = "Transição de status inválida")
    })
    public ResponseEntity<OrdemDTO> atualizar(@PathVariable Long id,
                                              @Valid @RequestBody OrdemAtualizarRequest request) {
        return ResponseEntity.ok(ordemService.atualizar(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('GERENTE')")
    @Operation(summary = "Excluir OS (soft delete)", description = "Apenas gerentes podem excluir")
    @ApiResponses({
        @ApiResponse(responseCode = "204", description = "OS excluída"),
        @ApiResponse(responseCode = "403", description = "Acesso negado")
    })
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        ordemService.excluir(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO')")
    @Operation(summary = "Alterar status da OS", description = "Muda o status respeitando a máquina de estados")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Status alterado",
            content = @Content(schema = @Schema(implementation = OrdemDTO.class))),
        @ApiResponse(responseCode = "400", description = "Transição inválida"),
        @ApiResponse(responseCode = "409", description = "Conflito de versão")
    })
    public ResponseEntity<OrdemDTO> alterarStatus(@PathVariable Long id,
                                                  @Parameter(description = "Novo status") @RequestParam StatusOrdemServico status,
                                                  @Parameter(description = "Versão esperada") @RequestParam(required = false) Long versao) {
        return ResponseEntity.ok(ordemService.alterarStatus(id, status, versao));
    }
}