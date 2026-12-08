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
              <div class="hero-badge">Atendimento rápido e confiável</div>
              <h1>Seu dispositivo novo de novo.<br/><span class="accent">Manutenção de confiança.</span></h1>
              <p class="hero-sub">Smartphones, notebooks, desktops, TVs, impressoras e muito mais.</p>
              <div class="hero-actions">
                <a class="btn-primary btn-lg" routerLink="/login">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 5a2 2 0 0 1 2-2h3.28a1 1 0 0 1 .948.684l1.498 4.493a1 1 0 0 1-.502 1.21l-2.257 1.13a11.042 11.042 0 0 0 5.516 5.516l1.13-2.257a1 1 0 0 1 1.21-.502l4.493 1.498a1 1 0 0 1 .684.949V19a2 2 0 0 1-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                  Falar com um Técnico
                </a>
                <a class="btn-ghost btn-lg" routerLink="/cadastro">
                  Criar conta
                </a>
              </div>
              <div class="hero-stats">
                <div class="stat">
                  <span class="stat-num">100%</span>
                  <span class="stat-label">Qualidade garantida</span>
                </div>
                <div class="stat">
                  <span class="stat-num">24h</span>
                  <span class="stat-label">Diagnóstico rápido</span>
                </div>
              </div>
            </div>
            <div class="hero-visual">
              <div class="hero-device">
                <div class="os-card">
                  <div class="os-card-top">
                    <span class="os-card-id">OS #1042</span>
                    <span class="os-card-status">Em análise</span>
                  </div>
                  <div class="os-card-device">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="1.8" aria-hidden="true"><path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/></svg>
                    <span>MacBook Pro 14"</span>
                  </div>
                  <ul class="os-card-steps">
                    <li class="done"><span class="step-dot"></span>Diagnóstico</li>
                    <li class="done"><span class="step-dot"></span>Orçamento aprovado</li>
                    <li class="active"><span class="step-dot"></span>Reparo em andamento</li>
                    <li><span class="step-dot"></span>Pronto para retirada</li>
                  </ul>
                  <div class="os-card-progress"><span></span></div>
                  <div class="os-card-foot">
                    <span class="os-card-eta">Previsão: hoje, 18h</span>
                    <span class="os-card-garantia">90 dias de garantia</span>
                  </div>
                </div>
              </div>
              <div class="hero-float left top">
                <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="1.5"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>
              </div>
              <div class="hero-float right bottom">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" stroke-width="1.5"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
              </div>
              <div class="hero-float left bottom">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--color-warning)" stroke-width="1.5"><rect x="2" y="2" width="20" height="20" rx="2"/><path d="M2 12h20"/><path d="M12 2v20"/></svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Stats -->
      <section class="stats">
        <div class="section-inner">
          <div class="stats-grid">
            @if (statsLoading) {
              <div class="stat-item animate-slide-up"><div class="stat-placeholder"></div><span class="stat-label">Ordens de Serviço</span></div>
              <div class="stat-item animate-slide-up"><div class="stat-placeholder"></div><span class="stat-label">Clientes Ativos</span></div>
              <div class="stat-item animate-slide-up"><div class="stat-placeholder"></div><span class="stat-label">Equipamentos</span></div>
              <div class="stat-item animate-slide-up"><div class="stat-placeholder"></div><span class="stat-label">Receita Total</span></div>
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
                <span class="stat-num">R$ {{ stats.receita }}</span>
                <span class="stat-label">Receita Total</span>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- Services -->
      <section class="section" id="servicos">
        <div class="section-inner">
          <div class="section-header">
            <h2>Nossos Serviços</h2>
            <p>Soluções completas para todos os seus aparelhos eletrônicos</p>
          </div>
          <div class="services-grid">
            <div class="service-card animate-fade-in">
              <div class="service-icon icon-phone">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.5" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>
              </div>
              <h3>Smartphones & Tablets</h3>
              <p>Troca de tela, bateria, conectores e reparo de placa.</p>
            </div>
            <div class="service-card animate-fade-in">
              <div class="service-icon icon-notebook">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.5"><path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/></svg>
              </div>
              <h3>Notebooks</h3>
              <p>Limpeza preventiva, pasta térmica, carcaça e diagnóstico completo.</p>
            </div>
            <div class="service-card animate-fade-in">
              <div class="service-icon icon-printer">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.5"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
              </div>
              <h3>Impressoras</h3>
              <p>Troca de cartucho, desentupimento de cabeçote e manutenção preventiva.</p>
            </div>
            <div class="service-card animate-fade-in">
              <div class="service-icon icon-desktop">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.5"><rect x="2" y="2" width="20" height="20" rx="2"/><path d="M2 12h20"/><path d="M12 2v20"/></svg>
              </div>
              <h3>Montagem de Desktops</h3>
              <p>Consultoria e montagem de computadores para trabalho ou jogos.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Features -->
      <section class="features" id="sobre">
        <div class="section-inner">
          <div class="section-header">
            <h2>Por que nos escolher?</h2>
          </div>
          <div class="features-grid">
            <div class="feature-card animate-fade-in">
              <div class="feature-icon icon-check">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.5"><path d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
              </div>
              <h3>Diagnóstico Preciso</h3>
              <p>Identificamos o problema real e apresentamos a solução mais adequada.</p>
            </div>
            <div class="feature-card animate-fade-in">
              <div class="feature-icon icon-parts">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
              </div>
              <h3>Peças de Qualidade</h3>
              <p>Componentes certificados com garantia completa no serviço.</p>
            </div>
            <div class="feature-card animate-fade-in">
              <div class="feature-icon icon-clock">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
              <h3>Rapidez</h3>
              <p>Seu aparelho pronto no menor tempo possível, sem comprometer a qualidade.</p>
            </div>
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
                <span>Rua das Tecnologias, 1234 — Centro, São Paulo - SP</span>
              </div>
              <div class="fcontact-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 5a2 2 0 0 1 2-2h3.28a1 1 0 0 1 .948.684l1.498 4.493a1 1 0 0 1-.502 1.21l-2.257 1.13a11.042 11.042 0 0 0 5.516 5.516l1.13-2.257a1 1 0 0 1 1.21-.502l4.493 1.498a1 1 0 0 1 .684.949V19a2 2 0 0 1-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                <span>(11) 98765-4321</span>
              </div>
            </div>
            <div class="footer-hours">
              <h4>Horário de Funcionamento</h4>
              <p>Segunda a Sexta: 09h às 18h</p>
              <p>Sábados e Domingos: Fechado</p>
            </div>
          </div>
          <div class="footer-bottom">
            <p>&copy; 2026 Prime Assistência. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    .landing { width: 100%; min-height: 100vh; background: var(--color-gray-50); }

    .hero {
      padding: 120px 24px 96px;
      background:
        radial-gradient(ellipse 60% 50% at 70% 20%, var(--color-primary-light) 0%, transparent 60%),
        radial-gradient(ellipse 40% 40% at 15% 80%, var(--color-secondary-light) 0%, transparent 60%),
        var(--color-surface);
      overflow: hidden;
      position: relative;
    }
    .hero::before {
      content: '';
      position: absolute; inset: 0;
      background-image:
        linear-gradient(var(--color-surface-border) 1px, transparent 1px),
        linear-gradient(90deg, var(--color-surface-border) 1px, transparent 1px);
      background-size: 48px 48px;
      mask-image: radial-gradient(ellipse 70% 60% at 50% 40%, #000 0%, transparent 75%);
      -webkit-mask-image: radial-gradient(ellipse 70% 60% at 50% 40%, #000 0%, transparent 75%);
      opacity: .5;
      pointer-events: none;
    }
    .hero-inner { max-width: 1280px; margin: 0 auto; position: relative; z-index: 1; }
    .hero-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 80px;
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
    .hero-stats {
      display: flex;
      gap: var(--space-6);
    }
    .stat {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }
    .stat-num {
      font-size: var(--font-size-xl);
      font-weight: var(--font-weight-bold);
      color: var(--color-text-primary);
    }
    .stat-label {
      font-size: var(--font-size-xs);
      color: var(--color-text-tertiary);
    }

    .hero-visual { position: relative; }
    .hero-device {
      width: 100%;
      max-width: 330px;
      height: 440px;
      border-radius: 36px;
      background: linear-gradient(150deg, var(--color-primary) 0%, var(--color-secondary) 100%);
      box-shadow: var(--shadow-2xl), inset 0 1px 0 rgba(255,255,255,.25);
      margin: 0 auto;
      padding: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    /* Mini mockup de acompanhamento de OS dentro do aparelho */
    .os-card {
      width: 100%;
      background: var(--card-bg);
      border-radius: 24px;
      padding: var(--space-5);
      box-shadow: var(--shadow-lg);
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }
    .os-card-top { display: flex; justify-content: space-between; align-items: center; }
    .os-card-id { font-size: var(--font-size-xs); font-weight: var(--font-weight-bold); color: var(--color-text-tertiary); letter-spacing: .04em; }
    .os-card-status {
      font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold);
      color: var(--color-warning-text); background: var(--color-warning-light);
      padding: 3px 10px; border-radius: var(--radius-full);
    }
    .os-card-device {
      display: flex; align-items: center; gap: var(--space-2);
      font-size: var(--font-size-sm); font-weight: var(--font-weight-semibold); color: var(--color-text-primary);
    }
    .os-card-steps { list-style: none; padding: 0; margin: var(--space-1) 0 0; display: flex; flex-direction: column; gap: 10px; }
    .os-card-steps li {
      display: flex; align-items: center; gap: var(--space-2);
      font-size: var(--font-size-xs); color: var(--color-text-tertiary);
    }
    .os-card-steps li.done { color: var(--color-text-secondary); }
    .os-card-steps li.active { color: var(--color-primary); font-weight: var(--font-weight-semibold); }
    .step-dot {
      width: 8px; height: 8px; border-radius: var(--radius-full);
      background: var(--color-gray-300); flex-shrink: 0;
    }
    li.done .step-dot { background: var(--color-success); }
    li.active .step-dot { background: var(--color-primary); box-shadow: 0 0 0 3px var(--color-primary-light); }
    .os-card-progress {
      height: 6px; border-radius: var(--radius-full);
      background: var(--color-gray-200); overflow: hidden; margin-top: var(--space-1);
    }
    .os-card-progress span {
      display: block; height: 100%; width: 62%; border-radius: var(--radius-full);
      background: linear-gradient(90deg, var(--color-primary), var(--color-secondary));
      animation: os-progress 3.2s var(--transition-spring) both;
    }
    @keyframes os-progress { from { width: 8%; } to { width: 62%; } }
    .os-card-foot {
      display: flex; justify-content: space-between; align-items: center;
      font-size: var(--font-size-xs); color: var(--color-text-tertiary);
      border-top: 1px solid var(--color-surface-border); padding-top: var(--space-3);
    }
    .os-card-garantia { color: var(--color-success); font-weight: var(--font-weight-semibold); }
    .hero-float {
      position: absolute;
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: var(--radius-lg);
      padding: var(--space-3);
      box-shadow: var(--shadow-lg);
      animation: float 6s ease-in-out infinite;
    }
    .hero-float.left.top { top: 20px; left: -20px; animation-delay: 0s; }
    .hero-float.right.bottom { bottom: 20px; right: -16px; animation-delay: 3s; }
    .hero-float.left.bottom { bottom: 60px; left: -16px; animation-delay: 1.5s; }
    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-12px); }
    }

    .stats {
      padding: 48px 24px;
      background: var(--color-surface);
      border-top: 1px solid var(--color-gray-200);
      border-bottom: 1px solid var(--color-gray-200);
    }
    .section-inner { max-width: 1280px; margin: 0 auto; }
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
      transition: all var(--transition-base);
    }
    .stat-item:hover {
      border-color: var(--color-primary);
      transform: translateY(-2px);
      box-shadow: var(--shadow-md);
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

    .section {
      padding: 80px 24px;
    }
    .section:nth-child(even) { background: var(--color-surface); }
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
      grid-template-columns: repeat(4, 1fr);
      gap: var(--space-6);
    }
    .service-card {
      background: var(--card-bg);
      border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-xl);
      padding: var(--space-6);
      transition: all var(--transition-base);
      display: flex;
      flex-direction: column;
    }
    .service-card:hover {
      border-color: var(--color-primary);
      transform: translateY(-4px);
      box-shadow: var(--shadow-xl);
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
      box-shadow: 0 4px 12px var(--color-primary-glow);
      transition: transform var(--transition-base), box-shadow var(--transition-base);
    }
    .service-card:hover .service-icon {
      transform: translateY(-3px) scale(1.05);
      box-shadow: 0 8px 20px var(--color-primary-glow);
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

    .features {
      padding: 80px 24px;
      background: linear-gradient(135deg, var(--color-primary), #0066cc);
      color: #fff;
    }
    .features .section-header h2 { color: #fff; }
    .features-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: var(--space-8);
    }
    .feature-card {
      text-align: center;
      padding: var(--space-6);
      border-radius: var(--radius-xl);
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.1);
      transition: all var(--transition-base);
    }
    .feature-card:hover {
      background: rgba(255,255,255,0.1);
      transform: translateY(-4px);
    }
    .feature-icon {
      width: 64px;
      height: 64px;
      border-radius: var(--radius-full);
      background: rgba(255,255,255,0.15);
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto var(--space-5);
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    }
    .feature-card h3 {
      font-size: var(--font-size-xl);
      font-weight: var(--font-weight-semibold);
      margin-bottom: var(--space-3);
    }
    .feature-card p {
      font-size: var(--font-size-sm);
      opacity: 0.85;
      line-height: var(--line-height-relaxed);
      max-width: 280px;
      margin: 0 auto;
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
      .hero { padding: 100px 24px 72px; }
      .hero-text h1 { font-size: var(--font-size-4xl); }
      .hero-grid { gap: 56px; }
      .services-grid { grid-template-columns: repeat(2, 1fr); }
      .features-grid { grid-template-columns: repeat(2, 1fr); }
      .footer-grid { grid-template-columns: 1fr 1fr; gap: 32px; }
    }
    @media (max-width: 860px) {
      .hero-grid { grid-template-columns: 1fr; gap: 48px; }
      .hero-visual { max-width: 300px; margin: 0 auto; }
      .hero-text { text-align: center; }
      .hero-actions { justify-content: center; }
      .hero-stats { justify-content: center; }
      .stats-grid { grid-template-columns: repeat(2, 1fr); }
      .services-grid { grid-template-columns: repeat(2, 1fr); }
      .reviews-grid { grid-template-columns: 1fr; }
      .footer-grid { grid-template-columns: 1fr; gap: 32px; }
    }
    @media (max-width: 640px) {
      .hero { padding: 80px 16px 56px; }
      .hero-text h1 { font-size: 2rem; }
      .hero-sub { font-size: var(--font-size-base); }
      .stats-grid { grid-template-columns: repeat(2, 1fr); gap: var(--space-4); }
      .features-grid { grid-template-columns: 1fr; }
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
  stats = {
    totalOS: 0,
    clientesAtivos: 0,
    equipamentos: 0,
    receita: 0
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
      this.stats.receita = ordensData
        .filter(o => (o.status === 'Pronto' || o.status === 'Entregue') && o.valorTotal)
        .reduce((acc, o) => acc + (o.valorTotal ?? 0), 0);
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