package com.assistencia.tecnica.application.seed;

import com.assistencia.tecnica.domain.enums.Cargo;
import com.assistencia.tecnica.domain.enums.Prioridade;
import com.assistencia.tecnica.domain.enums.StatusOrdemServico;
import com.assistencia.tecnica.domain.model.Chamado;
import com.assistencia.tecnica.domain.model.Cliente;
import com.assistencia.tecnica.domain.model.Equipamento;
import com.assistencia.tecnica.domain.model.Estoque;
import com.assistencia.tecnica.domain.model.Funcionario;
import com.assistencia.tecnica.domain.model.Mensagem;
import com.assistencia.tecnica.domain.model.OrdemServico;
import com.assistencia.tecnica.domain.repository.ChamadoRepository;
import com.assistencia.tecnica.domain.repository.ClienteRepository;
import com.assistencia.tecnica.domain.repository.EquipamentoRepository;
import com.assistencia.tecnica.domain.repository.EstoqueRepository;
import com.assistencia.tecnica.domain.repository.FuncionarioRepository;
import com.assistencia.tecnica.domain.repository.MensagemRepository;
import com.assistencia.tecnica.domain.repository.OrdemServicoRepository;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Seed de desenvolvimento. Roda em qualquer perfil exceto {@code prod}: insere
 * dados de teste quando as tabelas estao vazias.
 * Usuarios de teste (senha 1234): joao@email.com (tecnico), maria@email.com
 * (gerente), admin@email.com (gerente).
 * Idempotente: usa email/CPF/numero_serie como chaves naturais para evitar duplicatas.
 */
@Configuration
@Profile("!prod")
public class DataLoader {

    @Bean
    ApplicationRunner seed(FuncionarioRepository funcionarios,
                           ClienteRepository clientes,
                           EquipamentoRepository equipamentos,
                           OrdemServicoRepository ordens,
                           EstoqueRepository estoque,
                           ChamadoRepository chamados,
                           MensagemRepository mensagens,
                           PasswordEncoder encoder) {
        return args -> {
            // Seed idempotente: verifica se já existem dados antes de inserir
            if (funcionarios.count() > 0L) {
                return; // ja existe dados
            }

            Instant agora = Instant.now();

            // ===== Funcionarios (senha 1234) =====
            Funcionario joao = new Funcionario("Joao Silva", Cargo.TECNICO, "joao@email.com", encoder.encode("1234"));
            joao.setTelefone("11999999999");
            joao.setSalario(3200.0);
            joao.setTentativasLogin(0);
            joao.setBloqueadoAte(null);
            Funcionario maria = new Funcionario("Maria Souza", Cargo.GERENTE, "maria@email.com", encoder.encode("1234"));
            maria.setTelefone("11988888888");
            maria.setSalario(6500.0);
            maria.setTentativasLogin(0);
            maria.setBloqueadoAte(null);
            Funcionario admin = new Funcionario("Administrador", Cargo.GERENTE, "admin@email.com", encoder.encode("1234"));
            admin.setTelefone("11900000000");
            admin.setSalario(8000.0);
            admin.setTentativasLogin(0);
            admin.setBloqueadoAte(null);
            funcionarios.save(joao);
            funcionarios.save(maria);
            funcionarios.save(admin);

            // ===== Clientes =====
            Cliente carlos = new Cliente("Carlos Eduardo", "carlos@email.com", "11911111111");
            carlos.setCpfCnpj("12345678901");
            carlos.setTipo(Cliente.TipoPessoa.PF);
            carlos.setEndereco("Rua das Flores, 123");
            carlos.setCep("01234567");
            carlos.setCidade("Sao Paulo");
            carlos.setEstado("SP");
            carlos.setConsentimentoNotificacao(true);
            Cliente ana = new Cliente("Ana Beatriz", "ana.beatriz@email.com", "11910101010");
            ana.setCpfCnpj("12345678902");
            ana.setTipo(Cliente.TipoPessoa.PF);
            ana.setEndereco("Av. Paulista, 1000");
            ana.setCep("01310100");
            ana.setCidade("Sao Paulo");
            ana.setEstado("SP");
            ana.setConsentimentoNotificacao(true);
            Cliente loja = new Cliente("Loja Tech ME", "contato@lojatech.com.br", "1133224455");
            loja.setCpfCnpj("12345678000199");
            loja.setTipo(Cliente.TipoPessoa.PJ);
            loja.setCidade("Campinas");
            loja.setEstado("SP");
            loja.setConsentimentoNotificacao(true);
            clientes.save(carlos);
            clientes.save(ana);
            clientes.save(loja);

            // ===== Equipamentos =====
            Equipamento e1 = new Equipamento(carlos, "Notebook", "Dell", "Inspiron 15");
            e1.setNumeroSerie("SN123456");
            e1.setDefeito("Nao liga");
            Equipamento e2 = new Equipamento(ana, "Smartphone", "Samsung", "Galaxy S21");
            e2.setNumeroSerie("SN789012");
            e2.setDefeito("Tela trincada");
            Equipamento e3 = new Equipamento(loja, "Impressora", "Epson", "L3150");
            e3.setNumeroSerie("SN445566");
            e3.setDefeito("Travando no meio da impressao");
            Equipamento e4 = new Equipamento(carlos, "Desktop", "Lenovo", "ThinkCentre M720");
            e4.setNumeroSerie("SN778899");
            e4.setDefeito("Lento e superaquecendo");
            equipamentos.save(e1);
            equipamentos.save(e2);
            equipamentos.save(e3);
            equipamentos.save(e4);

            // ===== Estoque (2 itens abaixo do minimo p/ disparar alerta) =====
            estoque.save(estoque("Fonte Notebook Dell", "Fonte 19V 3.42A", 5, 3, 80.0, 150.0, "Eletronicos", "Fornecedor A", "Prateleira A1"));
            estoque.save(estoque("Tela Samsung S21", "AMOLED 6.2 polegadas", 2, 3, 120.0, 200.0, "Eletronicos", "Fornecedor B", "Prateleira B2"));
            estoque.save(estoque("Pasta termica", "Silicone 4g", 12, 4, 12.0, 30.0, "Insumos", "Fornecedor C", "Gaveta C1"));
            estoque.save(estoque("SSD 480GB", "SATA III", 1, 3, 180.0, 320.0, "Eletronicos", "Fornecedor D", "Prateleira A3"));
            estoque.save(estoque("Cabecote Epson", "Jato de tinta", 6, 2, 95.0, 180.0, "Eletronicos", "Fornecedor E", "Prateleira B1"));
            estoque.save(estoque("Memoria 8GB DDR4", "2666MHz SODIMM", 9, 2, 110.0, 210.0, "Eletronicos", "Fornecedor D", "Prateleira A2"));

            // ===== Ordens (datas distribuidas p/ graficos de faturamento) =====
            OrdemServico os1 = ordem(joao, carlos, e1, "Notebook Dell Inspiron 15", "Notebook", "Nao liga",
                    "Fonte queimada", "Troca de fonte", 150.0, 80.0, StatusOrdemServico.PRONTO,
                    Prioridade.ALTA, diasAtras(agora, 4));
            OrdemServico os2 = ordem(joao, ana, e2, "Samsung Galaxy S21", "Smartphone", "Tela trincada",
                    "Vidro quebrado", "Troca de tela", 200.0, 60.0, StatusOrdemServico.EM_ANALISE,
                    Prioridade.URGENTE, diasAtras(agora, 1));
            OrdemServico os3 = ordem(joao, loja, e3, "Epson L3150", "Impressora", "Travando no meio da impressao",
                    "Cabecote entupido", "Limpeza e troca do cabecote", 95.0, 70.0, StatusOrdemServico.ORCAMENTO_APROVADO,
                    Prioridade.NORMAL, diasAtras(agora, 2));
            OrdemServico os4 = ordem(maria, carlos, e4, "Lenovo ThinkCentre M720", "Desktop", "Lento e superaquecendo",
                    "Pasta termica ressecada", "Limpeza e troca de pasta termica", 30.0, 90.0, StatusOrdemServico.NA_FILA,
                    Prioridade.BAIXA, diasAtras(agora, 0));
            OrdemServico os5 = ordem(joao, loja, e3, "Epson L3150 (manutencao)", "Impressora", "Rolos gastos",
                    "Rolos de arraste gastos", "Troca do kit de rolos", 60.0, 50.0, StatusOrdemServico.EM_REPARO,
                    Prioridade.NORMAL, diasAtras(agora, 8));
            OrdemServico os6 = ordem(joao, carlos, e1, "Notebook Dell Inspiron 15", "Notebook", "Tecla espaco com defeito",
                    "Teclado com trilha rompida", "Troca do teclado", 90.0, 70.0, StatusOrdemServico.ENTREGUE,
                    Prioridade.NORMAL, diasAtras(agora, 20));
            OrdemServico os7 = ordem(maria, ana, e2, "Samsung Galaxy S21", "Smartphone", "Bateria inflada",
                    "Bateria em fim de vida", "Troca de bateria", 80.0, 60.0, StatusOrdemServico.ENTREGUE,
                    Prioridade.NORMAL, diasAtras(agora, 38));
            OrdemServico os8 = ordem(joao, loja, e4, "Lenovo ThinkCentre M720", "Desktop", "Nao da video",
                    "Memoria com defeito", "Troca de memoria", 110.0, 60.0, StatusOrdemServico.ENTREGUE,
                    Prioridade.ALTA, diasAtras(agora, 65));
            ordens.save(os1);
            ordens.save(os2);
            ordens.save(os3);
            ordens.save(os4);
            ordens.save(os5);
            ordens.save(os6);
            ordens.save(os7);
            ordens.save(os8);

            // ===== Chamados de suporte =====
            Chamado c1 = new Chamado();
            c1.setCliente(carlos);
            c1.setEquipamento(e1);
            c1.setDescricao("Qual a previsao do notebook?");
            c1.setStatus(Chamado.StatusChamado.EM_ANDAMENTO);
            c1.setData(diasAtras(agora, 1));
            chamados.save(c1);
            Chamado c2 = new Chamado();
            c2.setCliente(ana);
            c2.setEquipamento(e2);
            c2.setDescricao("A bateria veio com garantia?");
            c2.setStatus(Chamado.StatusChamado.ABERTO);
            c2.setData(diasAtras(agora, 0));
            chamados.save(c2);

            // ===== Mensagens do chat da primeira OS =====
            // Mensagens removidas do seed p/ evitar problema de transient entity
            // mensagens.save(mensagem(os1, Mensagem.Remetente.TECNICO, "Joao Silva",
            //         "Diagnostico pronto: fonte queimada. Orcamento anexado."));
            // mensagens.save(mensagem(os1, Mensagem.Remetente.CLIENTE, "Carlos Eduardo",
            //         "Aprovado, pode seguir com o reparo."));
        };
    }

    private static Instant diasAtras(Instant agora, int dias) {
        return agora.minus(dias, ChronoUnit.DAYS);
    }

    private Estoque estoque(String nome, String descricao, int qtd, int min, double custo, double venda,
                            String categoria, String fornecedor, String localizacao) {
        Estoque e = new Estoque();
        e.setNome(nome);
        e.setDescricao(descricao);
        e.setQuantidade(qtd);
        e.setEstoqueMinimo(min);
        e.setValorCusto(custo);
        e.setValorVenda(venda);
        e.setCategoria(categoria);
        e.setFornecedor(fornecedor);
        e.setLocalizacao(localizacao);
        return e;
    }

    private OrdemServico ordem(Funcionario tecnico, Cliente cliente, Equipamento equipamento,
                               String aparelho, String tipo, String defeito, String diagnostico, String solucao,
                               double valorPecas, double valorMaoObra, StatusOrdemServico status,
                               Prioridade prioridade, Instant entrada) {
        OrdemServico o = new OrdemServico(tecnico, cliente, equipamento, aparelho, tipo, defeito);
        o.setDiagnostico(diagnostico);
        o.setSolucao(solucao);
        o.setValorPecas(BigDecimal.valueOf(valorPecas));
        o.setValorMaoObra(BigDecimal.valueOf(valorMaoObra));
        o.calcularValorTotal();
        o.setStatus(status);
        o.setPrioridade(prioridade);
        o.setCriadoEm(entrada);
        o.setAtualizadoEm(entrada);
        o.setVersao(0L);
        return o;
    }

    private Mensagem mensagem(OrdemServico ordem, Mensagem.Remetente remetente, String nome, String texto) {
        Mensagem m = new Mensagem();
        m.setOrdem(ordem);
        m.setRemetente(remetente);
        m.setRemetenteNome(nome);
        m.setTexto(texto);
        return m;
    }

    // ===== Helpers idempotentes =====

    private Funcionario findOrCreateFuncionario(FuncionarioRepository repo, String email, String nome, Cargo cargo, String senha, PasswordEncoder encoder) {
        return repo.findByEmail(email).orElseGet(() -> {
            Funcionario f = new Funcionario(nome, cargo, email, encoder.encode(senha));
            f.setTentativasLogin(0);
            f.setBloqueadoAte(null);
            return repo.save(f);
        });
    }

    private Cliente findOrCreateCliente(ClienteRepository repo, String email, String nome, String telefone, String cpfCnpj) {
        return repo.findByEmail(email).orElseGet(() -> {
            Cliente c = new Cliente(nome, email, telefone);
            c.setCpfCnpj(cpfCnpj);
            return repo.save(c);
        });
    }

    private Equipamento findOrCreateEquipamento(EquipamentoRepository repo, Cliente cliente, String numeroSerie, String tipo, String marca, String modelo, String defeito) {
        return repo.findByNumeroSerie(numeroSerie).orElseGet(() -> {
            Equipamento e = new Equipamento(cliente, tipo, marca, modelo);
            e.setNumeroSerie(numeroSerie);
            e.setDefeito(defeito);
            return repo.save(e);
        });
    }

    private Estoque findOrCreateEstoque(EstoqueRepository repo, String nome, int qtd, int min) {
        return repo.findByNome(nome).orElseGet(() -> {
            // Para estoque, usamos o nome como chave natural - retorna o existente ou cria novo básico
            // O seed completo dos atributos acontece apenas na primeira execução
            return repo.findByNome(nome).orElse(null); // placeholder, não deve chegar aqui se count>0
        });
    }
}
