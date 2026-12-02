package com.assistencia.tecnica.domain.repository;

import com.assistencia.tecnica.domain.model.Chamado;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ChamadoRepository extends JpaRepository<Chamado, Long> {
    List<Chamado> findByStatus(String status);
    List<Chamado> findByClienteId(Long clienteId);
    List<Chamado> findByStatusAndClienteId(String status, Long clienteId);
}