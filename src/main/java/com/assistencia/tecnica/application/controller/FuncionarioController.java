package com.assistencia.tecnica.application.controller;

import com.assistencia.tecnica.application.dto.request.FuncionarioCriarRequest;
import com.assistencia.tecnica.application.dto.response.FuncionarioDTO;
import com.assistencia.tecnica.domain.model.Funcionario;
import com.assistencia.tecnica.domain.repository.FuncionarioRepository;
import com.assistencia.tecnica.application.mapper.FuncionarioMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/funcionarios")
@Tag(name = "Funcionários", description = "CRUD de funcionários")
@SecurityRequirement(name = "bearerAuth")
public class FuncionarioController {

    private final FuncionarioRepository repository;
    private final PasswordEncoder passwordEncoder;

    public FuncionarioController(FuncionarioRepository repository, PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ROLE_GERENTE', 'ROLE_TECNICO', 'ROLE_ATENDENTE')")
    @Operation(summary = "Listar funcionários")
    public List<FuncionarioDTO> listar() {
        return repository.findAll().stream()
            .map(FuncionarioMapper::toDto)
            .toList();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ROLE_GERENTE', 'ROLE_TECNICO', 'ROLE_ATENDENTE')")
    @Operation(summary = "Buscar funcionário por ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Funcionário encontrado"),
        @ApiResponse(responseCode = "404", description = "Funcionário não encontrado")
    })
    public FuncionarioDTO buscarPorId(@PathVariable Long id) {
        Funcionario f = repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Funcionário não encontrado"));
        return FuncionarioMapper.toDto(f);
    }

    @PostMapping
    @PreAuthorize("hasRole('ROLE_GERENTE')")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Criar funcionário", description = "Apenas gerentes")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Funcionário criado"),
        @ApiResponse(responseCode = "403", description = "Acesso negado")
    })
    public FuncionarioDTO criar(@Valid @RequestBody FuncionarioCriarRequest request) {
        Funcionario f = new Funcionario();
        f.setNome(request.nome());
        f.setCargo(request.cargo());
        f.setTelefone(request.telefone());
        f.setEmail(request.email());
        f.setSalario(request.salario());
        f.setSenhaHash(passwordEncoder.encode(request.senha()));
        f.setAtivo(true);
        return FuncionarioMapper.toDto(repository.save(f));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_GERENTE')")
    @Operation(summary = "Excluir funcionário (soft delete)", description = "Apenas gerentes")
    public void excluir(@PathVariable Long id) {
        Funcionario f = repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Funcionário não encontrado"));
        f.setAtivo(false);
        f.setDeletadoEm(Instant.now());
        repository.save(f);
    }
}