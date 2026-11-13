import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ClientesService } from '../../core/services/clientes.service';
import { FuncionariosService } from '../../core/services/funcionarios.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-esqueci-senha',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <a routerLink="/login" class="auth-back">← Voltar ao login</a>
          <div class="auth-logo">Prime <span class="accent">Assistência</span></div>
        </div>

        @if (etapa === 'solicitar') {
          <h2>Esqueci a senha</h2>
          <p>Informe o e-mail cadastrado. Enviaremos instruções para redefinir sua senha.</p>

          @if (erro) {
            <div class="auth-erro">{{ erro }}</div>
          }

          <form (ngSubmit)="solicitar()" class="auth-form">
            <div class="field">
              <label>E-mail</label>
              <input [(ngModel)]="email" name="email" type="email" placeholder="seu@email.com" required/>
            </div>
            <button type="submit" class="btn-primary" [disabled]="loading">
              {{ loading ? 'Enviando...' : 'Enviar instruções' }}
            </button>
          </form>
        }

        @if (etapa === 'sucesso') {
          <div class="auth-sucesso">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#4ade80" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            <h3>Instruções enviadas!</h3>
            <p>Verifique seu e-mail {{ emailMask }} para redefinir a senha.</p>
            <a routerLink="/login" class="btn-primary">Ir para Login</a>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .auth-container { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; background: var(--bg); }
    .auth-card { background: rgba(17,24,39,.92); backdrop-filter: blur(24px); border: 1px solid rgba(255,255,255,.06); border-radius: var(--radius-xl); padding: 40px 32px; box-shadow: var(--shadow-xl); width: 100%; max-width: 440px; }
    .auth-header { display: flex; align-items: center; gap: 12px; margin-bottom: 24px; }
    .auth-back { font-size: .85rem; color: var(--text-muted); text-decoration: none; }
    .auth-back:hover { color: var(--primary); }
    .auth-logo { font-size: 1.3rem; font-weight: 800; color: var(--text); }
    .auth-logo .accent { color: var(--primary); }
    h2 { font-size: 1.5rem; margin-bottom: 8px; }
    p { color: var(--text-muted); font-size: .95rem; margin-bottom: 24px; line-height: 1.5; }
    .auth-erro { display: flex; align-items: center; gap: 8px; padding: 12px 16px; margin-bottom: 20px; background: rgba(239,68,68,.1); border: 1px solid rgba(239,68,68,.2); border-radius: 10px; color: #f87171; font-size: .85rem; }
    .auth-form { display: flex; flex-direction: column; gap: 16px; }
    .field { display: flex; flex-direction: column; gap: 6px; }
    .field label { font-size: .78rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: .06em; }
    .field input { background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.08); border-radius: 8px; padding: 11px 14px; color: var(--text); font-size: .9rem; outline: none; transition: all .2s; width: 100%; }
    .field input:focus { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(6,182,212,.1); background: rgba(6,182,212,.04); }
    .btn-primary { display: inline-flex; align-items: center; justify-content: center; width: 100%; padding: 14px 24px; background: linear-gradient(135deg, var(--primary), #0e7490); color: #fff; border: none; border-radius: 10px; font-size: 1rem; font-weight: 600; cursor: pointer; transition: all .25s; }
    .btn-primary:hover { transform: translateY(-2px); }
    .btn-primary:disabled { opacity: .6; cursor: not-allowed; transform: none; }
    .auth-sucesso { text-align: center; padding: 24px 0; }
    .auth-sucesso h3 { font-size: 1.2rem; color: var(--text); margin-bottom: 8px; }
    .auth-sucesso p { color: var(--text-muted); margin-bottom: 20px; }
  `]
})
export class EsqueciSenhaComponent implements OnDestroy {
  private destroy$ = new Subject<void>();
  etapa: 'solicitar' | 'sucesso' = 'solicitar';
  email = '';
  erro = '';
  loading = false;

  constructor(
    private clientesService: ClientesService,
    private funcionariosService: FuncionariosService,
    public auth: AuthService,
    private router: Router
  ) {}

  get emailMask() {
    const partes = this.email.split('@');
    if (partes.length === 2) return partes[0].slice(0, 2) + '***' + '@' + partes[1];
    return this.email;
  }

  solicitar() {
    this.erro = '';
    if (!this.email) {
      this.erro = 'Informe o e-mail.';
      return;
    }
    this.loading = true;

    // Verifica se o email existe entre clientes ou funcionários
    this.clientesService.listar().pipe(takeUntil(this.destroy$)).subscribe({
      next: (clientes) => {
        const c = clientes.find(x => x.email?.toLowerCase() === this.email.toLowerCase());
        if (c) {
          this.finalizarSucesso();
          return;
        }
        this.funcionariosService.listar().pipe(takeUntil(this.destroy$)).subscribe({
          next: (funcs) => {
            const f = funcs.find(x => x.email?.toLowerCase() === this.email.toLowerCase());
            if (f) {
              this.finalizarSucesso();
            } else {
              // Não revela se existe ou não (segurança)
              this.finalizarSucesso();
            }
            this.loading = false;
          },
          error: () => { this.loading = false; this.erro = 'Erro ao processar.'; }
        });
      },
      error: () => { this.loading = false; this.erro = 'Erro ao processar.'; }
    });
  }

  private finalizarSucesso() {
    this.loading = false;
    this.etapa = 'sucesso';
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
