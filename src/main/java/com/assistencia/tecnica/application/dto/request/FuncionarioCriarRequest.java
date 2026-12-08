package com.assistencia.tecnica.application.dto.request;

import com.assistencia.tecnica.application.validation.ValidPhoneBr;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record FuncionarioCriarRequest(
    @NotBlank(message = "Nome é obrigatório")
    @Size(min = 2, message = "Nome deve ter pelo menos 2 caracteres")
    String nome,

    @NotBlank(message = "Cargo é obrigatório")
    String cargo,

    @ValidPhoneBr(message = "Telefone brasileiro inválido (ex: 11999999999 ou 1133224455)")
    String telefone,

    @Email(message = "E-mail inválido")
    String email,

    Double salario,

    @NotBlank(message = "Senha é obrigatória")
    @Size(min = 6, message = "Senha deve ter pelo menos 6 caracteres")
    String senha
) {}