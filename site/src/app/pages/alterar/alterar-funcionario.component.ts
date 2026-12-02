import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { FuncionariosService } from '../../core/services/funcionarios.service';
import { Funcionario } from '../../core/types/api';

@Component({
  selector: 'app-alterar-funcionario',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page-card form-card">
      <h2>Alterar Funcionário</h2>
      <form>
        <div class="field">
          <label>Nome</label>
          <input [(ngModel)]="item.nome" name="nome" placeholder="Nome completo" />
        </div>
        <div class="field">
          <label>Cargo</label>
          <input [(ngModel)]="item.cargo" name="cargo" placeholder="Ex: Técnico" />
        </div>
        <div class="field">
          <label>Telefone</label>
          <input [(ngModel)]="item.telefone" name="telefone" placeholder="(11) 99999-9999" />
        </div>
        <div class="field">
          <label>Email</label>
          <input [(ngModel)]="item.email" name="email" placeholder="email@exemplo.com" />
        </div>
        @if (erro) {
          <div class="erro-msg">{{ erro }}</div>
        }
        <button class="btn-primary btn-block" [disabled]="loading" (click)="salvar()">
          @if (loading) { Salvando... } @else { Salvar }
        </button>
      </form>
    </div>
  `,
  styles: [`
    .form-card { max-width: 480px; margin: 0 auto; }
    h2 { color: var(--color-text-primary); font-size: var(--font-size-xl); font-weight: var(--font-weight-bold); margin-bottom: var(--space-4); }
    .field { margin-bottom: var(--space-3); }
    .field label { display: block; margin-bottom: var(--space-1); font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); color: var(--color-text-tertiary); }
    .field input { width: 100%; padding: var(--space-3); font-size: var(--font-size-sm); border: 1px solid var(--color-gray-300); border-radius: var(--radius-md); background: var(--color-white); color: var(--color-text-primary); transition: all var(--transition-fast); }
    .field input::placeholder { color: var(--color-text-tertiary); opacity: 0.6; }
    .field input:focus { border-color: var(--color-primary); outline: none; box-shadow: var(--focus-ring); background-color: var(--color-gray-50); }
    .btn-block { width: 100%; justify-content: center; padding: var(--space-3); margin-top: var(--space-2); font-size: var(--font-size-sm); }
    .btn-block:disabled { opacity: 0.6; cursor: not-allowed; }
    .erro-msg { color: var(--color-error); font-size: var(--font-size-xs); margin-bottom: var(--space-3); padding: var(--space-2) var(--space-3); background: var(--color-error-light); border-radius: var(--radius-md); text-align: center; }
  `]
})
export class AlterarFuncionarioComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  item: Funcionario = {} as Funcionario;
  loading = false;
  erro = '';
  constructor(
    private service: FuncionariosService,
    private route: ActivatedRoute,
    private router: Router
  ) {}
  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id')!;
    this.service.buscarPorId(Number(idParam)).pipe(takeUntil(this.destroy$)).subscribe({
      next: d => this.item = d as Funcionario,
      error: () => this.erro = 'Erro ao carregar dados do funcionário.'
    });
  }
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
  salvar() {
    this.loading = true;
    this.erro = '';
    this.service.editar(this.item.id!, this.item).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => this.router.navigate(['/funcionarios'], { queryParams: { _t: Date.now() } }),
      error: () => { this.erro = 'Erro ao salvar.'; this.loading = false; }
    });
  }
}
