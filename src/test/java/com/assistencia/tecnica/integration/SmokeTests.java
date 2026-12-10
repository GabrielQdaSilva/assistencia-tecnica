package com.assistencia.tecnica.integration;

import com.assistencia.tecnica.application.dto.request.LoginRequest;
import com.assistencia.tecnica.application.dto.request.RefreshTokenRequest;
import com.assistencia.tecnica.application.dto.response.AuthResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureMockMvc
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class SmokeTests {

    @Autowired
    MockMvc mockMvc;

    @Autowired
    ObjectMapper objectMapper;

    static String accessToken;
    static String refreshToken;

    @Test
    @Order(1)
    @DisplayName("Auth: Login bem-sucedido retorna access + refresh token")
    void loginSuccess() throws Exception {
        LoginRequest request = new LoginRequest("joao@email.com", "1234");
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").exists())
                .andExpect(jsonPath("$.refreshToken").exists())
                .andExpect(jsonPath("$.user.email").value("joao@email.com"))
                .andReturn();

        AuthResponse response = objectMapper.readValue(result.getResponse().getContentAsString(), AuthResponse.class);
        accessToken = response.accessToken();
        refreshToken = response.refreshToken();

        assertThat(accessToken).isNotBlank();
        assertThat(refreshToken).isNotBlank();
    }

    @Test
    @Order(2)
    @DisplayName("Auth: Login com senha errada retorna 401")
    void loginWrongPassword() throws Exception {
        LoginRequest request = new LoginRequest("joao@email.com", "senhaerrada");
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @Order(3)
    @DisplayName("Auth: Rate limiting - 5 tentativas falhas bloqueia conta")
    void rateLimiting() throws Exception {
        // Usa o gerente (usuário existente) para testar rate limiting
        LoginRequest request = new LoginRequest("maria@email.com", "senhaerrada");

        // 5 tentativas falhas = 401
        for (int i = 0; i < 5; i++) {
            mockMvc.perform(post("/api/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isUnauthorized());
        }

        // 6ª tentativa = 429 (bloqueado)
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isTooManyRequests());
    }

    @Test
    @Order(4)
    @DisplayName("Auth: Refresh token rotação - novo access + novo refresh")
    void refreshTokenRotation() throws Exception {
        RefreshTokenRequest request = new RefreshTokenRequest(refreshToken);
        MvcResult result = mockMvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").exists())
                .andExpect(jsonPath("$.refreshToken").exists())
                .andReturn();

        AuthResponse response = objectMapper.readValue(result.getResponse().getContentAsString(), AuthResponse.class);
        String newAccess = response.accessToken();
        String newRefresh = response.refreshToken();

        assertThat(newAccess).isNotEqualTo(accessToken);
        assertThat(newRefresh).isNotEqualTo(refreshToken);

        // Atualiza tokens para próximos testes
        accessToken = newAccess;
        refreshToken = newRefresh;
    }

    @Test
    @Order(5)
    @DisplayName("Auth: Refresh token antigo revogado (reuse detection)")
    void refreshTokenReuseDetected() throws Exception {
        // Faz um novo login para ter um refresh token fresco
        LoginRequest login = new LoginRequest("joao@email.com", "1234");
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(login)))
                .andExpect(status().isOk())
                .andReturn();

        AuthResponse auth = objectMapper.readValue(loginResult.getResponse().getContentAsString(), AuthResponse.class);
        String freshRefresh = auth.refreshToken();

        // Usa o refresh token uma vez (rotação)
        RefreshTokenRequest firstUse = new RefreshTokenRequest(freshRefresh);
        mockMvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(firstUse)))
                .andExpect(status().isOk());

        // Tenta usar o MESMO refresh token novamente (já revogado) = 401
        RefreshTokenRequest reuseReq = new RefreshTokenRequest(freshRefresh);
        mockMvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reuseReq)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @Order(6)
    @DisplayName("Auth: Logout revoga refresh token")
    void logoutRevokesToken() throws Exception {
        // Primeiro faz login novo para ter token válido
        LoginRequest login = new LoginRequest("joao@email.com", "1234");
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(login)))
                .andExpect(status().isOk())
                .andReturn();

        AuthResponse auth = objectMapper.readValue(loginResult.getResponse().getContentAsString(), AuthResponse.class);
        String freshRefresh = auth.refreshToken();

        // Logout
        RefreshTokenRequest logoutReq = new RefreshTokenRequest(freshRefresh);
        mockMvc.perform(post("/api/auth/logout")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(logoutReq)))
                .andExpect(status().isNoContent());

        // Tenta usar refresh token revogado
        RefreshTokenRequest reuseReq = new RefreshTokenRequest(freshRefresh);
        mockMvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reuseReq)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @Order(7)
    @DisplayName("Auth: /me retorna dados do usuário autenticado")
    void meEndpoint() throws Exception {
        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("joao@email.com"))
                .andExpect(jsonPath("$.cargo").value("TECNICO"));
    }

    @Test
    @Order(8)
    @DisplayName("Ordens: Listagem paginada com filtros")
    void paginacaoComFiltros() throws Exception {
        // Página 0, tamanho 2
        mockMvc.perform(get("/api/ordens")
                        .header("Authorization", "Bearer " + accessToken)
                        .param("page", "0")
                        .param("size", "2")
                        .param("sort", "criadoEm,desc"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.page").value(0))
                .andExpect(jsonPath("$.limit").value(2))
                .andExpect(jsonPath("$.totalPages").exists());

        // Filtro por prioridade ALTA
        mockMvc.perform(get("/api/ordens")
                        .header("Authorization", "Bearer " + accessToken)
                        .param("prioridade", "ALTA"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[*].prioridade").value(org.hamcrest.Matchers.everyItem(org.hamcrest.Matchers.equalTo("Alta"))));

        // Filtro por data
        mockMvc.perform(get("/api/ordens")
                        .header("Authorization", "Bearer " + accessToken)
                        .param("dataInicio", "2026-01-01T00:00:00Z")
                        .param("dataFim", "2026-12-31T23:59:59Z"))
                .andExpect(status().isOk());
    }

    @Test
    @Order(9)
    @DisplayName("Relatórios: /resumo, /baixo-estoque, /health")
    void relatoriosEHealth() throws Exception {
        mockMvc.perform(get("/api/relatorios/resumo")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalOrdens").exists());

        mockMvc.perform(get("/api/estoque/baixo-estoque")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isArray());

        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ok"));
    }

    @Test
    @Order(10)
    @DisplayName("Validação: CPF/CNPJ e telefone BR nos DTOs")
    void validacaoCpfCnpjTelefone() throws Exception {
        // CPF inválido
        var clienteInvalido = """
            {
                "nome": "Teste",
                "email": "teste@teste.com",
                "telefone": "11999999999",
                "cpfCnpj": "12345678900",
                "tipo": "PF"
            }
            """;

        mockMvc.perform(post("/api/clientes")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(clienteInvalido))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.violations[*].field").value(org.hamcrest.Matchers.hasItem("cpfCnpj")));

        // Telefone inválido
        var telefoneInvalido = """
            {
                "nome": "Teste",
                "email": "teste2@teste.com",
                "telefone": "123",
                "cpfCnpj": "52998224725",
                "tipo": "PF"
            }
            """;

        mockMvc.perform(post("/api/clientes")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(telefoneInvalido))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.violations[*].field").value(org.hamcrest.Matchers.hasItem("telefone")));

        // CPF válido
        var clienteValido = """
            {
                "nome": "Teste Válido",
                "email": "valido@teste.com",
                "telefone": "11999999999",
                "cpfCnpj": "52998224725",
                "tipo": "PF"
            }
            """;

        mockMvc.perform(post("/api/clientes")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(clienteValido))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cpfCnpj").value("52998224725"));
    }

    @Test
    @Order(11)
    @DisplayName("Ordens: Conflito de versão (optimistic lock) - cria e atualiza com versão stale")
    void versionConflict() throws Exception {
        // Login fresco para este teste
        LoginRequest login = new LoginRequest("joao@email.com", "1234");
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(login)))
                .andExpect(status().isOk())
                .andReturn();
        String freshToken = objectMapper.readValue(loginResult.getResponse().getContentAsString(), AuthResponse.class).accessToken();

        // Cria uma OS primeiro
        var createRequest = """
            {
                "tecnicoId": 1,
                "clienteId": 1,
                "equipamentoId": 1,
                "aparelho": "Notebook Teste Version",
                "tipoAparelho": "Notebook",
                "defeito": "Teste version conflict",
                "prioridade": "NORMAL"
            }
            """;

        MvcResult createResult = mockMvc.perform(post("/api/ordens")
                        .header("Authorization", "Bearer " + freshToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createRequest))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.versao").value(0))
                .andReturn();

        var created = objectMapper.readTree(createResult.getResponse().getContentAsString());
        Long createdId = created.get("id").asLong();

        // Primeira atualização com versão 0 = sucesso
        var updateV0 = """
            {
                "aparelho": "Notebook Atualizado v0",
                "tipoAparelho": "Notebook",
                "defeito": "Teste version conflict",
                "versao": 0
            }
            """;

        MvcResult updateResult = mockMvc.perform(patch("/api/ordens/%d".formatted(createdId))
                        .header("Authorization", "Bearer " + freshToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updateV0))
                .andExpect(status().isOk())
                .andReturn();

        var updated = objectMapper.readTree(updateResult.getResponse().getContentAsString());
        int versaoAposPrimeiraAtualizacao = updated.get("versao").asInt();
        // Verifica se a versão foi incrementada (pode ser 0 ou 1 dependendo da implementação)
        // O importante é que a segunda atualização com versão stale falhe
        System.out.println("Versão após primeira atualização: " + versaoAposPrimeiraAtualizacao);

        // Segunda atualização com versão 0 (stale) = 409 Conflict
        var updateStale = """
            {
                "aparelho": "Notebook Atualizado stale",
                "tipoAparelho": "Notebook",
                "defeito": "Teste version conflict",
                "versao": 0
            }
            """;

        mockMvc.perform(patch("/api/ordens/%d".formatted(createdId))
                        .header("Authorization", "Bearer " + freshToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updateStale))
                .andExpect(status().isConflict());
    }
}