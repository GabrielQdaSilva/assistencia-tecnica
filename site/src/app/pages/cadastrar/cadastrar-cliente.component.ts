import { Component, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ClientesService } from '../../core/services/clientes.service';
import { Cliente } from '../../core/types/types';

@Component({
  selector: 'app-cadastrar-cliente',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page-card form-card">
      <h2>Cadastrar Cliente</h2>
      <form>
        <div class="field">
          <label>Nome</label>
          <input [(ngModel)]="item.nome" name="nome" placeholder="Nome completo" required />
        </div>
        <div class="field">
          <label>Tipo</label>
          <select [(ngModel)]="item.tipo" name="tipo" class="inp">
            <option value="PF">Pessoa Física</option>
            <option value="PJ">Pessoa Jurídica</option>
          </select>
        </div>
        <div class="field">
          <label>Email</label>
          <input [(ngModel)]="item.email" name="email" placeholder="email@exemplo.com" type="email" />
        </div>
        <div class="field">
          <label>Telefone</label>
          <input [(ngModel)]="item.telefone" name="telefone" placeholder="(11) 99999-9999" type="tel" />
        </div>
        <div class="field">
          <label>Endereço</label>
          <input [(ngModel)]="item.endereco" name="endereco" placeholder="Rua, número, bairro" />
        </div>
        @if (erro) {
          <div class="erro-msg">{{ erro }}</div>
        }
        <button class="btn-primary btn-block" [disabled]="loading" (click)="submeter()">
          @if (loading) { Salvando... } @else { Cadastrar }
        </button>
      </form>
    </div>
  `,
  styles: [`
    .form-card { max-width: 480px; margin: 0 auto; }
    h2 { color: var(--color-text-primary); font-size: var(--font-size-xl); font-weight: var(--font-weight-bold); margin-bottom: var(--space-4); }
    .field { margin-bottom: var(--space-3); }
    .field label { display: block; margin-bottom: var(--space-1); font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); color: var(--color-text-tertiary); }
    .field input, .field select { width: 100%; padding: var(--space-3); font-size: var(--font-size-sm); border: 1px solid var(--color-gray-300); border-radius: var(--radius-md); background: var(--color-white); color: var(--color-text-primary); transition: all var(--transition-fast); }
    .field input::placeholder { color: var(--color-text-tertiary); opacity: 0.6; }
    .field input:focus, .field select:focus { border-color: var(--color-primary); outline: none; box-shadow: var(--focus-ring); background-color: var(--color-gray-50); }
    .inp { width: 100%; }
    .btn-block { width: 100%; justify-content: center; padding: var(--space-3); margin-top: var(--space-2); font-size: var(--font-size-sm); }
    .btn-block:disabled { opacity: 0.6; cursor: not-allowed; }
    .erro-msg { color: var(--color-error); font-size: var(--font-size-xs); margin-bottom: var(--space-3); padding: var(--space-2) var(--space-3); background: var(--color-error-light); border-radius: var(--radius-md); text-align: center; }
  `]
})
export class CadastrarClienteComponent implements OnDestroy {
  private destroy$ = new Subject<void>();
  item: Cliente = { tipo: 'PF', ativo: true } as Cliente;
  loading = false;
  erro = '';
  constructor(private service: ClientesService, private router: Router) {}
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
  submeter() {
    if (!this.item.nome) { this.erro = 'Nome é obrigatório.'; return; }
    if (this.item.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.item.email)) { this.erro = 'Email inválido.'; return; }
    this.loading = true;
    this.erro = '';
    this.service.incluir({ ...this.item, ativo: true }).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => this.router.navigate(['/clientes'], { queryParams: { _t: Date.now() } }),
      error: () => { this.erro = 'Erro ao cadastrar. Verifique a conexão.'; this.loading = false; }
    });
  }
}
