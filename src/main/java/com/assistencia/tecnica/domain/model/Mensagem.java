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
import java.util.Objects;

@Entity
@Table(name = "mensagens")
public class Mensagem extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ordem_id", nullable = false)
    private OrdemServico ordem;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Remetente remetente;

    @Column(name = "remetente_nome", nullable = false)
    private String remetenteNome;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String texto;

    @Column(nullable = false)
    private Boolean lida = false;

    public Mensagem() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public OrdemServico getOrdem() { return ordem; }
    public void setOrdem(OrdemServico ordem) { this.ordem = ordem; }
    public Remetente getRemetente() { return remetente; }
    public void setRemetente(Remetente remetente) { this.remetente = remetente; }
    public String getRemetenteNome() { return remetenteNome; }
    public void setRemetenteNome(String remetenteNome) { this.remetenteNome = remetenteNome; }
    public String getTexto() { return texto; }
    public void setTexto(String texto) { this.texto = texto; }
    public Boolean getLida() { return lida; }
    public void setLida(Boolean lida) { this.lida = lida; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Mensagem that)) return false;
        return Objects.equals(getId(), that.getId());
    }
    @Override
    public int hashCode() {
        return Objects.hash(getId());
    }

    public enum Remetente {
        TECNICO, CLIENTE
    }
}