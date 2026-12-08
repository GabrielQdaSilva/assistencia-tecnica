package com.assistencia.tecnica.domain.repository;

import com.assistencia.tecnica.domain.model.HistoricoStatusOs;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface HistoricoStatusOsRepository extends JpaRepository<HistoricoStatusOs, Long> {
    Page<HistoricoStatusOs> findByOrdemId(Long ordemId, Pageable pageable);
}