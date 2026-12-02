package com.assistencia.tecnica.application.controller;

import com.assistencia.tecnica.application.dto.request.MensagemCriarRequest;
import com.assistencia.tecnica.domain.model.Mensagem;
import com.assistencia.tecnica.domain.repository.MensagemRepository;
import com.assistencia.tecnica.domain.repository.OrdemServicoRepository;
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
    @PreAuthorize("hasAnyRole('ROLE_GERENTE', 'ROLE_TECNICO', 'ROLE_ATENDENTE')")
    @Operation(summary = "Listar mensagens", description = "Filtrar por ordemId e/ou lida")
    public List<Mensagem> listar(
            @RequestParam(required = false) Long ordemId,
            @RequestParam(required = false) Boolean lida) {
        if (ordemId != null && lida != null) {
            return repository.findByOrdemIdAndLida(ordemId, lida);
        }
        if (ordemId != null) {
            return repository.findByOrdemIdOrderByCriadoEmAsc(ordemId);
        }
        return repository.findAll();
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ROLE_GERENTE', 'ROLE_TECNICO', 'ROLE_ATENDENTE')")
    @Operation(summary = "Criar mensagem")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Mensagem criada"),
        @ApiResponse(responseCode = "404", description = "Ordem não encontrada")
    })
    public Mensagem criar(@Valid @RequestBody MensagemCriarRequest request) {
        var ordem = ordemRepository.findById(request.ordemId())
            .orElseThrow(() -> new RuntimeException("Ordem não encontrada"));
        Mensagem m = new Mensagem();
        m.setOrdem(ordem);
        m.setRemetente(Mensagem.Remetente.valueOf(request.remetente()));
        m.setRemetenteNome(request.remetenteNome());
        m.setTexto(request.texto());
        m.setLida(false);
        return repository.save(m);
    }

    @PatchMapping("/{id}/lida")
    @PreAuthorize("hasAnyRole('ROLE_GERENTE', 'ROLE_TECNICO', 'ROLE_ATENDENTE')")
    @Operation(summary = "Marcar mensagem como lida")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Mensagem marcada"),
        @ApiResponse(responseCode = "404", description = "Mensagem não encontrada")
    })
    public Mensagem marcarLida(@PathVariable Long id) {
        Mensagem m = repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Mensagem não encontrada"));
        m.setLida(true);
        return repository.save(m);
    }
}