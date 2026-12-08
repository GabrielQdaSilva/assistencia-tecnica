package com.assistencia.tecnica.domain.repository;

import com.assistencia.tecnica.domain.model.RefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {

    Optional<RefreshToken> findByJti(String jti);

    java.util.List<RefreshToken> findByFuncionarioId(Long funcionarioId);

    boolean existsByJtiAndRevokedAtIsNullAndExpiresAtAfter(String jti, java.time.Instant agora);
}
