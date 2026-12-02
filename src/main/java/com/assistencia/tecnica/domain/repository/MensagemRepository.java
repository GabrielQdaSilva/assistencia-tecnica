package com.assistencia.tecnica.domain.repository;

import com.assistencia.tecnica.domain.model.Mensagem;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface MensagemRepository extends JpaRepository<Mensagem, Long> {
    List<Mensagem> findByOrdemIdOrderByCriadoEmAsc(Long ordemId);

    @Query("SELECT m FROM Mensagem m WHERE m.ordem.id = :ordemId AND m.lida = :lida ORDER BY m.criadoEm ASC")
    List<Mensagem> findByOrdemIdAndLida(@Param("ordemId") Long ordemId, @Param("lida") Boolean lida);
}