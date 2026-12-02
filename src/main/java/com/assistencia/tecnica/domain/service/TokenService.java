package com.assistencia.tecnica.domain.service;

import com.assistencia.tecnica.domain.model.Funcionario;
import com.assistencia.tecnica.domain.model.RefreshToken;
import com.assistencia.tecnica.domain.repository.RefreshTokenRepository;
import java.time.Instant;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Gerencia refresh tokens: emissao, validacao e revocacao (logout do lado do servidor).
 */
@Service
public class TokenService {

    private final RefreshTokenRepository refreshTokenRepository;

    public TokenService(RefreshTokenRepository refreshTokenRepository) {
        this.refreshTokenRepository = refreshTokenRepository;
    }

    @Transactional
    public String emitir(Funcionario funcionario, Instant expiresAt) {
        String jti = UUID.randomUUID().toString();
        refreshTokenRepository.save(new RefreshToken(jti, funcionario, expiresAt));
        return jti;
    }

    @Transactional
    public boolean valido(String jti) {
        return refreshTokenRepository.existsByJtiAndRevokedAtIsNullAndExpiresAtAfter(jti, Instant.now());
    }

    @Transactional
    public void revogar(String jti) {
        refreshTokenRepository.findByJti(jti).ifPresent(RefreshToken::revogar);
    }

    @Transactional
    public void revogarTodosDoFuncionario(Long funcionarioId) {
        refreshTokenRepository.findByFuncionarioId(funcionarioId).forEach(RefreshToken::revogar);
    }
}
