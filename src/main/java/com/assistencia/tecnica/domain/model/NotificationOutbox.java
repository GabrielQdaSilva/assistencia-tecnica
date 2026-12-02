package com.assistencia.tecnica.domain.model;

import com.assistencia.tecnica.domain.enums.CanalNotificacao;
import com.assistencia.tecnica.domain.enums.StatusNotificacao;
import com.assistencia.tecnica.domain.enums.TipoEventoNotificacao;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "notification_outbox")
public class NotificationOutbox extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ordem_id", nullable = false)
    private Long ordemId;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_evento", nullable = false, length = 50)
    private TipoEventoNotificacao tipoEvento;

    @Enumerated(EnumType.STRING)
    @Column(name = "canal", nullable = false, length = 20)
    private CanalNotificacao canal;

    @Column(name = "destinatario", nullable = false, length = 255)
    private String destinatario;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private StatusNotificacao status = StatusNotificacao.PENDENTE;

    @Column(name = "tentativa", nullable = false)
    private Integer tentativa = 0;

    @Column(name = "max_tentativas", nullable = false)
    private Integer maxTentativas = 5;

    @Column(name = "ultimo_erro", columnDefinition = "TEXT")
    private String ultimoErro;

    @Column(name = "chave_idempotencia", nullable = false, unique = true, length = 255)
    private String chaveIdempotencia;

    public NotificationOutbox() {}

    public NotificationOutbox(Long ordemId, TipoEventoNotificacao tipoEvento,
                              CanalNotificacao canal, String destinatario,
                              String chaveIdempotencia) {
        this.ordemId = ordemId;
        this.tipoEvento = tipoEvento;
        this.canal = canal;
        this.destinatario = destinatario;
        this.chaveIdempotencia = chaveIdempotencia;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getOrdemId() { return ordemId; }
    public void setOrdemId(Long ordemId) { this.ordemId = ordemId; }
    public TipoEventoNotificacao getTipoEvento() { return tipoEvento; }
    public void setTipoEvento(TipoEventoNotificacao tipoEvento) { this.tipoEvento = tipoEvento; }
    public CanalNotificacao getCanal() { return canal; }
    public void setCanal(CanalNotificacao canal) { this.canal = canal; }
    public String getDestinatario() { return destinatario; }
    public void setDestinatario(String destinatario) { this.destinatario = destinatario; }
    public StatusNotificacao getStatus() { return status; }
    public void setStatus(StatusNotificacao status) { this.status = status; }
    public Integer getTentativa() { return tentativa; }
    public void setTentativa(Integer tentativa) { this.tentativa = tentativa; }
    public Integer getMaxTentativas() { return maxTentativas; }
    public void setMaxTentativas(Integer maxTentativas) { this.maxTentativas = maxTentativas; }
    public String getUltimoErro() { return ultimoErro; }
    public void setUltimoErro(String ultimoErro) { this.ultimoErro = ultimoErro; }
    public String getChaveIdempotencia() { return chaveIdempotencia; }
    public void setChaveIdempotencia(String chaveIdempotencia) { this.chaveIdempotencia = chaveIdempotencia; }
}