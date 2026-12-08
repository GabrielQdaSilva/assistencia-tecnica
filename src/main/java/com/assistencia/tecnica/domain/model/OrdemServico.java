package com.assistencia.tecnica.domain.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.Objects;
import com.assistencia.tecnica.domain.enums.Prioridade;
import com.assistencia.tecnica.domain.enums.StatusOrdemServico;

@Entity
@Table(name = "ordens")
public class OrdemServico extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tecnico_id", nullable = false)
    private Funcionario tecnico;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "equipamento_id", nullable = false)
    private Equipamento equipamento;

    @Column(nullable = false)
    private String aparelho;

    @Column(name = "tipo_aparelho", nullable = false)
    private String tipoAparelho;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String defeito;

    @Column(columnDefinition = "TEXT")
    private String diagnostico;

    @Column(columnDefinition = "TEXT")
    private String solucao;

    @Column(name = "valor_pecas", nullable = false, precision = 10, scale = 2)
    private BigDecimal valorPecas = BigDecimal.ZERO;

    @Column(name = "valor_mao_obra", nullable = false, precision = 10, scale = 2)
    private BigDecimal valorMaoObra = BigDecimal.ZERO;

    @Column(name = "valor_total", nullable = false, precision = 10, scale = 2)
    private BigDecimal valorTotal = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private StatusOrdemServico status = StatusOrdemServico.NA_FILA;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Prioridade prioridade = Prioridade.NORMAL;

    @Column(name = "garantia_inicio")
    private Instant garantiaInicio;

    @Column(name = "garantia_fim")
    private Instant garantiaFim;

    @Column(columnDefinition = "TEXT")
    private String observacoes;

    @Column(nullable = false)
    private Boolean ativo = true;

    @Version
    @Column(name = "versao", nullable = false)
    private Long versao = 0L;

    public OrdemServico() {}

    public OrdemServico(Funcionario tecnico, Cliente cliente, Equipamento equipamento,
                        String aparelho, String tipoAparelho, String defeito) {
        this.tecnico = tecnico;
        this.cliente = cliente;
        this.equipamento = equipamento;
        this.aparelho = aparelho;
        this.tipoAparelho = tipoAparelho;
        this.defeito = defeito;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Funcionario getTecnico() { return tecnico; }
    public void setTecnico(Funcionario tecnico) { this.tecnico = tecnico; }
    public Cliente getCliente() { return cliente; }
    public void setCliente(Cliente cliente) { this.cliente = cliente; }
    public Equipamento getEquipamento() { return equipamento; }
    public void setEquipamento(Equipamento equipamento) { this.equipamento = equipamento; }
    public String getAparelho() { return aparelho; }
    public void setAparelho(String aparelho) { this.aparelho = aparelho; }
    public String getTipoAparelho() { return tipoAparelho; }
    public void setTipoAparelho(String tipoAparelho) { this.tipoAparelho = tipoAparelho; }
    public String getDefeito() { return defeito; }
    public void setDefeito(String defeito) { this.defeito = defeito; }
    public String getDiagnostico() { return diagnostico; }
    public void setDiagnostico(String diagnostico) { this.diagnostico = diagnostico; }
    public String getSolucao() { return solucao; }
    public void setSolucao(String solucao) { this.solucao = solucao; }
    public BigDecimal getValorPecas() { return valorPecas; }
    public void setValorPecas(BigDecimal valorPecas) { this.valorPecas = valorPecas; }
    public BigDecimal getValorMaoObra() { return valorMaoObra; }
    public void setValorMaoObra(BigDecimal valorMaoObra) { this.valorMaoObra = valorMaoObra; }
    public BigDecimal getValorTotal() { return valorTotal; }
    public void setValorTotal(BigDecimal valorTotal) { this.valorTotal = valorTotal; }
    public StatusOrdemServico getStatus() { return status; }
    public void setStatus(StatusOrdemServico status) { this.status = status; }
    public Prioridade getPrioridade() { return prioridade; }
    public void setPrioridade(Prioridade prioridade) {
        this.prioridade = prioridade == null ? Prioridade.NORMAL : prioridade;
    }
    public Instant getGarantiaInicio() { return garantiaInicio; }
    public void setGarantiaInicio(Instant garantiaInicio) { this.garantiaInicio = garantiaInicio; }
    public Instant getGarantiaFim() { return garantiaFim; }
    public void setGarantiaFim(Instant garantiaFim) { this.garantiaFim = garantiaFim; }
    public String getObservacoes() { return observacoes; }
    public void setObservacoes(String observacoes) { this.observacoes = observacoes; }
    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
    public Long getVersao() { return versao; }
    public void setVersao(Long versao) { this.versao = versao; }

    public void calcularValorTotal() {
        this.valorTotal = (this.valorPecas != null ? this.valorPecas : BigDecimal.ZERO)
                .add(this.valorMaoObra != null ? this.valorMaoObra : BigDecimal.ZERO);
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof OrdemServico that)) return false;
        return Objects.equals(getId(), that.getId());
    }
    @Override
    public int hashCode() {
        return Objects.hash(getId());
    }
}