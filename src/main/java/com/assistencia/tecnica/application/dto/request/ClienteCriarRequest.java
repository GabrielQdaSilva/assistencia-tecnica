package com.assistencia.tecnica.application.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ClienteCriarRequest(
    @NotBlank(message = "Nome é obrigatório")
    String nome,

    @Email(message = "E-mail inválido")
    String email,

    String telefone,

    String cpfCnpj,

    String tipo,

    String endereco,

    String cep,

    String cidade,

    @Size(max = 2, message = "Estado deve ter 2 letras")
    String estado,

    String observacoes
) {}