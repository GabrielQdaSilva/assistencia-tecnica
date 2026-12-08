package com.assistencia.tecnica.infrastructure.security;

import com.assistencia.tecnica.domain.model.Funcionario;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import java.util.Date;
import java.util.UUID;
import javax.crypto.SecretKey;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class JwtUtil {

    private static final Logger log = LoggerFactory.getLogger(JwtUtil.class);

    private static final String CLAIM_TIPO = "typ";
    private static final String CLAIM_JTI = "jti";
    private static final String TIPO_ACCESS = "access";
    private static final String TIPO_REFRESH = "refresh";

    private final SecretKey key;
    private final long accessExpirationMs;
    private final long refreshExpirationMs;

    public JwtUtil(@Value("${app.security.jwt.secret:}") String secret,
                   @Value("${app.security.jwt.expiration-ms:900000}") long accessExpirationMs,
                   @Value("${app.security.jwt.refresh-expiration-ms:604800000}") long refreshExpirationMs) {
        byte[] keyBytes;
        try {
            if (secret == null || secret.isBlank()) {
                keyBytes = new byte[32];
                new java.security.SecureRandom().nextBytes(keyBytes);
                log.warn("JWT_SECRET nao definida: usando chave aleatoria gerada em tempo de execucao. NAO USE EM PRODUCAO.");
            } else {
                keyBytes = Decoders.BASE64URL.decode(secret);
                if (keyBytes.length < 32) {
                    throw new IllegalArgumentException("JWT_SECRET deve ter pelo menos 32 bytes (256 bits) para HS256");
                }
            }
        } catch (Exception e) {
            log.error("Erro ao inicializar JWT key: {}", e.getMessage(), e);
            throw new IllegalStateException("Falha ao configurar JWT: " + e.getMessage(), e);
        }
        this.key = Keys.hmacShaKeyFor(keyBytes);
        this.accessExpirationMs = accessExpirationMs;
        this.refreshExpirationMs = refreshExpirationMs;
    }

    public String generateToken(Funcionario funcionario) {
        return buildToken(funcionario, TIPO_ACCESS, accessExpirationMs, null);
    }

    public String generateRefreshToken(Funcionario funcionario, String jti) {
        return buildToken(funcionario, TIPO_REFRESH, refreshExpirationMs, jti);
    }

    private String buildToken(Funcionario funcionario, String tipo, long expirationMs, String jti) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + expirationMs);
        io.jsonwebtoken.JwtBuilder builder = Jwts.builder()
            .subject(funcionario.getEmail())
            .claim("id", funcionario.getId())
            .claim("nome", funcionario.getNome())
            .claim("cargo", funcionario.getCargo().name())
            .claim(CLAIM_TIPO, tipo)
            .issuedAt(now)
            .expiration(expiry)
            .signWith(key, io.jsonwebtoken.SignatureAlgorithm.HS256);
        if (jti != null) {
            builder.claim(CLAIM_JTI, jti);
        }
        return builder.compact();
    }

    public String extractEmail(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    public String extractJti(String token) {
        return extractClaim(token, claims -> claims.get(CLAIM_JTI, String.class));
    }

    public String extractTipo(String token) {
        return extractClaim(token, claims -> claims.get(CLAIM_TIPO, String.class));
    }

    public boolean validateToken(String token) {
        return parse(token) != null;
    }

    public boolean validateToken(String token, String tipoEsperado) {
        Claims claims = parse(token);
        if (claims == null) {
            return false;
        }
        return tipoEsperado.equals(claims.get(CLAIM_TIPO, String.class));
    }

    private Claims parse(String token) {
        try {
            return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
        } catch (Exception e) {
            return null;
        }
    }

    private <T> T extractClaim(String token, java.util.function.Function<Claims, T> resolver) {
        Claims claims = parse(token);
        if (claims == null) {
            return null;
        }
        return resolver.apply(claims);
    }
}