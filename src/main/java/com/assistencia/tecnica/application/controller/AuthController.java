package com.assistencia.tecnica.application.controller;

import com.assistencia.tecnica.application.dto.request.LoginRequest;
import com.assistencia.tecnica.application.dto.request.RefreshTokenRequest;
import com.assistencia.tecnica.application.dto.response.AuthResponse;
import com.assistencia.tecnica.application.dto.response.FuncionarioDTO;
import com.assistencia.tecnica.application.mapper.FuncionarioMapper;
import com.assistencia.tecnica.domain.model.Funcionario;
import com.assistencia.tecnica.domain.repository.FuncionarioRepository;
import com.assistencia.tecnica.domain.service.TokenService;
import com.assistencia.tecnica.infrastructure.security.JwtUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.Collections;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Autenticação", description = "Login, refresh token e perfil do usuário")
public class AuthController {

    private static final int MAX_TENTATIVAS = 5;
    private static final long BLOQUEIO_MS = 5 * 60 * 1000; // 5 minutos

    private static final class Tentativa {
        int contador;
        long primeiroFalha;

        Tentativa(int contador, long primeiroFalha) {
            this.contador = contador;
            this.primeiroFalha = primeiroFalha;
        }
    }

    private final ConcurrentHashMap<String, Tentativa> tentativas = new ConcurrentHashMap<>();
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final FuncionarioRepository funcionarioRepository;
    private final FuncionarioMapper funcionarioMapper;
    private final TokenService tokenService;
    private final long refreshExpirationMs;

    public AuthController(AuthenticationManager authenticationManager,
                          JwtUtil jwtUtil,
                          FuncionarioRepository funcionarioRepository,
                          FuncionarioMapper funcionarioMapper,
                          TokenService tokenService,
                          @Value("${app.security.jwt.refresh-expiration-ms:604800000}") long refreshExpirationMs) {
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
        this.funcionarioRepository = funcionarioRepository;
        this.funcionarioMapper = funcionarioMapper;
        this.tokenService = tokenService;
        this.refreshExpirationMs = refreshExpirationMs;
    }

    @PostMapping("/login")
    @Operation(summary = "Login", description = "Autentica funcionário e retorna accessToken + refreshToken")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Autenticado",
            content = @Content(schema = @Schema(implementation = AuthResponse.class))),
        @ApiResponse(responseCode = "401", description = "Credenciais inválidas"),
        @ApiResponse(responseCode = "429", description = "Muitas tentativas; conta bloqueada temporariamente")
    })
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request,
                                              HttpServletRequest httpRequest) {
        String chave = ((httpRequest.getRemoteAddr() != null ? httpRequest.getRemoteAddr() : "desconhecido")
                + ":" + request.email()).toLowerCase();
        Tentativa tentativa = tentativas.get(chave);
        if (tentativa != null && tentativa.contador >= MAX_TENTATIVAS
                && System.currentTimeMillis() - tentativa.primeiroFalha < BLOQUEIO_MS) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).build();
        }

        try {
            authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.senha())
            );
        } catch (AuthenticationException ex) {
            tentativas.merge(chave, new Tentativa(1, System.currentTimeMillis()),
                (antigo, novo) -> new Tentativa(antigo.contador + 1, antigo.primeiroFalha));
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        tentativas.remove(chave);

        Funcionario funcionario = funcionarioRepository.findByEmailAndAtivoTrue(request.email())
            .orElseThrow(() -> new org.springframework.security.authentication.BadCredentialsException("Credenciais inválidas"));

        SecurityContextHolder.getContext().setAuthentication(
            new UsernamePasswordAuthenticationToken(funcionario.getEmail(), null, Collections.emptyList())
        );

        Instant expiracaoRefresh = Instant.now().plusMillis(refreshExpirationMs);
        String jti = tokenService.emitir(funcionario, expiracaoRefresh);
        String accessToken = jwtUtil.generateToken(funcionario);
        String refreshToken = jwtUtil.generateRefreshToken(funcionario, jti);

        return ResponseEntity.ok(new AuthResponse(
            accessToken,
            refreshToken,
            funcionarioMapper.toDto(funcionario)
        ));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Renovar access token", description = "Aceita apenas refresh token válido e não revogado (enviado no corpo, nunca em query string)")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Tokens renovados",
            content = @Content(schema = @Schema(implementation = AuthResponse.class))),
        @ApiResponse(responseCode = "401", description = "Refresh token inválido, expirado ou revogado")
    })
    public ResponseEntity<AuthResponse> refresh(@Valid @RequestBody RefreshTokenRequest request) {
        String refreshToken = request.refreshToken();
        if (refreshToken == null || !jwtUtil.validateToken(refreshToken, "refresh")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        String jti = jwtUtil.extractJti(refreshToken);
        if (jti == null || !tokenService.valido(jti)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        String email = jwtUtil.extractEmail(refreshToken);
        Funcionario funcionario = funcionarioRepository.findByEmailAndAtivoTrue(email)
            .orElseThrow(() -> new org.springframework.security.authentication.BadCredentialsException("Credenciais inválidas"));

        tokenService.revogar(jti);
        Instant expiracaoRefresh = Instant.now().plusMillis(refreshExpirationMs);
        String novoJti = tokenService.emitir(funcionario, expiracaoRefresh);
        String novoAccessToken = jwtUtil.generateToken(funcionario);
        String novoRefreshToken = jwtUtil.generateRefreshToken(funcionario, novoJti);

        return ResponseEntity.ok(new AuthResponse(novoAccessToken, novoRefreshToken,
            funcionarioMapper.toDto(funcionario)));
    }

    @PostMapping("/logout")
    @Operation(summary = "Logout", description = "Revoga o refresh token informado e encerra a sessão no servidor")
    @ApiResponses({
        @ApiResponse(responseCode = "204", description = "Deslogado com sucesso")
    })
    public ResponseEntity<Void> logout(@RequestBody(required = false) RefreshTokenRequest request) {
        if (request != null && request.refreshToken() != null) {
            String jti = jwtUtil.extractJti(request.refreshToken());
            if (jti != null) {
                tokenService.revogar(jti);
            }
        }
        SecurityContextHolder.clearContext();
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    @Operation(summary = "Perfil do usuário logado")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Dados do funcionário",
            content = @Content(schema = @Schema(implementation = FuncionarioDTO.class))),
        @ApiResponse(responseCode = "401", description = "Não autenticado")
    })
    public ResponseEntity<FuncionarioDTO> me(Authentication authentication) {
        String email = authentication.getName();
        Funcionario funcionario = funcionarioRepository.findByEmailAndAtivoTrue(email)
            .orElseThrow(() -> new org.springframework.security.authentication.BadCredentialsException("Credenciais inválidas"));
        return ResponseEntity.ok(funcionarioMapper.toDto(funcionario));
    }
}