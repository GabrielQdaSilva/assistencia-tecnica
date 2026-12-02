package com.assistencia.tecnica.application.controller;

import com.assistencia.tecnica.application.dto.request.LoginRequest;
import com.assistencia.tecnica.application.dto.response.AuthResponse;
import com.assistencia.tecnica.application.dto.response.FuncionarioDTO;
import com.assistencia.tecnica.domain.model.Funcionario;
import com.assistencia.tecnica.domain.repository.FuncionarioRepository;
import com.assistencia.tecnica.infrastructure.security.JwtUtil;
import com.assistencia.tecnica.application.mapper.FuncionarioMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Autenticação", description = "Login, refresh token e perfil do usuário")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final FuncionarioRepository funcionarioRepository;
    private final FuncionarioMapper funcionarioMapper;
    private final PasswordEncoder passwordEncoder;

    public AuthController(AuthenticationManager authenticationManager,
                          JwtUtil jwtUtil,
                          FuncionarioRepository funcionarioRepository,
                          FuncionarioMapper funcionarioMapper,
                          PasswordEncoder passwordEncoder) {
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
        this.funcionarioRepository = funcionionarioRepository;
        this.funcionarioMapper = funcionarioMapper;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/login")
    @Operation(summary = "Login", description = "Autentica funcionário e retorna accessToken + refreshToken")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Autenticado",
            content = @Content(schema = @Schema(implementation = AuthResponse.class))),
        @ApiResponse(responseCode = "401", description = "Credenciais inválidas")
    })
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        Authentication auth = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.email(), request.senha())
        );
        SecurityContextHolder.getContext().setAuthentication(auth);

        Funcionario funcionario = funcionarioRepository.findByEmailAndAtivoTrue(request.email())
            .orElseThrow(() -> new RuntimeException("Funcionário não encontrado"));

        String accessToken = jwtUtil.generateToken(funcionario);
        String refreshToken = jwtUtil.generateRefreshToken(funcionario);

        return ResponseEntity.ok(new AuthResponse(
            accessToken,
            refreshToken,
            funcionarioMapper.toDto(funcionario)
        ));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Renovar access token")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Tokens renovados",
            content = @Content(schema = @Schema(implementation = AuthResponse.class))),
        @ApiResponse(responseCode = "401", description = "Refresh token inválido")
    })
    public ResponseEntity<AuthResponse> refresh(@RequestParam String refreshToken) {
        if (!jwtUtil.validateToken(refreshToken)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        String email = jwtUtil.extractEmail(refreshToken);
        Funcionario funcionario = funcionarioRepository.findByEmailAndAtivoTrue(email)
            .orElseThrow(() -> new RuntimeException("Funcionário não encontrado"));

        String newAccessToken = jwtUtil.generateToken(funcionario);
        String newRefreshToken = jwtUtil.generateRefreshToken(funcionario);

        return ResponseEntity.ok(new AuthResponse(newAccessToken, newRefreshToken, funcionarioMapper.toDto(funcionario)));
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
            .orElseThrow(() -> new RuntimeException("Funcionário não encontrado"));
        return ResponseEntity.ok(funcionarioMapper.toDto(funcionario));
    }
}