package com.assistencia.tecnica.application.controller;

import com.assistencia.tecnica.application.dto.request.FuncionarioAtualizarRequest;
import com.assistencia.tecnica.application.dto.request.FuncionarioCriarRequest;
import com.assistencia.tecnica.application.dto.response.FuncionarioDTO;
import com.assistencia.tecnica.application.dto.response.PaginatedResponse;
import com.assistencia.tecnica.application.exception.ResourceNotFoundException;
import com.assistencia.tecnica.domain.enums.Cargo;
import com.assistencia.tecnica.domain.model.Funcionario;
import com.assistencia.tecnica.domain.repository.FuncionarioRepository;
import com.assistencia.tecnica.application.mapper.FuncionarioMapper;
import com.assistencia.tecnica.domain.service.TokenService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;

@RestController
@RequestMapping("/api/funcionarios")
@Tag(name = "Funcionários", description = "CRUD de funcionários")
@SecurityRequirement(name = "bearerAuth")
public class FuncionarioController {

    private final FuncionarioRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final TokenService tokenService;

    public FuncionarioController(FuncionarioRepository repository,
                                   PasswordEncoder passwordEncoder,
                                   TokenService tokenService) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.tokenService = tokenService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Listar funcionários")
    public ResponseEntity<PaginatedResponse<FuncionarioDTO>> listar(Pageable pageable) {
        var page = repository.findAll(pageable).map(FuncionarioMapper::toDto);
        return ResponseEntity.ok(new PaginatedResponse<>(
            page.getContent(),
            page.getTotalElements(),
            page.getNumber(),
            page.getSize(),
            page.getTotalPages()
        ));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('GERENTE', 'TECNICO', 'ATENDENTE')")
    @Operation(summary = "Buscar funcionário por ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Funcionário encontrado"),
        @ApiResponse(responseCode = "404", description = "Funcionário não encontrado")
    })
    public FuncionarioDTO buscarPorId(@PathVariable Long id) {
        Funcionario f = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Funcionário", id));
        return FuncionarioMapper.toDto(f);
    }

    @PostMapping
    @PreAuthorize("hasRole('GERENTE')")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Criar funcionário", description = "Apenas gerentes")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Funcionário criado"),
        @ApiResponse(responseCode = "403", description = "Acesso negado")
    })
    public FuncionarioDTO criar(@Valid @RequestBody FuncionarioCriarRequest request) {
        Funcionario f = new Funcionario();
        f.setNome(request.nome());
        f.setCargo(Cargo.valueOf(request.cargo().trim().toUpperCase()));
        f.setTelefone(request.telefone());
        f.setEmail(request.email());
        f.setSalario(request.salario());
        f.setSenhaHash(passwordEncoder.encode(request.senha()));
        f.setAtivo(true);
        f.setTentativasLogin(0);
        f.setBloqueadoAte(null);
        return FuncionarioMapper.toDto(repository.save(f));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('GERENTE')")
    @Operation(summary = "Atualizar funcionário", description = "Apenas gerentes. Revoga refresh tokens se alterar senha ou rebaixar cargo para segurança.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Funcionário atualizado"),
        @ApiResponse(responseCode = "403", description = "Acesso negado"),
        @ApiResponse(responseCode = "404", description = "Funcionário não encontrado")
    })
    public FuncionarioDTO atualizar(@PathVariable Long id,
                                     @Valid @RequestBody FuncionarioAtualizarRequest request) {
        Funcionario f = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Funcionário", id));

        boolean precisaInvalidarTokens = false;

        // Atualiza campos básicos
        f.setNome(request.nome());
        f.setTelefone(request.telefone());
        f.setEmail(request.email());
        f.setSalario(request.salario());

        // Verifica mudança de cargo (se rebaixar, invalida tokens)
        Cargo novoCargo = Cargo.valueOf(request.cargo().trim().toUpperCase());
        Cargo antigoCargo = f.getCargo();
        if (antigoCargo == Cargo.GERENTE && novoCargo != Cargo.GERENTE) {
            precisaInvalidarTokens = true;
        }
        f.setCargo(novoCargo);

        // Atualiza senha se fornecida
        if (request.novaSenha() != null && !request.novaSenha().isBlank()) {
            f.setSenhaHash(passwordEncoder.encode(request.novaSenha()));
            precisaInvalidarTokens = true;
        }

        if (request.ativo() != null) {
            f.setAtivo(request.ativo());
        }

        repository.save(f);

        // Revoga refresh tokens para forçar novo login
        if (precisaInvalidarTokens) {
            tokenService.revogarTodosDoFuncionario(id);
        }

        return FuncionarioMapper.toDto(f);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('GERENTE')")
    @Operation(summary = "Excluir funcionário (soft delete)", description = "Apenas gerentes")
    public void excluir(@PathVariable Long id) {
        Funcionario f = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Funcionário", id));
        f.setAtivo(false);
        f.setDeletadoEm(Instant.now());
        repository.save(f);
    }
}
