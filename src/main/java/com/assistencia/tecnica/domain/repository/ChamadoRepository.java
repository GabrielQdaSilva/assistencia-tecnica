package com.assistencia.tecnica.domain.repository;

import com.assistencia.tecnica.domain.model.Chamado;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ChamadoRepository extends JpaRepository<Chamado, Long> {
    
    Optional<Chamado> findByIdAndAtivoTrue(Long id);
    
    List<Chamado> findByStatusAndAtivoTrue(String status);
    
    List<Chamado> findByClienteIdAndAtivoTrue(Long clienteId);
    
    List<Chamado> findByStatusAndClienteIdAndAtivoTrue(String status, Long clienteId);
    
    List<Chamado> findByAtivoTrueOrderByDataDesc();
    
    List<Chamado> findByClienteIdAndAtivoTrueOrderByDataDesc(Long clienteId);
}