package com.assistencia.tecnica.application.controller;

import com.assistencia.tecnica.application.dto.request.MensagemCriarRequest;
import com.assistencia.tecnica.application.dto.response.MensagemDTO;
import com.assistencia.tecnica.application.dto.response.PaginatedResponse;
import com.assistencia.tecnica.application.exception.ResourceNotFoundException;
import com.assistencia.tecnica.domain.model.Mensagem;
import com.assistencia.tecnica.domain.repository.MensagemRepository;
import com.assistencia.tecnica.domain.repository.OrdemServicoRepository;
import com.assistencia.tecnica.application.mapper.MensagemMapper;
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

import java.util.List;

@RestController
@RequestMapping("/api/mensagens")
@Tag(name = "Mensagens", description = "Mensagens vinculadas a ordens de serviço")
@SecurityRequirement(name = "bearerAuth")
public class MensagemController {

    private final MensagemRepository repository;
    private final OrdemServicoRepository ordemRepository;

    public MensagemController(MensagemRepository repository, OrdemServicoRepository ordemRepository) {
        this.repository = repository;
        this.ordemRepository = ordemRepository;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Listar mensagens", description = "Filtrar por ordemId e/ou lida")
    public ResponseEntity<PaginatedResponse<MensagemDTO>> listar(
            @RequestParam(required = false) Long ordemId,
            @RequestParam(required = false) Boolean lida,
            Pageable pageable) {
        var page = repository.findAll(pageable).map(MensagemMapper::toDto);
        return ResponseEntity.ok(new PaginatedResponse<>(
            page.getContent(),
            page.getTotalElements(),
            page.getNumber(),
            page.getSize(),
            page.getTotalPages()
        ));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Criar mensagem")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Mensagem criada"),
        @ApiResponse(responseCode = "404", description = "Ordem não encontrada")
    })
    public MensagemDTO criar(@Valid @RequestBody MensagemCriarRequest request) {
        var ordem = ordemRepository.findById(request.ordemId())
            .orElseThrow(() -> new ResourceNotFoundException("Ordem", request.ordemId()));
        Mensagem m = new Mensagem();
        m.setOrdem(ordem);
        m.setRemetente(Mensagem.Remetente.valueOf(request.remetente()));
        m.setRemetenteNome(request.remetenteNome());
        m.setTexto(request.texto());
        m.setLida(false);
        return MensagemMapper.toDto(repository.save(m));
    }

    @PatchMapping("/{id}/lida")
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Marcar mensagem como lida")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Mensagem marcada"),
        @ApiResponse(responseCode = "404", description = "Mensagem não encontrada")
    })
    public MensagemDTO marcarLida(@PathVariable Long id) {
        Mensagem m = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Mensagem", id));
        m.setLida(true);
        return MensagemMapper.toDto(repository.save(m));
    }
}