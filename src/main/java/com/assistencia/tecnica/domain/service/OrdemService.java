package com.assistencia.tecnica.domain.service;

import com.assistencia.tecnica.application.dto.request.OrdemCriarRequest;
import com.assistencia.tecnica.application.dto.request.OrdemAtualizarRequest;
import com.assistencia.tecnica.application.dto.response.OrdemDTO;
import com.assistencia.tecnica.application.exception.InvalidTransitionException;
import com.assistencia.tecnica.application.exception.ResourceNotFoundException;
import com.assistencia.tecnica.application.exception.VersionConflictException;
import com.assistencia.tecnica.application.service.NotificationService;
import com.assistencia.tecnica.domain.enums.CanalNotificacao;
import com.assistencia.tecnica.domain.enums.StatusOrdemServico;
import com.assistencia.tecnica.domain.enums.TipoEventoNotificacao;
import com.assistencia.tecnica.domain.model.Cliente;
import com.assistencia.tecnica.domain.model.Equipamento;
import com.assistencia.tecnica.domain.model.Estoque;
import com.assistencia.tecnica.domain.model.Funcionario;
import com.assistencia.tecnica.domain.model.HistoricoStatusOs;
import com.assistencia.tecnica.domain.model.ItemOrdem;
import com.assistencia.tecnica.domain.model.OrdemServico;
import com.assistencia.tecnica.domain.repository.ClienteRepository;
import com.assistencia.tecnica.domain.repository.EquipamentoRepository;
import com.assistencia.tecnica.domain.repository.EstoqueRepository;
import com.assistencia.tecnica.domain.repository.FuncionarioRepository;
import com.assistencia.tecnica.domain.repository.HistoricoStatusOsRepository;
import com.assistencia.tecnica.domain.repository.OrdemServicoRepository;
import com.assistencia.tecnica.application.mapper.OrdemMapper;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrdemService {

    private final OrdemServicoRepository ordemRepository;
    private final FuncionarioRepository funcionarioRepository;
    private final ClienteRepository clienteRepository;
    private final EquipamentoRepository equipamentoRepository;
    private final EstoqueRepository estoqueRepository;
    private final HistoricoStatusOsRepository historicoRepository;
    private final NotificationService notificationService;

    public OrdemService(OrdemServicoRepository ordemRepository,
                        FuncionarioRepository funcionarioRepository,
                        ClienteRepository clienteRepository,
                        EquipamentoRepository equipamentoRepository,
                        EstoqueRepository estoqueRepository,
                        HistoricoStatusOsRepository historicoRepository,
                        NotificationService notificationService) {
        this.ordemRepository = ordemRepository;
        this.funcionarioRepository = funcionarioRepository;
        this.clienteRepository = clienteRepository;
        this.equipamentoRepository = equipamentoRepository;
        this.estoqueRepository = estoqueRepository;
        this.historicoRepository = historicoRepository;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public OrdemDTO buscarPorId(Long id) {
        OrdemServico ordem = ordemRepository.findByIdAndAtivoTrue(id)
            .orElseThrow(() -> new ResourceNotFoundException("Ordem de serviço", id));
        return OrdemMapper.toDto(ordem);
    }

    @Transactional(readOnly = true)
    public List<OrdemDTO> listarPorCliente(Long clienteId) {
        return ordemRepository.findByClienteIdAndAtivoTrueOrderByCriadoEmDesc(clienteId)
            .stream().map(OrdemMapper::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<OrdemDTO> listarPorTecnico(Long tecnicoId) {
        return ordemRepository.findByTecnicoIdAndAtivoTrueOrderByCriadoEmDesc(tecnicoId)
            .stream().map(OrdemMapper::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<OrdemDTO> listarPorStatus(StatusOrdemServico status) {
        return ordemRepository.findByStatusAndAtivoTrueOrderByCriadoEmDesc(status)
            .stream().map(OrdemMapper::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<OrdemDTO> listarComFiltros(String status, Long tecnicoId, Long clienteId, String prioridade, String dataInicio, String dataFim, String search) {
        StatusOrdemServico statusEnum = null;
        if (status != null && !status.isBlank()) {
            statusEnum = StatusOrdemServico.fromString(status);
        }
        com.assistencia.tecnica.domain.enums.Prioridade prioridadeEnum = null;
        if (prioridade != null && !prioridade.isBlank()) {
            prioridadeEnum = com.assistencia.tecnica.domain.enums.Prioridade.valueOf(prioridade.toUpperCase());
        }
        java.time.Instant inicio = null;
        if (dataInicio != null && !dataInicio.isBlank()) {
            inicio = java.time.Instant.parse(dataInicio);
        }
        java.time.Instant fim = null;
        if (dataFim != null && !dataFim.isBlank()) {
            fim = java.time.Instant.parse(dataFim);
        }
        return ordemRepository.findWithFilters(statusEnum, tecnicoId, clienteId, prioridadeEnum, inicio, fim, search)
            .stream().map(OrdemMapper::toDto).toList();
    }

    @Transactional(readOnly = true)
    public long contarComFiltros(String status, Long tecnicoId, Long clienteId, String prioridade, String dataInicio, String dataFim, String search) {
        StatusOrdemServico statusEnum = null;
        if (status != null && !status.isBlank()) {
            statusEnum = StatusOrdemServico.fromString(status);
        }
        com.assistencia.tecnica.domain.enums.Prioridade prioridadeEnum = null;
        if (prioridade != null && !prioridade.isBlank()) {
            prioridadeEnum = com.assistencia.tecnica.domain.enums.Prioridade.valueOf(prioridade.toUpperCase());
        }
        java.time.Instant inicio = null;
        if (dataInicio != null && !dataInicio.isBlank()) {
            inicio = java.time.Instant.parse(dataInicio);
        }
        java.time.Instant fim = null;
        if (dataFim != null && !dataFim.isBlank()) {
            fim = java.time.Instant.parse(dataFim);
        }
        return ordemRepository.countWithFilters(statusEnum, tecnicoId, clienteId, prioridadeEnum, inicio, fim, search);
    }

    @Transactional(readOnly = true)
    public Page<OrdemDTO> listarComFiltrosPaginado(String status, Long tecnicoId, Long clienteId, String prioridade, String dataInicio, String dataFim, String search, Pageable pageable) {
        StatusOrdemServico statusEnum = null;
        if (status != null && !status.isBlank()) {
            statusEnum = StatusOrdemServico.fromString(status);
        }
        com.assistencia.tecnica.domain.enums.Prioridade prioridadeEnum = null;
        if (prioridade != null && !prioridade.isBlank()) {
            prioridadeEnum = com.assistencia.tecnica.domain.enums.Prioridade.valueOf(prioridade.toUpperCase());
        }
        java.time.Instant inicio = null;
        if (dataInicio != null && !dataInicio.isBlank()) {
            inicio = java.time.Instant.parse(dataInicio);
        }
        java.time.Instant fim = null;
        if (dataFim != null && !dataFim.isBlank()) {
            fim = java.time.Instant.parse(dataFim);
        }
        return ordemRepository.findWithFiltersPaginado(statusEnum, tecnicoId, clienteId, prioridadeEnum, inicio, fim, search, pageable)
            .map(OrdemMapper::toDto);
    }

    @Transactional
    public OrdemDTO criar(OrdemCriarRequest request) {
        Funcionario tecnico = funcionarioRepository.findById(request.tecnicoId())
            .filter(Funcionario::getAtivo)
            .orElseThrow(() -> new ResourceNotFoundException("Técnico", request.tecnicoId()));

        Cliente cliente = clienteRepository.findById(request.clienteId())
            .filter(Cliente::getAtivo)
            .orElseThrow(() -> new ResourceNotFoundException("Cliente", request.clienteId()));

        Equipamento equipamento = equipamentoRepository.findById(request.equipamentoId())
            .filter(Equipamento::getAtivo)
            .orElseThrow(() -> new ResourceNotFoundException("Equipamento", request.equipamentoId()));

        OrdemServico ordem = OrdemMapper.toEntity(request);
        ordem.setTecnico(tecnico);
        ordem.setCliente(cliente);
        ordem.setEquipamento(equipamento);
        ordem.calcularValorTotal();
        ordem.setStatus(StatusOrdemServico.NA_FILA);

        OrdemServico salva = ordemRepository.save(ordem);

        // Registra histórico de status inicial
        registrarHistoricoStatus(salva, null, StatusOrdemServico.NA_FILA, tecnico);

        // Processa itens da ordem (baixa de estoque)
        if (request.itens() != null && !request.itens().isEmpty()) {
            for (var itemReq : request.itens()) {
                if (itemReq.estoqueId() != null) {
                    processarItemOrdem(salva, itemReq, tecnico);
                }
            }
        }

        if (cliente.getEmail() != null && Boolean.TRUE.equals(cliente.getConsentimentoNotificacao())) {
            notificationService.agendar(salva.getId(), TipoEventoNotificacao.CRIACAO,
                CanalNotificacao.EMAIL, cliente.getEmail());
        }

        return OrdemMapper.toDto(salva);
    }

    @Transactional
    public OrdemDTO atualizar(Long id, OrdemAtualizarRequest request) {
        OrdemServico ordem = ordemRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Ordem de serviço", id));

        if (!ordem.getAtivo()) {
            throw new ResourceNotFoundException("Ordem de serviço", id);
        }

        if (request.versao() != null && !request.versao().equals(ordem.getVersao())) {
            throw new VersionConflictException(id, request.versao(), ordem.getVersao());
        }

        StatusOrdemServico statusAtual = ordem.getStatus();
        StatusOrdemServico statusAlvo = null;

        if (request.status() != null && !request.status().isBlank()) {
            statusAlvo = StatusOrdemServico.fromString(request.status());
            validarTransicao(statusAtual, statusAlvo);
            ordem.setStatus(statusAlvo);
        }

        OrdemMapper.applyUpdate(ordem, request);

        OrdemServico salva = ordemRepository.save(ordem);

        // Registra histórico de status se houve mudança
        if (statusAlvo != null) {
            registrarHistoricoStatus(salva, statusAtual, statusAlvo, salva.getTecnico());
        }

        if (statusAlvo != null && salva.getCliente().getEmail() != null
            && Boolean.TRUE.equals(salva.getCliente().getConsentimentoNotificacao())) {
            notificationService.agendar(salva.getId(), TipoEventoNotificacao.STATUS_ALTERADO,
                CanalNotificacao.EMAIL, salva.getCliente().getEmail(), statusAlvo.name());
        }

        return OrdemMapper.toDto(salva);
    }

    @Transactional
    public OrdemDTO alterarStatus(Long id, StatusOrdemServico novoStatus, Long versaoEsperada) {
        OrdemServico ordem = ordemRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Ordem de serviço", id));

        if (!ordem.getAtivo()) {
            throw new ResourceNotFoundException("Ordem de serviço", id);
        }

        if (versaoEsperada != null && !versaoEsperada.equals(ordem.getVersao())) {
            throw new VersionConflictException(id, versaoEsperada, ordem.getVersao());
        }

        validarTransicao(ordem.getStatus(), novoStatus);
        StatusOrdemServico statusAnterior = ordem.getStatus();
        ordem.setStatus(novoStatus);

        OrdemServico salva = ordemRepository.save(ordem);

        // Registra histórico de status
        registrarHistoricoStatus(salva, statusAnterior, novoStatus, salva.getTecnico());

        if (salva.getCliente().getEmail() != null
            && Boolean.TRUE.equals(salva.getCliente().getConsentimentoNotificacao())) {
            notificationService.agendar(salva.getId(), TipoEventoNotificacao.STATUS_ALTERADO,
                CanalNotificacao.EMAIL, salva.getCliente().getEmail(), novoStatus.name());
        }

        return OrdemMapper.toDto(salva);
    }

    @Transactional
    public void excluir(Long id) {
        OrdemServico ordem = ordemRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Ordem de serviço", id));
        ordem.setAtivo(false);
        ordem.setDeletadoEm(Instant.now());
        ordemRepository.save(ordem);
    }

    private void validarTransicao(StatusOrdemServico atual, StatusOrdemServico alvo) {
        if (atual == alvo) return;

        Map<StatusOrdemServico, Set<StatusOrdemServico>> transicoesPermitidas = Map.of(
            StatusOrdemServico.NA_FILA, Set.of(StatusOrdemServico.EM_ANALISE, StatusOrdemServico.CANCELADO),
            StatusOrdemServico.EM_ANALISE, Set.of(StatusOrdemServico.ORCAMENTO_APROVADO, StatusOrdemServico.CANCELADO),
            StatusOrdemServico.ORCAMENTO_APROVADO, Set.of(StatusOrdemServico.EM_REPARO, StatusOrdemServico.CANCELADO),
            StatusOrdemServico.EM_REPARO, Set.of(StatusOrdemServico.PRONTO, StatusOrdemServico.CANCELADO),
            StatusOrdemServico.PRONTO, Set.of(StatusOrdemServico.ENTREGUE, StatusOrdemServico.CANCELADO),
            StatusOrdemServico.ENTREGUE, Set.of(),
            StatusOrdemServico.CANCELADO, Set.of()
        );

        Set<StatusOrdemServico> permitidos = transicoesPermitidas.get(atual);
        if (permitidos == null || !permitidos.contains(alvo)) {
            throw new InvalidTransitionException(atual, alvo);
        }
    }

    private void registrarHistoricoStatus(OrdemServico ordem, StatusOrdemServico anterior, StatusOrdemServico novo, Funcionario responsavel) {
        HistoricoStatusOs historico = new HistoricoStatusOs();
        historico.setOrdem(ordem);
        historico.setStatusAnterior(anterior != null ? anterior.name() : null);
        historico.setStatusNovo(novo.name());
        historico.setResponsavel(responsavel);
        historico.setAlteradoEm(Instant.now());
        historicoRepository.save(historico);
    }

    private void processarItemOrdem(OrdemServico ordem, com.assistencia.tecnica.application.dto.request.CreateItemOrdemRequest itemReq, Funcionario responsavel) {
        Estoque estoque = estoqueRepository.findById(itemReq.estoqueId())
            .orElseThrow(() -> new ResourceNotFoundException("Item de estoque", itemReq.estoqueId()));

        if (!estoque.getAtivo()) {
            throw new IllegalStateException("Item de estoque inativo: " + estoque.getNome());
        }
        if (estoque.getQuantidade() < itemReq.quantidade()) {
            throw new IllegalStateException("Estoque insuficiente para " + estoque.getNome() +
                ": disponível " + estoque.getQuantidade() + ", solicitado " + itemReq.quantidade());
        }

        // Baixa no estoque
        estoque.setQuantidade(estoque.getQuantidade() - itemReq.quantidade());
        estoqueRepository.save(estoque);

        // Cria item da ordem
        ItemOrdem item = new ItemOrdem();
        item.setOrdem(ordem);
        item.setEstoque(estoque);
        item.setDescricao(itemReq.descricao());
        item.setQuantidade(itemReq.quantidade());
        item.setValorUnitario(itemReq.valorUnitario());
        item.setValorTotal(itemReq.valorUnitario().multiply(BigDecimal.valueOf(itemReq.quantidade())));
        // O ItemOrdem será salvo em cascata pela ordem
    }
}