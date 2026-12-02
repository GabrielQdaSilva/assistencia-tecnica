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
    .auth-container { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: var(--space-4); background: var(--color-gray-50); }
    .auth-card { background: var(--color-white); border: 1px solid var(--color-surface-border); border-radius: var(--radius-xl); padding: var(--space-6) var(--space-5); box-shadow: var(--shadow-xl); width: 100%; max-width: 440px; }
    .auth-header { display: flex; align-items: center; gap: var(--space-3); margin-bottom: var(--space-4); }
    .auth-back { font-size: var(--font-size-sm); color: var(--color-text-tertiary); text-decoration: none; }
    .auth-back:hover { color: var(--color-primary); }
    .auth-logo { font-size: var(--font-size-2xl); font-weight: var(--font-weight-bold); color: var(--color-text-primary); }
    .auth-logo .accent { color: var(--color-primary); }
    h2 { font-size: var(--font-size-2xl); font-weight: var(--font-weight-bold); color: var(--color-text-primary); margin-bottom: var(--space-2); }
    p { color: var(--color-text-tertiary); font-size: var(--font-size-sm); margin-bottom: var(--space-4); line-height: var(--line-height-relaxed); }
    .auth-erro { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2) var(--space-4); margin-bottom: var(--space-3); background: var(--color-error-light); border: 1px solid rgba(255,59,48,0.2); border-radius: var(--radius-md); color: var(--color-error); font-size: var(--font-size-xs); }
    .auth-form { display: flex; flex-direction: column; gap: var(--space-3); }
    .field { display: flex; flex-direction: column; gap: var(--space-1); }
    .field label { font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); color: var(--color-text-tertiary); text-transform: uppercase; letter-spacing: 0.05em; }
    .field input { background: var(--color-white); border: 1px solid var(--color-gray-300); border-radius: var(--radius-md); padding: var(--space-3); color: var(--color-text-primary); font-size: var(--font-size-sm); outline: none; transition: all var(--transition-fast); width: 100%; }
    .field input:focus { border-color: var(--color-primary); box-shadow: var(--focus-ring); background-color: var(--color-gray-50); }
    .btn-primary { display: inline-flex; align-items: center; justify-content: center; width: 100%; padding: var(--space-3) var(--space-6); background: var(--color-primary); color: #fff; border: none; border-radius: var(--radius-lg); font-size: var(--font-size-base); font-weight: var(--font-weight-semibold); cursor: pointer; transition: all var(--transition-base); font-family: inherit; }
    .btn-primary:hover { transform: translateY(-1px); }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
    .auth-sucesso { text-align: center; padding: var(--space-5) 0; }
    .auth-sucesso h3 { font-size: var(--font-size-lg); color: var(--color-text-primary); margin-bottom: var(--space-2); }
    .auth-sucesso p { color: var(--color-text-tertiary); margin-bottom: var(--space-4); }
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
        const c = clientes.data.find(x => x.email?.toLowerCase() === this.email.toLowerCase());
        if (c) {
          this.finalizarSucesso();
          return;
        }
        this.funcionariosService.listar().pipe(takeUntil(this.destroy$)).subscribe({
          next: (funcs) => {
            const f = funcs.data.find(x => x.email?.toLowerCase() === this.email.toLowerCase());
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
