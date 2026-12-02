package com.assistencia.tecnica.application.dto.response;

public record AuthResponse(
    String accessToken,
    String refreshToken,
    FuncionarioDTO user
) {}