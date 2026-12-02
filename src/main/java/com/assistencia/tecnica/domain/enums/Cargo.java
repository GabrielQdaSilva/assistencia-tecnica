package com.assistencia.tecnica.domain.enums;

/**
 * Perfil (cargo) do funcionario no sistema.
 * Valores sem acento para uso direto nas autoridades do Spring Security:
 * ROLE_TECNICO, ROLE_GERENTE, ROLE_ATENDENTE.
 */
public enum Cargo {
    TECNICO,
    GERENTE,
    ATENDENTE
}
