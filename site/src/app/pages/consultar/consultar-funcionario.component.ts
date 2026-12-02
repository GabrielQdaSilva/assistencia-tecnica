import { Component, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { FuncionariosService } from '../../core/services/funcionarios.service';
import { Funcionario } from '../../core/types/api';

@Component({
  selector: 'app-consultar-funcionario',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page-card form-card">
      <h2>Consultar Funcionário</h2>
      <form (ngSubmit)="buscar()" class="consulta-form">
        <div class="field">
          <label>ID do Funcionário</label>
          <input type="number" [(ngModel)]="idBusca" name="idBusca" placeholder="Digite o ID" required />
        </div>
        <button type="submit" class="btn-primary btn-block" [disabled]="loading">Buscar</button>
      </form>
      @if (loading) {
        <div class="loading-msg">Buscando...</div>
      }
      @if (encontrado) {
        <div class="result-card">
          <h3>Dados do Funcionário</h3>
          <div class="result-grid">
            <div class="result-item"><span class="result-label">ID</span><span class="result-value">{{ encontrado.id }}</span></div>
            <div class="result-item"><span class="result-label">Nome</span><span class="result-value">{{ encontrado.nome }}</span></div>
            <div class="result-item"><span class="result-label">Cargo</span><span class="result-value">{{ encontrado.cargo }}</span></div>
            <div class="result-item"><span class="result-label">Telefone</span><span class="result-value">{{ encontrado.telefone }}</span></div>
            <div class="result-item"><span class="result-label">Email</span><span class="result-value">{{ encontrado.email }}</span></div>
          </div>
        </div>
      }
      @if (erro) {
        <div class="consulta-erro">{{ erro }}</div>
      }
    </div>
  `,
  styles: [`
    .form-card { max-width: 480px; margin: 0 auto; }
    h2 { color: var(--color-text-primary); font-size: var(--font-size-xl); font-weight: var(--font-weight-bold); margin-bottom: var(--space-4); }
    .consulta-form .field { margin-bottom: var(--space-3); }
    .consulta-form .field label { display: block; margin-bottom: var(--space-1); font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); color: var(--color-text-tertiary); }
    .consulta-form .field input { width: 100%; padding: var(--space-3); font-size: var(--font-size-sm); border: 1px solid var(--color-gray-300); border-radius: var(--radius-md); background: var(--color-white); color: var(--color-text-primary); transition: all var(--transition-fast); }
    .consulta-form .field input:focus { border-color: var(--color-primary); outline: none; box-shadow: var(--focus-ring); background-color: var(--color-gray-50); }
    .btn-block { width: 100%; justify-content: center; padding: var(--space-3); font-size: var(--font-size-sm); }
    .btn-block:disabled { opacity: 0.6; cursor: not-allowed; }
    .result-card { margin-top: var(--space-4); padding: var(--space-4); background: var(--color-primary-light); border: 1px solid rgba(10,132,255,0.15); border-radius: var(--radius-md); }
    .result-card h3 { color: var(--color-text-primary); font-size: var(--font-size-sm); font-weight: var(--font-weight-semibold); margin-bottom: var(--space-3); }
    .result-grid { display: grid; gap: var(--space-2); }
    .result-item { display: flex; justify-content: space-between; padding: var(--space-1) 0; border-bottom: 1px solid var(--color-surface-border); }
    .result-item:last-child { border-bottom: none; }
    .result-label { color: var(--color-text-tertiary); font-size: var(--font-size-xs); }
    .result-value { color: var(--color-text-primary); font-size: var(--font-size-sm); font-weight: var(--font-weight-medium); }
    .consulta-erro { margin-top: var(--space-3); padding: var(--space-3); background: var(--color-error-light); border: 1px solid rgba(255,59,48,0.25); border-radius: var(--radius-md); color: var(--color-error); font-size: var(--font-size-xs); text-align: center; }
    .loading-msg { margin-top: var(--space-3); padding: var(--space-3); background: var(--color-primary-light); border-radius: var(--radius-md); color: var(--color-text-tertiary); font-size: var(--font-size-xs); text-align: center; }
  `]
})
export class ConsultarFuncionarioComponent implements OnDestroy {
  private destroy$ = new Subject<void>();
  idBusca?: number;
  encontrado?: Funcionario;
  erro = '';
  loading = false;
  constructor(private service: FuncionariosService, private cdr: ChangeDetectorRef) {}
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
  buscar() {
    if (!this.idBusca) return;
    this.erro = '';
    this.encontrado = undefined;
    this.loading = true;
    this.service.buscarPorId(this.idBusca).pipe(takeUntil(this.destroy$)).subscribe({
      next: d => { this.encontrado = d as Funcionario; this.loading = false; this.cdr.detectChanges(); },
      error: () => { this.erro = 'Funcionário não encontrado.'; this.loading = false; this.cdr.detectChanges(); }
    });
  }
}
