package com.assistencia.tecnica.domain.repository;

import com.assistencia.tecnica.domain.model.NotificationOutbox;
import com.assistencia.tecnica.domain.enums.StatusNotificacao;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface NotificationOutboxRepository extends JpaRepository<NotificationOutbox, Long> {

    List<NotificationOutbox> findByStatusAndTentativaLessThan(StatusNotificacao status, Integer maxTentativas);

    @Query("""
        SELECT o FROM NotificationOutbox o
        WHERE o.status = :status
        AND o.tentativa < o.maxTentativas
        ORDER BY o.criadoEm ASC
        """)
    List<NotificationOutbox> findPendentesParaProcessar(@Param("status") StatusNotificacao status);

    boolean existsByChaveIdempotencia(String chaveIdempotencia);

    List<NotificationOutbox> findByOrdemId(Long ordemId);
}