package com.assistencia.tecnica.application.controller;

import com.assistencia.tecnica.application.dto.response.NotificationDTO;
import com.assistencia.tecnica.domain.enums.TipoEventoNotificacao;
import com.assistencia.tecnica.domain.enums.CanalNotificacao;
import com.assistencia.tecnica.application.service.NotificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notificacoes")
@Tag(name = "Notificações", description = "Histórico de notificações das OS")
@SecurityRequirement(name = "bearerAuth")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    @Operation(summary = "Listar histórico de notificações por OS")
    @ApiResponse(responseCode = "200", description = "Histórico retornado")
    public List<NotificationDTO> listarPorOrdem(@RequestParam Long ordemId) {
        return notificationService.listarHistoricoPorOrdem(ordemId);
    }

    @PostMapping("/{ordemId}/evento")
    @Operation(summary = "Disparar evento de notificação manualmente")
    @ApiResponse(responseCode = "200", description = "Evento agendado")
    public void dispararEvento(@PathVariable Long ordemId,
                               @RequestParam TipoEventoNotificacao tipoEvento,
                               @RequestParam String destinatario) {
        notificationService.agendar(ordemId, tipoEvento,
            CanalNotificacao.EMAIL, destinatario);
    }
}