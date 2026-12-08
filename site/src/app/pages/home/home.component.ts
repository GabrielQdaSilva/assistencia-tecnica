import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { OrdensService } from '../../core/services/ordens.service';
import { ClientesService } from '../../core/services/clientes.service';
import { EquipamentosService } from '../../core/services/equipamentos.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="landing">
      <!-- Hero -->
      <section class="hero" id="inicio">
        <div class="hero-inner">
          <div class="hero-grid">
            <div class="hero-text">
              <div class="hero-badge">Atendimento em São Paulo e região</div>
              <h1>Reparo rápido e confiável para seus eletrônicos.<br/><span class="accent">Garantia de 90 dias.</span></h1>
              <p class="hero-sub">Smartphones, notebooks, tablets, TVs, impressoras e desktops. Orçamento sem compromisso, diagnóstico em até 24h.</p>
              <div class="hero-actions">
                <a class="btn-primary btn-lg" routerLink="/cadastro">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 5a2 2 0 0 1 2-2h3.28a1 1 0 0 1 .948.684l1.498 4.493a1 1 0 0 1-.502 1.21l-2.257 1.13a11.042 11.042 0 0 0 5.516 5.516l1.13-2.257a1 1 0 0 1 1.21-.502l4.493 1.498a1 1 0 0 1 .684.949V19a2 2 0 0 1-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                  Agendar Orçamento
                </a>
                <a class="btn-ghost btn-lg" routerLink="/cadastro">Criar conta</a>
              </div>
              <div class="hero-proof">
                <div class="proof-item">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                  <span>Peças originais e certificadas</span>
                </div>
                <div class="proof-item">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  <span>Diagnóstico em até 24h</span>
                </div>
                <div class="proof-item">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
                  <span>90 dias de garantia no serviço</span>
                </div>
              </div>
            </div>
            <div class="hero-visual">
              <div class="hero-illustration">
                <svg width="280" height="280" viewBox="0 0 280 280" fill="none" aria-hidden="true">
                  <rect x="20" y="40" width="240" height="200" rx="24" stroke="var(--color-primary)" stroke-width="2"/>
                  <rect x="60" y="20" width="160" height="24" rx="4" fill="var(--color-primary)" opacity="0.15"/>
                  <path d="M80 120 L200 120 M80 160 L200 160 M80 200 L200 200" stroke="var(--color-primary)" stroke-width="2" stroke-dasharray="8,4" opacity="0.3"/>
                  <circle cx="220" cy="60" r="8" fill="var(--color-primary)"/>
                  <circle cx="240" cy="100" r="6" fill="var(--color-success)"/>
                  <circle cx="260" cy="60" r="5" fill="var(--color-warning)"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- How it works -->
      <section class="how-it-works" id="como-funciona">
        <div class="section-inner">
          <div class="section-header">
            <h2>Como funciona</h2>
            <p>Processo simples, transparente e com prazo definido</p>
          </div>
          <div class="steps-grid">
            <div class="step-card">
              <div class="step-number">1</div>
              <h3>Agende seu orçamento</h3>
              <p>Preencha o formulário online ou ligue. Retornamos em até 2h úteis.</p>
            </div>
            <div class="step-card">
              <div class="step-number">2</div>
              <h3>Diagnóstico e aprovação</h3>
              <p>Recebemos o aparelho, diagnosticamos em até 24h e enviamos orçamento para sua aprovação.</p>
            </div>
            <div class="step-card">
              <div class="step-number">3</div>
              <h3>Reparo e entrega</h3>
              <p>Executamos o serviço com peças certificadas. Entregamos pronto com 90 dias de garantia.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Services -->
      <section class="section" id="servicos">
        <div class="section-inner">
          <div class="section-header">
            <h2>Nossos Serviços</h2>
            <p>Especialistas em reparos de eletrônicos de todas as marcas</p>
          </div>
          <div class="services-grid">
            <div class="service-card">
              <div class="service-icon icon-phone">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="1.5" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>
              </div>
              <h3>Smartphones & Tablets</h3>
              <p>Troca de tela, bateria, conectores, microfone, câmera e reparo de placa-mãe.</p>
            </div>
            <div class="service-card">
              <div class="service-icon icon-notebook">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="1.5" aria-hidden="true"><path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/></svg>
              </div>
              <h3>Notebooks</h3>
              <p>Limpeza preventiva, troca de pasta térmica, carcaça, teclado, tela e diagnóstico completo.</p>
            </div>
            <div class="service-card">
              <div class="service-icon icon-printer">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="1.5" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
              </div>
              <h3>Impressoras</h3>
              <p>Troca de cartucho/toner, desentupimento de cabeçote, manutenção preventiva e firmware.</p>
            </div>
            <div class="service-card">
              <div class="service-icon icon-desktop">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="1.5" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="2"/><path d="M2 12h20"/><path d="M12 2v20"/></svg>
              </div>
              <h3>Montagem de Desktops</h3>
              <p>Consultoria e montagem personalizada para trabalho, estudos ou jogos.</p>
            </div>
            <div class="service-card">
              <div class="service-icon icon-tv">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="1.5" aria-hidden="true"><rect x="2" y="7" width="20" height="15" rx="2"/><polyline points="17 2 12 7 7 2"/></svg>
              </div>
              <h3>TVs e Monitores</h3>
              <p>Troca de tela, backlight, fonte, placa principal e conector HDMI.</p>
            </div>
            <div class="service-card">
              <div class="service-icon icon-console">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="1.5" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="12" r="2"/></svg>
              </div>
              <h3>Consoles</h3>
              <p>Reparo de leitor de disco, superaquecimento, HDMI, fonte e joystick.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Stats (internal metrics only for logged users) -->
      <section class="stats" id="estatisticas">
        <div class="section-inner">
          <div class="section-header">
            <h2>Nossa operação</h2>
            <p>Dados em tempo real da nossa central de serviços</p>
          </div>
          <div class="stats-grid">
            @if (statsLoading) {
              <div class="stat-item animate-slide-up"><div class="stat-placeholder"></div><span class="stat-label">Ordens de Serviço</span></div>
              <div class="stat-item animate-slide-up"><div class="stat-placeholder"></div><span class="stat-label">Clientes Ativos</span></div>
              <div class="stat-item animate-slide-up"><div class="stat-placeholder"></div><span class="stat-label">Equipamentos</span></div>
              <div class="stat-item animate-slide-up"><div class="stat-placeholder"></div><span class="stat-label">Taxa de Aprovação</span></div>
            } @else {
              <div class="stat-item animate-slide-up">
                <span class="stat-num">{{ stats.totalOS }}</span>
                <span class="stat-label">Ordens de Serviço</span>
              </div>
              <div class="stat-item animate-slide-up">
                <span class="stat-num">{{ stats.clientesAtivos }}</span>
                <span class="stat-label">Clientes Ativos</span>
              </div>
              <div class="stat-item animate-slide-up">
                <span class="stat-num">{{ stats.equipamentos }}</span>
                <span class="stat-label">Equipamentos</span>
              </div>
              <div class="stat-item animate-slide-up">
                <span class="stat-num">{{ stats.taxaAprovacao }}%</span>
                <span class="stat-label">Taxa de Aprovação</span>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- Footer -->
      <footer class="footer" id="contato">
        <div class="section-inner">
          <div class="footer-grid">
            <div class="footer-brand">
              <a class="footer-logo" routerLink="/">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
                <span>Prime <span class="accent">Assistência</span></span>
              </a>
              <p>Assistência técnica especializada em eletrônicos com qualidade e garantia.</p>
            </div>
            <div class="footer-contact">
              <h4>Contato</h4>
              <div class="fcontact-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                <span>TODO: Inserir endereço real da loja</span>
              </div>
              <div class="fcontact-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 5a2 2 0 0 1 2-2h3.28a1 1 0 0 1 .948.684l1.498 4.493a1 1 0 0 1-.502 1.21l-2.257 1.13a11.042 11.042 0 0 0 5.516 5.516l1.13-2.257a1 1 0 0 1 1.21-.502l4.493 1.498a1 1 0 0 1 .684.949V19a2 2 0 0 1-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                <span>TODO: Inserir telefone/WhatsApp real</span>
              </div>
            </div>
            <div class="footer-hours">
              <h4>Horário de Funcionamento</h4>
              <p>Segunda a Sexta: 09h às 18h</p>
              <p>Sábados: 09h às 13h</p>
              <p>Domingos: Fechado</p>
            </div>
          </div>
          <div class="footer-bottom">
            <p>&copy; {{ currentYear }} Prime Assistência. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  `,
  styles: [` 
    .landing { width: 100%; min-height: 100vh; background: var(--color-surface); }

    .hero {
      padding: 100px 24px 80px;
      background: var(--color-surface);
      position: relative;
    }
    .hero-inner { max-width: 1280px; margin: 0 auto; position: relative; z-index: 1; }
    .hero-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 64px;
      align-items: center;
    }
    .hero-badge {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-4);
      background: var(--color-primary-light);
      color: var(--color-primary);
      border-radius: var(--radius-full);
      font-size: var(--font-size-xs);
      font-weight: var(--font-weight-semibold);
      margin-bottom: var(--space-5);
    }
    .hero-text h1 {
      font-size: var(--font-size-5xl);
      font-weight: var(--font-weight-bold);
      color: var(--color-text-primary);
      line-height: var(--line-height-tight);
      letter-spacing: var(--letter-spacing-tight);
      margin-bottom: var(--space-5);
    }
    .hero-text h1 .accent { color: var(--color-primary); }
    .hero-sub {
      font-size: var(--font-size-lg);
      color: var(--color-text-secondary);
      line-height: var(--line-height-relaxed);
      margin-bottom: var(--space-8);
      max-width: 520px;
    }
    .hero-actions {
      display: flex;
      gap: var(--space-3);
      margin-bottom: var(--space-8);
      flex-wrap: wrap;
    }
    .btn-ghost {
      background: var(--color-gray-100);
      color: var(--color-text-primary);
      border: 1px solid var(--color-gray-200);
    }
    .btn-ghost:hover:not(:disabled) {
      background: var(--color-gray-200);
    }
    .hero-proof {
      display: flex;
      gap: var(--space-5);
      flex-wrap: wrap;
    }
    .proof-item {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      color: var(--color-text-secondary);
      font-size: var(--font-size-sm);
      font-weight: var(--font-weight-medium);
    }
    .proof-item svg { flex-shrink: 0; color: var(--color-primary); }

    .hero-visual { position: relative; display: flex; justify-content: center; }
    .hero-illustration { width: 100%; max-width: 360px; }

    .how-it-works {
      padding: 80px 24px;
      background: var(--color-gray-50);
    }
    .steps-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: var(--space-6);
      max-width: 960px;
      margin: 0 auto;
    }
    .step-card {
      text-align: center;
      padding: var(--space-6);
    }
    .step-number {
      width: 48px;
      height: 48px;
      border-radius: var(--radius-full);
      background: var(--color-primary);
      color: var(--color-white);
      font-size: var(--font-size-xl);
      font-weight: var(--font-weight-bold);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto var(--space-4);
    }
    .step-card h3 {
      font-size: var(--font-size-lg);
      font-weight: var(--font-weight-semibold);
      color: var(--color-text-primary);
      margin-bottom: var(--space-2);
    }
    .step-card p {
      font-size: var(--font-size-sm);
      color: var(--color-text-secondary);
      line-height: var(--line-height-relaxed);
    }

    .section {
      padding: 80px 24px;
    }
    .section:nth-child(even) { background: var(--color-surface); }
    .section-inner { max-width: 1280px; margin: 0 auto; }
    .section-header {
      text-align: center;
      margin-bottom: var(--space-10);
    }
    .section-header h2 {
      font-size: var(--font-size-3xl);
      font-weight: var(--font-weight-bold);
      color: var(--color-text-primary);
      margin-bottom: var(--space-3);
      letter-spacing: var(--letter-spacing-tight);
    }
    .section-header p {
      color: var(--color-text-secondary);
      font-size: var(--font-size-lg);
      max-width: 560px;
      margin: 0 auto;
    }

    .services-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: var(--space-6);
    }
    .service-card {
      background: var(--card-bg);
      border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-xl);
      padding: var(--space-6);
      display: flex;
      flex-direction: column;
    }
    .service-icon {
      width: 56px;
      height: 56px;
      border-radius: var(--radius-lg);
      background: var(--color-primary-light);
      color: var(--color-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: var(--space-4);
    }
    .service-card h3 {
      font-size: var(--font-size-lg);
      font-weight: var(--font-weight-semibold);
      color: var(--color-text-primary);
      margin-bottom: var(--space-2);
    }
    .service-card p {
      font-size: var(--font-size-sm);
      color: var(--color-text-secondary);
      line-height: var(--line-height-relaxed);
    }

    .stats {
      padding: 48px 24px;
      background: var(--color-surface);
      border-top: 1px solid var(--color-gray-200);
      border-bottom: 1px solid var(--color-gray-200);
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: var(--space-5);
      text-align: center;
    }
    .stat-item {
      padding: var(--space-5);
      border-radius: var(--radius-lg);
      border: 1px solid var(--color-surface-border);
      background: var(--card-bg);
    }
    .stat-num {
      font-size: var(--font-size-2xl);
      font-weight: var(--font-weight-bold);
      color: var(--color-primary);
      margin-bottom: var(--space-2);
    }
    .stat-label {
      font-size: var(--font-size-sm);
      color: var(--color-text-secondary);
    }
    .stat-placeholder {
      width: 32px;
      height: 32px;
      border-radius: var(--radius-full);
      background: var(--color-gray-200);
      margin: 0 auto var(--space-2);
      animation: pulse 2s infinite;
    }

    .footer {
      padding: 80px 24px 48px;
      background: var(--color-gray-900);
      color: #fff;
      border-top: 1px solid rgba(255,255,255,0.05);
    }
    .footer a { color: #fff; }
    .footer-grid {
      display: grid;
      grid-template-columns: 1.6fr 1.3fr 1fr;
      gap: 48px;
      margin-bottom: 48px;
    }
    .footer-logo {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      font-size: var(--font-size-xl);
      font-weight: var(--font-weight-bold);
      color: #fff;
      text-decoration: none;
      margin-bottom: var(--space-4);
    }
    .footer-logo .accent { color: var(--color-primary); }
    .footer-brand p {
      font-size: var(--font-size-sm);
      color: rgba(255,255,255,0.6);
      line-height: var(--line-height-relaxed);
      max-width: 320px;
    }
    .footer h4 {
      font-size: var(--font-size-sm);
      font-weight: var(--font-weight-semibold);
      color: #fff;
      margin-bottom: var(--space-3);
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }
    .fcontact-item {
      display: flex;
      align-items: flex-start;
      gap: var(--space-3);
      margin-bottom: var(--space-3);
      font-size: var(--font-size-sm);
      color: rgba(255,255,255,0.7);
    }
    .fcontact-item svg {
      flex-shrink: 0;
      margin-top: 3px;
      color: var(--color-primary);
    }
    .footer-hours p {
      font-size: var(--font-size-sm);
      color: rgba(255,255,255,0.7);
      line-height: var(--line-height-relaxed);
    }
    .footer-bottom {
      border-top: 1px solid rgba(255,255,255,0.05);
      padding-top: var(--space-6);
      text-align: center;
      font-size: var(--font-size-xs);
      color: rgba(255,255,255,0.4);
    }

    /* Responsive */
    @media (max-width: 1024px) {
      .hero { padding: 80px 24px 64px; }
      .hero-text h1 { font-size: var(--font-size-4xl); }
      .hero-grid { gap: 48px; }
      .services-grid { grid-template-columns: repeat(2, 1fr); }
      .steps-grid { grid-template-columns: repeat(2, 1fr); }
      .stats-grid { grid-template-columns: repeat(2, 1fr); }
      .footer-grid { grid-template-columns: 1fr 1fr; gap: 32px; }
    }
    @media (max-width: 860px) {
      .hero-grid { grid-template-columns: 1fr; gap: 40px; }
      .hero-visual { max-width: 280px; margin: 0 auto; }
      .hero-text { text-align: center; }
      .hero-actions { justify-content: center; }
      .hero-proof { justify-content: center; }
      .stats-grid { grid-template-columns: repeat(2, 1fr); }
      .services-grid { grid-template-columns: repeat(2, 1fr); }
      .steps-grid { grid-template-columns: repeat(2, 1fr); }
      .footer-grid { grid-template-columns: 1fr; gap: 32px; }
    }
    @media (max-width: 640px) {
      .hero { padding: 64px 16px 48px; }
      .hero-text h1 { font-size: 2rem; }
      .hero-sub { font-size: var(--font-size-base); }
      .stats-grid { grid-template-columns: repeat(2, 1fr); gap: var(--space-4); }
      .steps-grid { grid-template-columns: 1fr; }
      .services-grid { grid-template-columns: 1fr; }
      .section { padding: 56px 16px; }
      .hero-actions { flex-direction: column; gap: var(--space-3); }
      .btn-lg { width: 100%; justify-content: center; }
    }
  `]
})
export class HomeComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  statsError = false;
  statsLoading = true;
  currentYear = new Date().getFullYear();
  stats = {
    totalOS: 0,
    clientesAtivos: 0,
    equipamentos: 0,
    taxaAprovacao: 0
  };

  constructor(
    private cdr: ChangeDetectorRef,
    private ordensService: OrdensService,
    private clientesService: ClientesService,
    private equipamentosService: EquipamentosService
  ) {}

  ngOnInit() {
    this.carregarStats();
  }

  private carregarStats() {
    let p1 = false, p2 = false, p3 = false;
    const done = () => { if (p1 && p2 && p3) this.statsLoading = false; };

    this.ordensService.listar().pipe(takeUntil(this.destroy$)).subscribe(ordens => {
      const ordensData = ordens.data ?? [];
      this.stats.totalOS = ordensData.length;
      const concluidas = ordensData.filter(o => o.status === 'Pronto' || o.status === 'Entregue');
      const comOrcamento = ordensData.filter(o => o.valorTotal !== null && o.valorTotal !== undefined);
      this.stats.taxaAprovacao = comOrcamento.length > 0 ? Math.round((concluidas.length / comOrcamento.length) * 100) : 0;
      p1 = true; done(); this.cdr.detectChanges();
    });

    this.clientesService.listar().pipe(takeUntil(this.destroy$)).subscribe(c => {
      const clientesData = c.data ?? [];
      this.stats.clientesAtivos = clientesData.filter(c => c.ativo).length;
      p2 = true; done(); this.cdr.detectChanges();
    });

    this.equipamentosService.listar().pipe(takeUntil(this.destroy$)).subscribe(e => {
      const equipamentosData = e.data ?? [];
      this.stats.equipamentos = equipamentosData.length;
      p3 = true; done(); this.cdr.detectChanges();
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}