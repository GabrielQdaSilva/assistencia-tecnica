package com.assistencia.tecnica.application.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record FuncionarioAtualizarRequest(
    @NotBlank(message = "Nome é obrigatório")
    @Size(min = 2, message = "Nome deve ter pelo menos 2 caracteres")
    String nome,

    String cargo,

    String telefone,

    @Email(message = "E-mail inválido")
    String email,

    Double salario,

    String senhaAtual,

    String novaSenha,

    Boolean ativo
) {}