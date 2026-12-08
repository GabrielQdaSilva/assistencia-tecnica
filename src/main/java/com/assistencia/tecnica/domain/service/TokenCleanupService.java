package com.assistencia.tecnica.domain.service;

import com.assistencia.tecnica.domain.repository.RefreshTokenRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

/**
 * Serviço de limpeza periódica de refresh tokens expirados/revogados.
 * Executa diariamente às 03:00 AM.
 */
@Service
public class TokenCleanupService {

    private final RefreshTokenRepository refreshTokenRepository;

    public TokenCleanupService(RefreshTokenRepository refreshTokenRepository) {
        this.refreshTokenRepository = refreshTokenRepository;
    }

    @Transactional
    @Scheduled(cron = "0 0 3 * * *") // Diariamente às 03:00
    public void limparTokensExpirados() {
        Instant agora = Instant.now();
        int removidos = refreshTokenRepository.deleteByExpiresAtBeforeOrRevokedAtBefore(agora);
        if (removidos > 0) {
            System.out.println("[TokenCleanup] Removidos " + removidos + " refresh tokens expirados/revogados");
        }
    }
}