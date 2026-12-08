package com.assistencia.tecnica.application.controller;

import com.assistencia.tecnica.domain.repository.ClienteRepository;
import com.assistencia.tecnica.domain.repository.EquipamentoRepository;
import com.assistencia.tecnica.domain.repository.EstoqueRepository;
import com.assistencia.tecnica.domain.repository.FuncionarioRepository;
import com.assistencia.tecnica.domain.repository.MensagemRepository;
import com.assistencia.tecnica.domain.repository.OrdemServicoRepository;
import com.assistencia.tecnica.domain.repository.ChamadoRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.io.PrintWriter;
import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/backup")
@Tag(name = "Backup", description = "Exportação e importação de dados")
@SecurityRequirement(name = "bearerAuth")
public class BackupController {

    private final ClienteRepository clienteRepository;
    private final EquipamentoRepository equipamentoRepository;
    private final EstoqueRepository estoqueRepository;
    private final FuncionarioRepository funcionarioRepository;
    private final OrdemServicoRepository ordemRepository;
    private final ChamadoRepository chamadoRepository;
    private final MensagemRepository mensagemRepository;

    public BackupController(ClienteRepository clienteRepository,
                            EquipamentoRepository equipamentoRepository,
                            EstoqueRepository estoqueRepository,
                            FuncionarioRepository funcionarioRepository,
                            OrdemServicoRepository ordemRepository,
                            ChamadoRepository chamadoRepository,
                            MensagemRepository mensagemRepository) {
        this.clienteRepository = clienteRepository;
        this.equipamentoRepository = equipamentoRepository;
        this.estoqueRepository = estoqueRepository;
        this.funcionarioRepository = funcionarioRepository;
        this.ordemRepository = ordemRepository;
        this.chamadoRepository = chamadoRepository;
        this.mensagemRepository = mensagemRepository;
    }

    @GetMapping("/exportar")
    @PreAuthorize("hasRole('GERENTE')")
    @Operation(summary = "Exportar todos os dados", description = "Gera um JSON com todas as entidades para backup")
    @ApiResponse(responseCode = "200", description = "Arquivo de backup gerado")
    public void exportar(HttpServletResponse response) throws IOException {
        response.setContentType("application/json");
        response.setHeader("Content-Disposition", "attachment; filename=backup-" + Instant.now().toString().replace(":", "-") + ".json");

        Map<String, Object> backup = new HashMap<>();
        backup.put("exportadoEm", Instant.now().toString());
        backup.put("versao", "1.0");
        backup.put("clientes", clienteRepository.findAll());
        backup.put("equipamentos", equipamentoRepository.findAll());
        backup.put("estoque", estoqueRepository.findAll());
        backup.put("funcionarios", funcionarioRepository.findAll());
        backup.put("ordens", ordemRepository.findAll());
        backup.put("chamados", chamadoRepository.findAll());
        backup.put("mensagens", mensagemRepository.findAll());

        try (PrintWriter writer = response.getWriter()) {
            writer.write(new com.fasterxml.jackson.databind.ObjectMapper().writerWithDefaultPrettyPrinter().writeValueAsString(backup));
        }
    }

    @PostMapping("/importar")
    @PreAuthorize("hasRole('GERENTE')")
    @Operation(summary = "Importar dados de backup", description = "Restaura dados a partir de um JSON de backup (apenas desenvolvimento)")
    @ApiResponse(responseCode = "200", description = "Importação concluída")
    public Map<String, Object> importar(@RequestBody Map<String, Object> backupData) {
        // Esta é uma implementação básica - em produção, deve-se usar migrações Flyway ou similar
        Map<String, Object> resultado = new HashMap<>();
        resultado.put("sucesso", false);
        resultado.put("mensagem", "Importação de backup não implementada completamente. Use migrações Flyway para produção.");
        return resultado;
    }
}