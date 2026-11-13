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
          <a href="#servicos">Serviços</a>
          <a>Orçamento</a>
          <a routerLink="/login">Gerenciamento</a>
          <button class="nav-busca" (click)="irBusca()" title="Buscar (Ctrl+K)">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </button>
          <button class="nav-tema" (click)="alternarTema()" title="Alternar tema">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
          </button>
          <button class="nav-notificacoes" (click)="toggleNotificacoes()" title="Notificações">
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
      background: rgba(11,17,32,.85);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-bottom: 1px solid var(--border);
      display: flex; align-items: center;
      z-index: 1000;
    }
    .container {
      width: 100%; max-width: 1280px;
      margin: 0 auto; padding: 0 24px;
      display: flex; align-items: center;
      justify-content: space-between;
    }
    .logo { font-size: 1.3rem; font-weight: 800; color: var(--text); letter-spacing: -.5px; }
    .accent { color: var(--primary); }
    .nav { display: flex; gap: 12px; align-items: center; }
    .nav a {
      font-size: .9rem; font-weight: 500; color: var(--text-muted);
      text-decoration: none; transition: color .2s;
    }
    .nav a:hover { color: var(--text); }
    .nav-highlight {
      padding: 6px 16px; background: var(--primary); color: #fff !important;
      border-radius: 8px; font-weight: 600;
    }
    .nav-highlight:hover { background: var(--primary-hover) !important; }
    .nav-btn, .nav-tema, .nav-busca, .nav-notificacoes {
      display: flex; align-items: center; justify-content: center;
      width: 34px; height: 34px; border-radius: 8px;
      background: transparent; border: 1px solid var(--border);
      color: var(--text-muted); cursor: pointer;
      transition: all .2s;
      position: relative;
    }
    .nav-btn:hover, .nav-tema:hover, .nav-busca:hover, .nav-notificacoes:hover { background: var(--surface-hover); color: var(--text); }
    .nav-notifica-badge {
      position: absolute; top: 2px; right: 2px;
      width: 16px; height: 16px; border-radius: 50%;
      background: var(--danger); color: #fff; font-size: .65rem; font-weight: 700;
      display: flex; align-items: center; justify-content: center;
    }
    .nav-user { display: flex; align-items: center; gap: 8px; }
    .nav-user-name { font-size: .82rem; color: var(--text-muted); font-weight: 500; }
    .nav-logout {
      display: flex; align-items: center; justify-content: center;
      width: 34px; height: 34px; border-radius: 8px;
      background: transparent; border: 1px solid var(--border);
      color: var(--text-muted); cursor: pointer;
      transition: all .2s;
    }
    .nav-logout:hover { background: rgba(239,68,68,.1); color: #f87171; border-color: rgba(239,68,68,.2); }
    .nav-login {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 7px 16px; border: 1px solid var(--border);
      border-radius: 8px; color: var(--text-muted) !important; font-weight: 600;
      transition: all .2s;
    }
    .nav-login:hover { border-color: var(--primary); color: var(--primary) !important; }

    .notificacoes-overlay {
      position: fixed; inset: 0; background: rgba(0,0,0,.3); z-index: 950;
    }
    .notificacoes-panel {
      position: fixed; top: 72px; right: 24px; width: 360px; max-height: 480px;
      background: var(--surface); border: 1px solid var(--border); border-radius: 12px;
      box-shadow: var(--shadow-xl); z-index: 960; display: flex; flex-direction: column;
    }
    .notificacoes-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 16px 20px; border-bottom: 1px solid var(--border);
    }
    .notificacoes-header h3 { font-size: 1rem; font-weight: 700; color: var(--text); margin: 0; }
    .btn-limpar {
      background: none; border: none; color: var(--primary); font-size: .8rem;
      cursor: pointer; font-weight: 600;
    }
    .btn-limpar:hover { text-decoration: underline; }
    .notificacoes-lista { overflow-y: auto; padding: 8px; }
    .notificacao-item {
      display: flex; align-items: flex-start; gap: 10px;
      padding: 12px 16px; border-radius: 8px; cursor: pointer;
      transition: background .15s;
    }
    .notificacao-item:hover { background: var(--surface-hover); }
    .notificacao-item.lida { opacity: 0.6; }
    .notificacao-dot {
      width: 8px; height: 8px; border-radius: 50%; background: var(--primary);
      flex-shrink: 0; margin-top: 4px;
    }
    .notificacao-info { flex: 1; }
    .notificacao-titulo { font-size: .88rem; font-weight: 700; color: var(--text); display: block; }
    .notificacao-texto { font-size: .8rem; color: var(--text-muted); display: block; margin-top: 2px; line-height: 1.4; }
    .notificacao-data { font-size: .7rem; color: var(--text-dim); margin-top: 4px; }
    .vazio { text-align: center; padding: 32px; color: var(--text-muted); font-size: .88rem; }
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
