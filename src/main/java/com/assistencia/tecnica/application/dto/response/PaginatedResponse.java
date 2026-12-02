package com.assistencia.tecnica.application.dto.response;

import java.util.List;

public record PaginatedResponse<T>(
    List<T> content,
    long total,
    int page,
    int limit,
    int totalPages
) {}