import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';
import { NotificacaoService } from '../../core/services/notificacao.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="header">
      <div class="container">
        <a class="logo" routerLink="/">Prime <span class="accent">Assistência</span></a>
        <nav class="nav">
          <a routerLink="/area-tecnico" class="nav-highlight">Área do Técnico</a>
          <a routerLink="/#servicos" fragment="servicos">Serviços</a>
          <a routerLink="/#contato" fragment="contato">Orçamento</a>
          <button class="nav-busca" (click)="irBusca()" title="Buscar (Ctrl+K)">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </button>
          <button class="nav-tema" (click)="alternarTema()" title="Alternar tema" aria-label="Alternar tema" [attr.aria-pressed]="theme.isEscuro()">
            <svg *ngIf="!theme.isEscuro()" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
            <svg *ngIf="theme.isEscuro()" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
          </button>
          <button class="nav-notificacoes" (click)="toggleNotificacoes()" title="Notificações" aria-label="Notificações">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
            @if (naoLidas > 0) {
              <span class="nav-notifica-badge">{{ naoLidas }}</span>
            }
          </button>
          @if (auth.getUser(); as user) {
            <div class="nav-user">
              <span class="nav-user-name">{{ user.nome }}</span>
              <button class="nav-logout" (click)="sair()" aria-label="Sair">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              </button>
            </div>
          } @else {
            <a routerLink="/login" class="nav-login">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
              Entrar
            </a>
          }
        </nav>
      </div>
    </header>

    @if (mostrarNotificacoes) {
      <div class="notificacoes-overlay" (click)="toggleNotificacoes()"></div>
      <div class="notificacoes-panel">
        <div class="notificacoes-header">
          <h3>Notificações</h3>
          <button class="btn-limpar" (click)="marcarTodasLidas($event)">Marcar todas como lidas</button>
        </div>
        <div class="notificacoes-lista">
          @if (notificacoes.length === 0) {
            <p class="vazio">Sem notificações.</p>
          } @else {
            @for (n of notificacoes; track n.id) {
              <div class="notificacao-item" [class.lida]="n.lida" (click)="marcarLida(n.id, $event)">
                <div class="notificacao-info">
                  <span class="notificacao-titulo">{{ n.titulo }}</span>
                  <span class="notificacao-texto">{{ n.texto }}</span>
                  <span class="notificacao-data">{{ n.data | slice:0:16 }}</span>
                </div>
                @if (!n.lida) {
                  <span class="notificacao-dot"></span>
                }
              </div>
            }
          }
        </div>
      </div>
    }
  `,
  styles: [`
    .header {
      position: fixed; top: 0; left: 0; right: 0;
      height: 72px;
      background: var(--header-bg);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-bottom: 1px solid var(--color-surface-border);
      display: flex; align-items: center;
      z-index: var(--z-sticky);
      transition: background var(--transition-base), border-color var(--transition-base);
    }
    .container {
      width: 100%; max-width: 1280px;
      margin: 0 auto; padding: 0 var(--space-6);
      display: flex; align-items: center;
      justify-content: space-between;
    }
    .logo { font-size: var(--font-size-lg); font-weight: var(--font-weight-bold); color: var(--color-text-primary); letter-spacing: -0.5px; }
    .accent { color: var(--color-primary); }
    .nav { display: flex; gap: var(--space-2); align-items: center; }
    .nav a {
      font-size: var(--font-size-sm); font-weight: var(--font-weight-medium); color: var(--color-text-tertiary);
      text-decoration: none; transition: color var(--transition-fast);
    }
    .nav a:hover { color: var(--color-text-primary); }
    .nav-highlight {
      padding: var(--space-2) var(--space-4); background: var(--color-primary); color: #fff !important;
      border-radius: var(--radius-md); font-weight: var(--font-weight-semibold);
    }
    .nav-highlight:hover { background: var(--color-primary-hover) !important; }
    .nav-btn, .nav-tema, .nav-busca, .nav-notificacoes {
      display: flex; align-items: center; justify-content: center;
      width: 40px; height: 40px; border-radius: var(--radius-md);
      background: var(--color-gray-100); border: 1px solid var(--color-gray-200);
      color: var(--color-text-tertiary); cursor: pointer;
      transition: all var(--transition-fast);
      position: relative;
    }
    .nav-btn:hover, .nav-tema:hover, .nav-busca:hover, .nav-notificacoes:hover { background: var(--color-gray-200); color: var(--color-text-primary); }
    .nav-notifica-badge {
      position: absolute; top: var(--space-1); right: var(--space-1);
      width: 16px; height: 16px; border-radius: var(--radius-full);
      background: var(--color-error); color: #fff; font-size: var(--font-size-xs); font-weight: var(--font-weight-bold);
      display: flex; align-items: center; justify-content: center;
    }
    .nav-user { display: flex; align-items: center; gap: var(--space-2); }
    .nav-user-name { font-size: var(--font-size-xs); color: var(--color-text-tertiary); font-weight: var(--font-weight-medium); }
    .nav-logout {
      display: flex; align-items: center; justify-content: center;
      width: 40px; height: 40px; border-radius: var(--radius-md);
      background: var(--color-gray-100); border: 1px solid var(--color-gray-200);
      color: var(--color-text-tertiary); cursor: pointer;
      transition: all var(--transition-fast);
    }
    .nav-logout:hover { background: var(--color-error-light); color: var(--color-error); border-color: var(--color-error-light); }
    .nav-login {
      display: inline-flex; align-items: center; gap: var(--space-2);
      padding: var(--space-2) var(--space-4); border: 1px solid var(--color-gray-300);
      border-radius: var(--radius-md); color: var(--color-text-tertiary) !important; font-weight: var(--font-weight-semibold);
      transition: all var(--transition-fast);
    }
    .nav-login:hover { border-color: var(--color-primary); color: var(--color-primary) !important; }

    .notificacoes-overlay {
      position: fixed; inset: 0; background: var(--color-overlay); z-index: var(--z-modal-backdrop);
    }
    .notificacoes-panel {
      position: fixed; top: 72px; right: var(--space-4); width: 360px; max-height: 480px;
      background: var(--card-bg); border: 1px solid var(--card-border); border-radius: var(--radius-lg);
      box-shadow: var(--shadow-xl); z-index: var(--z-modal); display: flex; flex-direction: column;
      animation: slide-down var(--transition-base) ease-out;
    }
    .notificacoes-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: var(--space-4); border-bottom: 1px solid var(--color-surface-border);
    }
    .notificacoes-header h3 { font-size: var(--font-size-sm); font-weight: var(--font-weight-semibold); color: var(--color-text-primary); margin: 0; }
    .btn-limpar {
      background: none; border: none; color: var(--color-primary); font-size: var(--font-size-xs);
      cursor: pointer; font-weight: var(--font-weight-semibold);
    }
    .btn-limpar:hover { text-decoration: underline; }
    .notificacoes-lista { overflow-y: auto; padding: var(--space-2); }
    .notificacao-item {
      display: flex; align-items: flex-start; gap: var(--space-3);
      padding: var(--space-3) var(--space-4); border-radius: var(--radius-md); cursor: pointer;
      transition: background var(--transition-fast);
    }
    .notificacao-item:hover { background: var(--color-gray-50); }
    .notificacao-item.lida { opacity: 0.6; }
    .notificacao-dot {
      width: var(--space-2); height: var(--space-2); border-radius: var(--radius-full); background: var(--color-primary);
      flex-shrink: 0; margin-top: var(--space-1);
    }
    .notificacao-info { flex: 1; }
    .notificacao-titulo { font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); color: var(--color-text-primary); display: block; }
    .notificacao-texto { font-size: var(--font-size-xs); color: var(--color-text-tertiary); display: block; margin-top: var(--space-1); line-height: var(--line-height-relaxed); }
    .notificacao-data { font-size: var(--font-size-xs); color: var(--color-text-tertiary); margin-top: var(--space-1); }
    .vazio { text-align: center; padding: var(--space-6); color: var(--color-text-tertiary); font-size: var(--font-size-sm); }
  `]
})
export class HeaderComponent {
  naoLidas = 0;
  notificacoes: any[] = [];
  mostrarNotificacoes = false;

  constructor(public auth: AuthService, public theme: ThemeService, private router: Router, public notificacao: NotificacaoService) {
    this.notificacao.notificacoes$.subscribe(n => {
      this.notificacoes = n;
      this.naoLidas = n.filter(x => !x.lida).length;
    });
  }

  sair() {
    this.auth.logout();
  }

  alternarTema() {
    this.theme.alternarTema();
  }

  irBusca() {
    this.router.navigate(['/busca']);
  }

  toggleNotificacoes() {
    this.mostrarNotificacoes = !this.mostrarNotificacoes;
  }

  marcarLida(id: number, event: Event) {
    event.stopPropagation();
    this.notificacao.marcarLida(id);
  }

  marcarTodasLidas(event: Event) {
    event.stopPropagation();
    this.notificacao.marcarTodasLidas();
    this.mostrarNotificacoes = false;
  }
}
