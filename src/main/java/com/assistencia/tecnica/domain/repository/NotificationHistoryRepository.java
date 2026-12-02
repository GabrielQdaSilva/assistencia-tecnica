package com.assistencia.tecnica.domain.repository;

import com.assistencia.tecnica.domain.model.NotificationHistory;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface NotificationHistoryRepository extends JpaRepository<NotificationHistory, Long> {
    List<NotificationHistory> findByOrdemIdOrderByCriadoEmDesc(Long ordemId);

    @Query("""
        SELECT h FROM NotificationHistory h
        WHERE h.ordemId = :ordemId
        ORDER BY h.criadoEm DESC
        """)
    List<NotificationHistory> findByOrdemId(@Param("ordemId") Long ordemId);
}