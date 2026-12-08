package com.assistencia.tecnica.domain.repository;

import com.assistencia.tecnica.domain.model.OrdemServico;
import com.assistencia.tecnica.domain.enums.StatusOrdemServico;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface OrdemServicoRepository extends JpaRepository<OrdemServico, Long> {

    List<OrdemServico> findByClienteIdAndAtivoTrueOrderByCriadoEmDesc(Long clienteId);

    List<OrdemServico> findByTecnicoIdAndAtivoTrueOrderByCriadoEmDesc(Long tecnicoId);

    List<OrdemServico> findByStatusAndAtivoTrueOrderByCriadoEmDesc(StatusOrdemServico status);

    @Query("""
        SELECT o FROM OrdemServico o
        LEFT JOIN FETCH o.tecnico t
        LEFT JOIN FETCH o.cliente c
        LEFT JOIN FETCH o.equipamento e
        WHERE o.ativo = true
        AND (:status IS NULL OR o.status = :status)
        AND (:tecnicoId IS NULL OR o.tecnico.id = :tecnicoId)
        AND (:clienteId IS NULL OR o.cliente.id = :clienteId)
        AND (:prioridade IS NULL OR o.prioridade = :prioridade)
        AND (:dataInicio IS NULL OR o.criadoEm >= :dataInicio)
        AND (:dataFim IS NULL OR o.criadoEm <= :dataFim)
        AND (:search IS NULL OR (LOWER(o.aparelho) LIKE LOWER(CONCAT('%', :search, '%'))
             OR LOWER(o.defeito) LIKE LOWER(CONCAT('%', :search, '%'))))
        ORDER BY o.criadoEm DESC
        """)
    List<OrdemServico> findWithFilters(
            @Param("status") StatusOrdemServico status,
            @Param("tecnicoId") Long tecnicoId,
            @Param("clienteId") Long clienteId,
            @Param("prioridade") com.assistencia.tecnica.domain.enums.Prioridade prioridade,
            @Param("dataInicio") java.time.Instant dataInicio,
            @Param("dataFim") java.time.Instant dataFim,
            @Param("search") String search);

    @Query("""
        SELECT o FROM OrdemServico o
        LEFT JOIN FETCH o.tecnico t
        LEFT JOIN FETCH o.cliente c
        LEFT JOIN FETCH o.equipamento e
        WHERE o.ativo = true
        AND (:status IS NULL OR o.status = :status)
        AND (:tecnicoId IS NULL OR o.tecnico.id = :tecnicoId)
        AND (:clienteId IS NULL OR o.cliente.id = :clienteId)
        AND (:prioridade IS NULL OR o.prioridade = :prioridade)
        AND (:dataInicio IS NULL OR o.criadoEm >= :dataInicio)
        AND (:dataFim IS NULL OR o.criadoEm <= :dataFim)
        AND (:search IS NULL OR (LOWER(o.aparelho) LIKE LOWER(CONCAT('%', :search, '%'))
             OR LOWER(o.defeito) LIKE LOWER(CONCAT('%', :search, '%'))))
        ORDER BY o.criadoEm DESC
        """)
    Page<OrdemServico> findWithFiltersPaginado(
            @Param("status") StatusOrdemServico status,
            @Param("tecnicoId") Long tecnicoId,
            @Param("clienteId") Long clienteId,
            @Param("prioridade") com.assistencia.tecnica.domain.enums.Prioridade prioridade,
            @Param("dataInicio") java.time.Instant dataInicio,
            @Param("dataFim") java.time.Instant dataFim,
            @Param("search") String search,
            Pageable pageable);

    @Query("SELECT COUNT(o) FROM OrdemServico o WHERE o.ativo = true"
            + " AND (:status IS NULL OR o.status = :status)"
            + " AND (:tecnicoId IS NULL OR o.tecnico.id = :tecnicoId)"
            + " AND (:clienteId IS NULL OR o.cliente.id = :clienteId)"
            + " AND (:prioridade IS NULL OR o.prioridade = :prioridade)"
            + " AND (:dataInicio IS NULL OR o.criadoEm >= :dataInicio)"
            + " AND (:dataFim IS NULL OR o.criadoEm <= :dataFim)"
            + " AND (:search IS NULL OR (LOWER(o.aparelho) LIKE LOWER(CONCAT('%', :search, '%'))"
            + " OR LOWER(o.defeito) LIKE LOWER(CONCAT('%', :search, '%'))))")
    Long countWithFilters(
            @Param("status") StatusOrdemServico status,
            @Param("tecnicoId") Long tecnicoId,
            @Param("clienteId") Long clienteId,
            @Param("prioridade") com.assistencia.tecnica.domain.enums.Prioridade prioridade,
            @Param("dataInicio") java.time.Instant dataInicio,
            @Param("dataFim") java.time.Instant dataFim,
            @Param("search") String search);

    List<OrdemServico> findByAtivoTrueOrderByCriadoEmDesc();

    List<OrdemServico> findByAtivoTrueAndGarantiaFimIsNotNull();

    boolean existsByIdAndAtivoTrue(Long id);

    Optional<OrdemServico> findByIdAndAtivoTrue(Long id);
}