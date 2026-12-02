package com.assistencia.tecnica.application.controller;

import com.assistencia.tecnica.domain.repository.OrdemServicoRepository;
import com.assistencia.tecnica.domain.repository.ClienteRepository;
import com.assistencia.tecnica.domain.repository.EquipamentoRepository;
import com.assistencia.tecnica.domain.repository.EstoqueRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/relatorios")
@Tag(name = "Relatórios", description = "Estatísticas agregadas do dashboard")
@SecurityRequirement(name = "bearerAuth")
public class RelatorioController {

    private final OrdemServicoRepository ordemRepository;
    private final ClienteRepository clienteRepository;
    private final EquipamentoRepository equipamentoRepository;
    private final EstoqueRepository estoqueRepository;

    public RelatorioController(OrdemServicoRepository ordemRepository,
                               ClienteRepository clienteRepository,
                               EquipamentoRepository equipamentoRepository,
                               EstoqueRepository estoqueRepository) {
        this.ordemRepository = ordemRepository;
        this.clienteRepository = clienteRepository;
        this.equipamentoRepository = equipamentoRepository;
        this.estoqueRepository = estoqueRepository;
    }

    @GetMapping("/resumo")
    @PreAuthorize("hasAnyRole('ROLE_GERENTE', 'ROLE_TECNICO', 'ROLE_ATENDENTE')")
    @Operation(summary = "Resumo do dashboard", description = "Estatísticas agregadas de ordens, clientes, faturamento")
    @ApiResponse(responseCode = "200", description = "Estatísticas retornadas")
    public Map<String, Object> resumo() {
        var ordens = ordemRepository.findByAtivoTrueOrderByCriadoEmDesc();
        var clientes = clienteRepository.findByAtivoTrueOrderByNomeAsc();
        var equipamentos = equipamentoRepository.findByAtivoTrueOrderByCriadoEmDesc();
        var estoqueBaixo = estoqueRepository.findByAtivoTrueAndQuantidadeLessThanEqualEstoqueMinimo();

        long fechadas = ordens.stream()
            .filter(o -> o.getStatus() == com.assistencia.tecnica.domain.enums.StatusOrdemServico.PRONTO
                    || o.getStatus() == com.assistencia.tecnica.domain.enums.StatusOrdemServico.ENTREGUE)
            .count();

        BigDecimal faturamento = ordens.stream()
            .filter(o -> o.getStatus() == com.assistencia.tecnica.domain.enums.StatusOrdemServico.PRONTO
                    || o.getStatus() == com.assistencia.tecnica.domain.enums.StatusOrdemServico.ENTREGUE)
            .map(com.assistencia.tecnica.domain.model.OrdemServico::getValorTotal)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        double ticketMedio = fechadas > 0 ? faturamento.doubleValue() / fechadas : 0;

        Map<String, Long> statusCounts = ordens.stream()
            .collect(Collectors.groupingBy(
                o -> o.getStatus().name(),
                Collectors.counting()
            ));

        Map<String, Object> resultado = new HashMap<>();
        resultado.put("totalOrdens", ordens.size());
        resultado.put("ordensNaFila", statusCounts.getOrDefault("NA_FILA", 0L));
        resultado.put("ordensEmAnalise", statusCounts.getOrDefault("EM_ANALISE", 0L));
        resultado.put("ordensPronto", statusCounts.getOrDefault("PRONTO", 0L));
        resultado.put("ordensEntregue", statusCounts.getOrDefault("ENTREGUE", 0L));
        resultado.put("ordensCancelado", statusCounts.getOrDefault("CANCELADO", 0L));
        resultado.put("clientesAtivos", clientes.size());
        resultado.put("equipamentos", equipamentos.size());
        resultado.put("itensBaixoEstoque", estoqueBaixo.size());
        resultado.put("faturamentoTotal", faturamento);
        resultado.put("ticketMedio", ticketMedio);
        return resultado;
    }

    @GetMapping("/garantia-vencendo")
    @PreAuthorize("hasAnyRole('ROLE_GERENTE', 'ROLE_TECNICO', 'ROLE_ATENDENTE')")
    @Operation(summary = "Garantia vencendo", description = "Ordens com garantia vencendo em 30 dias ou já expirada")
    @ApiResponse(responseCode = "200", description = "Listas de vencendo e expiradas")
    public Map<String, Object> garantiaVencendo() {
        Instant hoje = Instant.now().truncatedTo(ChronoUnit.DAYS);
        Instant limite = hoje.plus(30, ChronoUnit.DAYS);

        var ordens = ordemRepository.findByAtivoTrueAndGarantiaFimIsNotNull();

        var vencendo = ordens.stream()
            .filter(o -> o.getGarantiaFim() != null
                && !o.getGarantiaFim().isBefore(hoje)
                && !o.getGarantiaFim().isAfter(limite))
            .toList();

        var expiradas = ordens.stream()
            .filter(o -> o.getGarantiaFim() != null && o.getGarantiaFim().isBefore(hoje))
            .toList();

        return Map.of("vencendo", vencendo, "expiradas", expiradas);
    }
}