import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ClientesService } from '../../core/services/clientes.service';
import { Cliente } from '../../core/types/api';

@Component({
  selector: 'app-listagem-cliente',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="page-card">
      <div class="page-header">
        <h2>Clientes</h2>
        <a class="btn-primary" routerLink="/clientes/cadastrar">+ Novo Cliente</a>
      </div>

      @if (erro) {
        <div class="erro">
          <span>{{ erro }}</span>
          <button class="btn-rec" (click)="carregar()">Recarregar</button>
        </div>
      }

      @if (!erro) {
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nome</th>
                <th>Email</th>
                <th>Telefone</th>
                <th>Endereço</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              @for (c of lista; track c.id) {
              <tr>
                <td class="cell-id">{{ c.id }}</td>
                <td class="cell-nome">{{ c.nome }}</td>
                <td>{{ c.email }}</td>
                <td>{{ c.telefone }}</td>
                <td>{{ c.endereco }}</td>
                <td class="acoes">
                  <button class="btn-sm btn-editar" [routerLink]="['/clientes/alterar', c.id]">Editar</button>
                  <button class="btn-sm btn-excluir" (click)="excluir(c.id!)">Excluir</button>
                </td>
              </tr>
              } @empty {
              <tr>
                <td colspan="6" class="vazio">Nenhum cliente cadastrado.</td>
              </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
  styles: [`
    .page-card {
      background: var(--color-white); border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-xl); padding: var(--space-6);
      box-shadow: var(--card-shadow);
    }
    .page-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-4); flex-wrap: wrap; gap: var(--space-3); }
    .page-header h2 { color: var(--color-text-primary); font-size: var(--font-size-xl); font-weight: var(--font-weight-bold); margin: 0; }
    .btn-primary {
      display: inline-flex; align-items: center; gap: var(--space-2);
      padding: var(--space-3) var(--space-4); background: var(--color-primary); color: #fff;
      font-size: var(--font-size-sm); font-weight: var(--font-weight-semibold);
      border-radius: var(--radius-md); text-decoration: none; transition: all var(--transition-fast);
      font-family: inherit;
    }
    .btn-primary:hover { background: var(--color-primary-hover); color: #fff; transform: translateY(-1px); }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: var(--font-size-sm); }
    thead tr { background: var(--color-primary-light); }
    th { color: var(--color-text-tertiary); font-weight: var(--font-weight-semibold); font-size: var(--font-size-xs); text-transform: uppercase; letter-spacing: 0.05em; padding: var(--space-3) var(--space-4); text-align: left; }
    td { padding: var(--space-3) var(--space-4); color: var(--color-text-primary); border-bottom: 1px solid var(--color-surface-border); }
    tbody tr:last-child td { border-bottom: none; }
    tbody tr:hover { background: var(--color-gray-50); }
    .cell-id { color: var(--color-text-tertiary); font-size: var(--font-size-xs); width: 50px; }
    .cell-nome { font-weight: var(--font-weight-medium); }
    .acoes { display: flex; gap: var(--space-2); }
    .btn-sm {
      padding: var(--space-2) var(--space-4); font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold);
      border: none; border-radius: var(--radius-sm); cursor: pointer; transition: all var(--transition-fast);
    }
    .btn-editar { background: var(--color-primary-light); color: var(--color-primary); }
    .btn-editar:hover { background: var(--color-primary); color: #fff; }
    .btn-excluir { background: var(--color-error-light); color: var(--color-error); }
    .btn-excluir:hover { background: var(--color-error); color: #fff; }
    .vazio { text-align: center; color: var(--color-text-tertiary); font-style: italic; padding: var(--space-6) var(--space-3); }
    .erro {
      padding: var(--space-3) var(--space-4); background: var(--color-error-light);
      border: 1px solid rgba(255,59,48,0.25); border-radius: var(--radius-md);
      color: var(--color-error); font-size: var(--font-size-sm); margin-bottom: var(--space-4);
      display: flex; align-items: center; justify-content: space-between; gap: var(--space-3);
    }
    .btn-rec {
      padding: var(--space-2) var(--space-4); background: var(--color-error); color: #fff;
      border: none; border-radius: var(--radius-sm); font-size: var(--font-size-xs);
      font-weight: var(--font-weight-semibold); cursor: pointer; white-space: nowrap;
    }
    .btn-rec:hover { background: var(--color-primary-hover); }
  `]
})
export class ListagemClienteComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  lista: Cliente[] = [];
  erro = '';
  constructor(private service: ClientesService, private route: ActivatedRoute, private cdr: ChangeDetectorRef) {}
  ngOnInit() {
    this.carregar();
    this.route.queryParams.pipe(takeUntil(this.destroy$)).subscribe(() => this.carregar());
  }
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
  carregar() {
    this.erro = '';
    this.service.listar().pipe(takeUntil(this.destroy$)).subscribe({
      next: d => { this.lista = d.data || []; this.cdr.detectChanges(); },
      error: () => { this.erro = 'Erro ao conectar ao servidor.'; this.cdr.detectChanges(); }
    });
  }
  excluir(id: number | string) {
    if (id) this.service.excluir(Number(id)).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => { this.lista = this.lista.filter(c => c.id !== id); this.cdr.detectChanges(); },
      error: () => { this.erro = 'Erro ao excluir.'; this.cdr.detectChanges(); }
    });
  }
}
