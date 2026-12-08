package com.assistencia.tecnica.domain.repository;

import com.assistencia.tecnica.domain.model.RefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Repository
public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {

    Optional<RefreshToken> findByJti(String jti);

    java.util.List<RefreshToken> findByFuncionarioId(Long funcionarioId);

    boolean existsByJtiAndRevokedAtIsNullAndExpiresAtAfter(String jti, java.time.Instant agora);

    @Modifying
    @Transactional
    @Query("DELETE FROM RefreshToken r WHERE r.expiresAt < :agora OR r.revokedAt < :agora")
    int deleteByExpiresAtBeforeOrRevokedAtBefore(Instant agora);
}
