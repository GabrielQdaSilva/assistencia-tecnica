import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="login-page">
      <div class="login-bg"></div>
      <div class="login-container">
        <div class="login-card">
          <div class="login-header">
            <div class="login-brand">
              <div class="brand-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="1.5">
                  <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
                </svg>
              </div>
              <div class="brand-text">
                <span class="brand-name">Prime</span>
                <span class="brand-accent">Assistência</span>
              </div>
            </div>
            <p class="login-sub">{{ papel === 'funcionario' ? 'Acesse o painel técnico para gerenciar ordens de serviço' : 'Acompanhe seus pedidos, converse conosco e abra chamados' }}</p>
          </div>

          <!-- Role Selector -->
          <div class="papel-switch">
            <button class="papel-btn" [class.active]="papel === 'funcionario'" (click)="papel = 'funcionario'">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              Técnico
            </button>
            <button class="papel-btn" [class.active]="papel === 'cliente'" (click)="papel = 'cliente'">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              Cliente
            </button>
          </div>

          @if (erro) {
            <div class="login-erro">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
              {{ erro }}
            </div>
          }

          <form (ngSubmit)="entrar()" class="login-form">
            <div class="field">
              <label for="email">E-mail</label>
              <div class="field-input">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                <input id="email" type="email" [(ngModel)]="email" name="email" placeholder="seu@email.com" required autocomplete="email" autofocus/>
              </div>
            </div>
            <div class="field">
              <label for="senha">Senha</label>
              <div class="field-input">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                <input id="senha" type="password" [(ngModel)]="senha" name="senha" placeholder="••••••••" required/>
              </div>
            </div>
            <button type="submit" class="btn-login" [disabled]="loading">
              @if (loading) {
                <span class="spinner"></span>
                Entrando...
              } @else {
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
                Entrar
              }
            </button>
          </form>

          <div class="login-footer">
            <a routerLink="/">← Voltar ao site</a>
            @if (papel === 'cliente') {
              <span class="sep">·</span>
              <a routerLink="/cadastro">Criar conta</a>
            }
            <span class="sep">·</span>
            <a routerLink="/esqueci-senha">Esqueci minha senha</a>
          </div>

          @if (papel === 'cliente') {
            <div class="login-info">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
              Ao entrar, você acompanha o status dos pedidos, conversa com técnicos e abre chamados.
            </div>
          }

          @if (attemptsRestantes < 5 && attemptsRestantes > 0) {
            <div class="login-info login-info-warn">
              Tentativas restantes: {{ attemptsRestantes }}
            </div>
          }
          @if (attemptsRestantes === 0) {
            <div class="login-erro">
              Muitas tentativas. Aguarde 1 minuto.
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      overflow: hidden;
      background: var(--color-gray-50);
    }
    .login-bg {
      position: fixed;
      inset: 0;
      background:
        radial-gradient(ellipse at 20% 40%, rgba(10, 132, 255, 0.10) 0%, transparent 50%),
        radial-gradient(ellipse at 80% 20%, rgba(94, 92, 230, 0.08) 0%, transparent 50%);
      pointer-events: none;
      z-index: 0;
    }
    .login-container {
      position: relative;
      z-index: 1;
      width: 100%;
      max-width: 420px;
      padding: var(--space-6);
    }
    .login-card {
      background: var(--card-bg);
      backdrop-filter: blur(24px);
      -webkit-backdrop-filter: blur(24px);
      border: 1px solid var(--card-border);
      border-radius: var(--radius-2xl);
      padding: var(--space-10) var(--space-8);
      box-shadow: var(--shadow-2xl);
      animation: card-in var(--transition-slow) cubic-bezier(0.34, 1.3, 0.64, 1) both;
    }
    @keyframes card-in {
      from { opacity: 0; transform: translateY(18px) scale(.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .login-header { text-align: center; margin-bottom: var(--space-6); }
    .login-brand {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      margin-bottom: var(--space-3);
    }
    .brand-icon {
      width: 44px;
      height: 44px;
      border-radius: var(--radius-lg);
      background: var(--color-primary-light);
      color: var(--color-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 12px rgba(10, 132, 255, 0.2);
    }
    .brand-text { text-align: left; }
    .brand-name {
      font-size: var(--font-size-xl);
      font-weight: var(--font-weight-bold);
      color: var(--color-text-primary);
      display: block;
      letter-spacing: var(--letter-spacing-tight);
    }
    .brand-accent {
      color: var(--color-primary);
      font-weight: var(--font-weight-bold);
    }
    .login-sub {
      font-size: var(--font-size-sm);
      color: var(--color-text-secondary);
      line-height: var(--line-height-relaxed);
    }

    .papel-switch {
      display: flex;
      gap: var(--space-2);
      margin-bottom: var(--space-6);
      background: var(--color-gray-100);
      border-radius: var(--radius-lg);
      padding: var(--space-1);
    }
    .papel-btn {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--space-2);
      padding: var(--space-3);
      border-radius: var(--radius-md);
      border: none;
      background: transparent;
      color: var(--color-text-tertiary);
      font-size: var(--font-size-sm);
      font-weight: var(--font-weight-medium);
      cursor: pointer;
      transition: all var(--transition-fast);
    }
    .papel-btn:hover { color: var(--color-text-primary); background: var(--color-gray-200); }
    .papel-btn.active { background: var(--color-primary); color: var(--color-white); }
    .papel-btn svg { flex-shrink: 0; }

    .login-erro {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-3) var(--space-4);
      margin-bottom: var(--space-4);
      background: var(--color-error-light);
      border: 1px solid rgba(255, 59, 48, 0.2);
      border-radius: var(--radius-md);
      color: var(--color-error);
      font-size: var(--font-size-sm);
    }

    .login-form { display: flex; flex-direction: column; gap: var(--space-4); }
    .field { display: flex; flex-direction: column; gap: var(--space-2); }
    .field label {
      font-size: var(--font-size-xs);
      font-weight: var(--font-weight-semibold);
      color: var(--color-text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .field-input {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      background: var(--input-bg);
      border: 1px solid var(--input-border);
      border-radius: var(--radius-md);
      padding: 0 var(--space-3);
      transition: all var(--transition-fast);
    }
    .field-input:focus-within {
      border-color: var(--color-primary);
      box-shadow: var(--focus-ring);
      background: var(--card-bg);
    }
    .field-input svg { color: var(--color-text-tertiary); flex-shrink: 0; }
    .field-input input {
      flex: 1;
      background: transparent;
      border: none;
      outline: none;
      padding: var(--space-3) 0;
      color: var(--color-text-primary);
      font-size: var(--font-size-base);
    }
    .field-input input::placeholder { color: var(--color-text-tertiary); opacity: 0.6; }

    .btn-login {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--space-2);
      width: 100%;
      padding: var(--space-3) var(--space-6);
      margin-top: var(--space-2);
      background: var(--color-primary);
      color: #fff;
      border: none;
      border-radius: var(--radius-md);
      font-size: var(--font-size-base);
      font-weight: var(--font-weight-semibold);
      cursor: pointer;
      transition: all var(--transition-fast);
      box-shadow: 0 4px 12px rgba(10, 132, 255, 0.25);
    }
    .btn-login:hover:not(:disabled) {
      background: var(--color-primary-hover);
      box-shadow: 0 6px 16px rgba(10, 132, 255, 0.35);
      transform: translateY(-1px);
    }
    .btn-login:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

    .spinner {
      width: 18px;
      height: 18px;
      border: 2px solid rgba(255,255,255,0.3);
      border-top-color: #fff;
      border-radius: var(--radius-full);
      animation: spin 0.6s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    .login-footer {
      text-align: center;
      margin-top: var(--space-6);
    }
    .login-footer a {
      color: var(--color-text-tertiary);
      font-size: var(--font-size-sm);
      text-decoration: none;
      transition: color var(--transition-fast);
    }
    .login-footer a:hover { color: var(--color-primary); }
    .sep { color: var(--color-gray-400); margin: 0 var(--space-2); }

    .login-info-warn {
      background: rgba(255, 159, 10, 0.08);
      border-color: rgba(255, 159, 10, 0.2);
      color: var(--color-warning);
    }
    .login-info {
      display: flex;
      align-items: flex-start;
      gap: var(--space-3);
      margin-top: var(--space-4);
      padding: var(--space-3) var(--space-4);
      background: var(--color-primary-light);
      border: 1px solid rgba(10, 132, 255, 0.2);
      border-radius: var(--radius-md);
      font-size: var(--font-size-xs);
      color: var(--color-text-secondary);
      line-height: var(--line-height-relaxed);
    }
    .login-info svg { flex-shrink: 0; margin-top: 2px; color: var(--color-primary); }
  `]
})
export class LoginComponent implements OnDestroy {
  private destroy$ = new Subject<void>();
  papel: 'funcionario' | 'cliente' = 'funcionario';
  email = '';
  senha = '';
  erro = '';
  loading = false;
  attemptsRestantes = 5;

  constructor(
    public auth: AuthService,
    private router: Router
  ) {
    this.attemptsRestantes = this.auth.getAttemptsRestantes();
  }

  entrar() {
    if (!this.email || !this.senha) {
      this.erro = 'Preencha e-mail e senha.';
      return;
    }
    this.loading = true;
    this.erro = '';

    const obs = this.papel === 'funcionario'
      ? this.auth.loginFuncionario(this.email, this.senha)
      : this.auth.loginCliente(this.email, this.senha);

    obs.pipe(takeUntil(this.destroy$)).subscribe({
      next: user => {
        this.loading = false;
        if (user) {
          const destino = user.papel === 'gerente' ? '/area-gerente' : user.papel === 'funcionario' ? '/area-tecnico' : '/minha-conta';
          this.router.navigate([destino]);
        } else {
          this.erro = 'E-mail ou senha incorretos.';
          this.attemptsRestantes = this.auth.getAttemptsRestantes();
        }
      },
      error: () => {
        this.loading = false;
        this.erro = 'Erro ao conectar. Verifique o servidor.';
      }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}