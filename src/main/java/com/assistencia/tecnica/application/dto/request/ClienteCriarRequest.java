package com.assistencia.tecnica.application.dto.request;

import com.assistencia.tecnica.application.validation.ValidCpfCnpj;
import com.assistencia.tecnica.application.validation.ValidPhoneBr;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ClienteCriarRequest(
    @NotBlank(message = "Nome é obrigatório")
    String nome,

    @Email(message = "E-mail inválido")
    String email,

    @ValidPhoneBr(message = "Telefone brasileiro inválido (ex: 11999999999 ou 1133224455)")
    String telefone,

    @ValidCpfCnpj(message = "CPF/CNPJ inválido")
    String cpfCnpj,

    String tipo,

    String endereco,

    String cep,

    String cidade,

    @Size(max = 2, message = "Estado deve ter 2 letras")
    String estado,

    String observacoes
) {}