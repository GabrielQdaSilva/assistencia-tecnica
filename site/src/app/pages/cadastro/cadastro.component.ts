import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ClientesService } from '../../core/services/clientes.service';

@Component({
  selector: 'app-cadastro',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="cadastro-page">
      <div class="cadastro-bg"></div>
      <div class="cadastro-container">
        <div class="cadastro-card">
          <div class="cadastro-header">
            <a routerLink="/" class="cadastro-brand">
              <div class="brand-icon">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="1.5">
                  <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
                </svg>
              </div>
              <div class="brand-text">
                <span class="brand-name">Prime</span>
                <span class="brand-accent">Assistência</span>
              </div>
            </a>
            <h2 class="cadastro-title">Criar conta</h2>
            <p class="cadastro-sub">Preencha seus dados para acompanhar ordens de serviço</p>
          </div>

          @if (sucesso) {
            <div class="cadastro-sucesso animate-scale-in">
              <div class="success-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#34c759" stroke-width="2.5">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                  <polyline points="22 4 12 14.01 9 11.01"/>
                </svg>
              </div>
              <h3>Conta criada com sucesso!</h3>
              <p>Você já pode fazer login.</p>
              <a routerLink="/login" class="btn-cadastro btn-primary">Ir para Login</a>
            </div>
          } @else {
            @if (erro) {
              <div class="cadastro-erro animate-fade-in">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                {{ erro }}
              </div>
            }

            <form (ngSubmit)="cadastrar()" class="cadastro-form animate-slide-up">
              <div class="form-grid">
                <div class="field">
                  <label>Nome completo</label>
                  <input [(ngModel)]="form.nome" name="nome" placeholder="Seu nome" required/>
                </div>
                <div class="field">
                  <label>E-mail</label>
                  <input [(ngModel)]="form.email" name="email" type="email" placeholder="seu@email.com" required/>
                </div>
                <div class="field full">
                  <label>Telefone</label>
                  <input [(ngModel)]="form.telefone" name="telefone" placeholder="(11) 99999-9999"/>
                </div>
                <div class="field">
                  <label>CPF/CNPJ</label>
                  <input [(ngModel)]="form.cpfCnpj" name="cpfCnpj" placeholder="123.456.789-00"/>
                </div>
                <div class="field">
                  <label>Tipo</label>
                  <select [(ngModel)]="form.tipo" name="tipo">
                    <option value="PF">Pessoa Física</option>
                    <option value="PJ">Pessoa Jurídica</option>
                  </select>
                </div>
                <div class="field">
                  <label>Senha</label>
                  <input [(ngModel)]="form.senha" name="senha" type="password" placeholder="Mínimo 4 caracteres" required/>
                </div>
                <div class="field">
                  <label>Confirmar senha</label>
                  <input [(ngModel)]="confirmarSenha" name="confirmarSenha" type="password" placeholder="Repita a senha" required/>
                </div>
              </div>
              <button type="submit" class="btn-cadastro btn-primary btn-full" [disabled]="loading">
                {{ loading ? 'Cadastrando...' : 'Criar Conta' }}
              </button>
            </form>

            <div class="cadastro-footer">
              Já tem conta? <a routerLink="/login">Faça login</a>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .cadastro-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--color-gray-50);
      position: relative;
      overflow: hidden;
    }
    .cadastro-bg {
      position: fixed;
      inset: 0;
      background:
        radial-gradient(ellipse at 20% 40%, rgba(10, 132, 255, 0.08) 0%, transparent 50%),
        radial-gradient(ellipse at 80% 20%, rgba(94, 92, 230, 0.06) 0%, transparent 50%);
      pointer-events: none;
    }
    .cadastro-container {
      position: relative;
      z-index: 1;
      width: 100%;
      max-width: 480px;
      padding: var(--space-6);
    }
    .cadastro-card {
      background: var(--color-white);
      border: 1px solid var(--color-gray-200);
      border-radius: var(--radius-2xl);
      padding: var(--space-10) var(--space-8);
      box-shadow: var(--shadow-lg);
    }
    .cadastro-header { text-align: center; margin-bottom: var(--space-6); }
    .cadastro-brand {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      margin-bottom: var(--space-3);
      text-decoration: none;
    }
    .brand-icon {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-lg);
      background: var(--color-primary-light);
      color: var(--color-primary);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .brand-text { text-align: left; }
    .brand-name {
      font-size: var(--font-size-xl);
      font-weight: var(--font-weight-bold);
      color: var(--color-text-primary);
      display: block;
      letter-spacing: var(--letter-spacing-tight);
    }
    .brand-accent { color: var(--color-primary); font-weight: var(--font-weight-bold); }
    .cadastro-title {
      font-size: var(--font-size-2xl);
      font-weight: var(--font-weight-bold);
      color: var(--color-text-primary);
      margin: var(--space-2) 0 var(--space-2);
      letter-spacing: var(--letter-spacing-tight);
    }
    .cadastro-sub {
      font-size: var(--font-size-sm);
      color: var(--color-text-secondary);
    }

    .cadastro-erro {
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
    .cadastro-sucesso {
      text-align: center;
      padding: var(--space-8) 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-4);
    }
    .success-icon {
      width: 64px;
      height: 64px;
      border-radius: var(--radius-full);
      background: rgba(52, 199, 89, 0.1);
      color: #34c759;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .cadastro-sucesso h3 {
      font-size: var(--font-size-xl);
      font-weight: var(--font-weight-semibold);
      color: var(--color-text-primary);
    }
    .cadastro-sucesso p { color: var(--color-text-secondary); }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--space-4);
    }
    .field.full { grid-column: 1 / -1; }
    @media (max-width: 500px) { .form-grid { grid-template-columns: 1fr; } }
    .field { display: flex; flex-direction: column; gap: var(--space-2); }
    .field label {
      font-size: var(--font-size-xs);
      font-weight: var(--font-weight-semibold);
      color: var(--color-text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .field input, .field select {
      background: var(--color-gray-50);
      border: 1px solid var(--color-gray-300);
      border-radius: var(--radius-md);
      padding: var(--space-3);
      color: var(--color-text-primary);
      font-size: var(--font-size-base);
      outline: none;
      transition: all var(--transition-fast);
    }
    .field input:focus, .field select:focus {
      border-color: var(--color-primary);
      box-shadow: var(--focus-ring);
      background: var(--color-white);
    }
    .field input::placeholder { color: var(--color-text-tertiary); opacity: 0.6; }

    .btn-cadastro {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--space-2);
      width: 100%;
      padding: var(--space-3) var(--space-6);
      margin-top: var(--space-4);
      background: var(--color-primary);
      color: #fff;
      border: none;
      border-radius: var(--radius-md);
      font-size: var(--font-size-base);
      font-weight: var(--font-weight-semibold);
      cursor: pointer;
      transition: all var(--transition-fast);
      box-shadow: 0 4px 12px rgba(10, 132, 255, 0.25);
      text-decoration: none;
    }
    .btn-cadastro:hover:not(:disabled) {
      background: var(--color-primary-hover);
      box-shadow: 0 6px 16px rgba(10, 132, 255, 0.35);
      transform: translateY(-1px);
    }
    .btn-cadastro:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
    .btn-primary { background: var(--color-primary); color: #fff; }

    .cadastro-footer {
      text-align: center;
      margin-top: var(--space-6);
      font-size: var(--font-size-sm);
      color: var(--color-text-secondary);
    }
    .cadastro-footer a {
      color: var(--color-primary);
      text-decoration: none;
      font-weight: var(--font-weight-semibold);
    }
    .cadastro-footer a:hover { text-decoration: underline; }
  `]
})
export class CadastroComponent implements OnDestroy {
  private destroy$ = new Subject<void>();
  form = { nome: '', email: '', telefone: '', cpfCnpj: '', tipo: 'PF', senha: '' };
  confirmarSenha = '';
  erro = '';
  sucesso = false;
  loading = false;

  constructor(private clientesService: ClientesService, private router: Router) {}

  cadastrar() {
    this.erro = '';
    if (!this.form.nome || !this.form.email || !this.form.senha) {
      this.erro = 'Preencha nome, e-mail e senha.';
      return;
    }
    if (this.form.senha.length < 4) {
      this.erro = 'Senha deve ter no mínimo 4 caracteres.';
      return;
    }
    if (this.form.senha !== this.confirmarSenha) {
      this.erro = 'Senhas não conferem.';
      return;
    }
    this.loading = true;
    this.clientesService.incluir(this.form as unknown as import('../../core/types/api').CreateClienteRequest).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => { this.sucesso = true; this.loading = false; },
      error: () => { this.erro = 'Erro ao cadastrar. Verifique o servidor.'; this.loading = false; }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}