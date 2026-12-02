package com.assistencia.tecnica.application.seed;

import com.assistencia.tecnica.domain.enums.Cargo;
import com.assistencia.tecnica.domain.enums.StatusOrdemServico;
import com.assistencia.tecnica.domain.model.Cliente;
import com.assistencia.tecnica.domain.model.Equipamento;
import com.assistencia.tecnica.domain.model.Estoque;
import com.assistencia.tecnica.domain.model.Funcionario;
import com.assistencia.tecnica.domain.model.OrdemServico;
import com.assistencia.tecnica.domain.repository.ClienteRepository;
import com.assistencia.tecnica.domain.repository.EquipamentoRepository;
import com.assistencia.tecnica.domain.repository.EstoqueRepository;
import com.assistencia.tecnica.domain.repository.FuncionarioRepository;
import com.assistencia.tecnica.domain.repository.OrdemServicoRepository;
import java.math.BigDecimal;
import java.time.Instant;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Seed de desenvolvimento. Apenas no perfil {@code dev}: insere dados de
 * teste quando as tabelas estao vazias. Nao executar em producao.
 * Usuarios de teste: joao@email.com, maria@email.com, admin@email.com (senha 1234).
 */
@Configuration
@Profile("dev")
public class DataLoader {

    @Bean
    ApplicationRunner seed(FuncionarioRepository funcionarios,
                           ClienteRepository clientes,
                           EquipamentoRepository equipamentos,
                           OrdemServicoRepository ordens,
                           EstoqueRepository estoque,
                           PasswordEncoder encoder) {
        return args -> {
            if (funcionarios.count() > 0L) {
                return; // ja existe dados
            }

            Funcionario joao = new Funcionario("Joao Silva", Cargo.TECNICO, "joao@email.com", encoder.encode("1234"));
            joao.setTelefone("11999999999");
            joao.setSalario(3200.0);
            Funcionario maria = new Funcionario("Maria Souza", Cargo.ATENDENTE, "maria@email.com", encoder.encode("1234"));
            maria.setTelefone("11988888888");
            maria.setSalario(2800.0);
            Funcionario admin = new Funcionario("Administrador", Cargo.GERENTE, "admin@email.com", encoder.encode("1234"));
            admin.setTelefone("11900000000");
            admin.setSalario(8000.0);
            funcionarios.save(joao);
            funcionarios.save(maria);
            funcionarios.save(admin);

            Cliente carlos = new Cliente("Carlos Eduardo", "carlos@email.com", "11911111111");
            carlos.setCpfCnpj("12345678901");
            carlos.setTipo(Cliente.TipoPessoa.PF);
            carlos.setEndereco("Rua das Flores, 123");
            carlos.setCep("01234567");
            carlos.setCidade("Sao Paulo");
            carlos.setEstado("SP");
            carlos.setObservacoes("Cliente padrao");
            carlos.setConsentimentoNotificacao(true);
            Cliente ana = new Cliente("Ana Beatriz", "ana.beatriz@email.com", "11910101010");
            ana.setCpfCnpj("12345678902");
            ana.setTipo(Cliente.TipoPessoa.PF);
            ana.setEndereco("Av. Paulista, 1000");
            ana.setCep("01310100");
            ana.setCidade("Sao Paulo");
            ana.setEstado("SP");
            ana.setConsentimentoNotificacao(true);
            clientes.save(carlos);
            clientes.save(ana);

            Equipamento e1 = new Equipamento(carlos, "Notebook", "Dell", "Inspiron 15");
            e1.setNumeroSerie("SN123456");
            e1.setDefeito("Nao liga");
            e1.setObservacoes("Cliente relatou queda");
            Equipamento e2 = new Equipamento(ana, "Smartphone", "Samsung", "Galaxy S21");
            e2.setNumeroSerie("SN789012");
            e2.setDefeito("Tela trincada");
            equipamentos.save(e1);
            equipamentos.save(e2);

            Estoque s1 = new Estoque();
            s1.setNome("Fonte Notebook Dell");
            s1.setDescricao("Fonte 19V 3.42A");
            s1.setQuantidade(5);
            s1.setEstoqueMinimo(3);
            s1.setValorCusto(80.0);
            s1.setValorVenda(150.0);
            s1.setCategoria("Eletronicos");
            s1.setFornecedor("Fornecedor A");
            s1.setLocalizacao("Prateleira A1");
            Estoque s2 = new Estoque();
            s2.setNome("Tela Samsung S21");
            s2.setDescricao("Tela AMOLED 6.2 polegadas");
            s2.setQuantidade(2);
            s2.setEstoqueMinimo(2);
            s2.setValorCusto(120.0);
            s2.setValorVenda(200.0);
            s2.setCategoria("Eletronicos");
            s2.setFornecedor("Fornecedor B");
            s2.setLocalizacao("Prateleira B2");
            estoque.save(s1);
            estoque.save(s2);

            Instant agora = Instant.now();
            OrdemServico os1 = new OrdemServico(joao, carlos, e1,
                    "Notebook Dell Inspiron 15", "Notebook", "Nao liga");
            os1.setDiagnostico("Fonte queimada");
            os1.setSolucao("Troca de fonte");
            os1.setValorPecas(BigDecimal.valueOf(150.00));
            os1.setValorMaoObra(BigDecimal.valueOf(80.00));
            os1.calcularValorTotal();
            os1.setStatus(StatusOrdemServico.NA_FILA);
            os1.setGarantiaInicio(agora);
            os1.setGarantiaFim(agora.plusSeconds(7776000L)); // 90 dias
            os1.setObservacoes("Urgente");
            os1.setVersao(0L);
            OrdemServico os2 = new OrdemServico(joao, ana, e2,
                    "Samsung Galaxy S21", "Smartphone", "Tela trincada");
            os2.setDiagnostico("Vidro quebrado");
            os2.setSolucao("Troca de tela");
            os2.setValorPecas(BigDecimal.valueOf(200.00));
            os2.setValorMaoObra(BigDecimal.valueOf(60.00));
            os2.calcularValorTotal();
            os2.setStatus(StatusOrdemServico.EM_ANALISE);
            os2.setGarantiaInicio(agora);
            os2.setGarantiaFim(agora.plusSeconds(15552000L)); // 180 dias
            os2.setVersao(0L);
            ordens.save(os1);
            ordens.save(os2);
        };
    }
}
