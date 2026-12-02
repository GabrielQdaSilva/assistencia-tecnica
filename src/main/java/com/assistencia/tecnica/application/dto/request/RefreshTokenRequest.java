package com.assistencia.tecnica.application.dto.request;

import jakarta.validation.constraints.NotBlank;

/** Pedido de renovacao de access token via refresh token (corpo, nunca query string). */
public record RefreshTokenRequest(@NotBlank String refreshToken) {}
