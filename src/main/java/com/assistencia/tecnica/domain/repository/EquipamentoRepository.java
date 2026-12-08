package com.assistencia.tecnica.domain.repository;

import com.assistencia.tecnica.domain.model.Equipamento;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface EquipamentoRepository extends JpaRepository<Equipamento, Long> {
    List<Equipamento> findByClienteIdAndAtivoTrue(Long clienteId);

    List<Equipamento> findByAtivoTrueOrderByCriadoEmDesc();

    Optional<Equipamento> findByNumeroSerie(String numeroSerie);
}