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
@Table(name = "notification_history")
public class NotificationHistory extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ordem_id", nullable = false)
    private Long ordemId;

    @Enumerated(EnumType.STRING)
    @Column(name = "canal", nullable = false, length = 20)
    private CanalNotificacao canal;

    @Column(name = "destinatario", nullable = false, length = 255)
    private String destinatario;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_evento", nullable = false, length = 50)
    private TipoEventoNotificacao tipoEvento;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private StatusNotificacao status;

    @Column(name = "tentativas", nullable = false)
    private Integer tentativas = 0;

    @Column(name = "ultimo_erro", columnDefinition = "TEXT")
    private String ultimoErro;

    @Column(name = "enviado_em")
    private Instant enviadoEm;

    public NotificationHistory() {}

    public NotificationHistory(Long ordemId, CanalNotificacao canal, String destinatario,
                               TipoEventoNotificacao tipoEvento, StatusNotificacao status,
                               Integer tentativas, String ultimoErro, Instant enviadoEm) {
        this.ordemId = ordemId;
        this.canal = canal;
        this.destinatario = destinatario;
        this.tipoEvento = tipoEvento;
        this.status = status;
        this.tentativas = tentativas;
        this.ultimoErro = ultimoErro;
        this.enviadoEm = enviadoEm;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getOrdemId() { return ordemId; }
    public void setOrdemId(Long ordemId) { this.ordemId = ordemId; }
    public CanalNotificacao getCanal() { return canal; }
    public void setCanal(CanalNotificacao canal) { this.canal = canal; }
    public String getDestinatario() { return destinatario; }
    public void setDestinatario(String destinatario) { this.destinatario = destinatario; }
    public TipoEventoNotificacao getTipoEvento() { return tipoEvento; }
    public void setTipoEvento(TipoEventoNotificacao tipoEvento) { this.tipoEvento = tipoEvento; }
    public StatusNotificacao getStatus() { return status; }
    public void setStatus(StatusNotificacao status) { this.status = status; }
    public Integer getTentativas() { return tentativas; }
    public void setTentativas(Integer tentativas) { this.tentativas = tentativas; }
    public String getUltimoErro() { return ultimoErro; }
    public void setUltimoErro(String ultimoErro) { this.ultimoErro = ultimoErro; }
    public Instant getEnviadoEm() { return enviadoEm; }
    public void setEnviadoEm(Instant enviadoEm) { this.enviadoEm = enviadoEm; }
}