import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { OrdensService } from '../../core/services/ordens.service';
import { ClientesService } from '../../core/services/clientes.service';
import { FuncionariosService } from '../../core/services/funcionarios.service';
import { OrdemServico, Cliente, Funcionario } from '../../core/types/api';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-busca-global',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="busca-page">
      <header class="busca-header">
        <div class="busca-header-inner">
          <a class="busca-logo" routerLink="/">Prime <span class="accent">Assistência</span></a>
          <button class="busca-voltar" (click)="voltar()" title="Voltar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
          </button>
        </div>
      </header>

      <main class="busca-main">
        <div class="busca-cabecalho">
          <h1>Busca Global</h1>
          <p>Busque ordens de serviço, clientes e funcionários</p>
        </div>

        <div class="busca-campo">
          <input [(ngModel)]="termo" placeholder="Digite nome, aparelho, email, ID..." class="inp inp-lg" (input)="buscar()" autofocus/>
          <button class="btn-sec" (click)="limpar()" [disabled]="!termo">Limpar</button>
        </div>

        @if (buscando) {
          <p class="empty-state">Buscando...</p>
        } @else if (termo && !resultadosOrdens.length && !resultadosClientes.length && !resultadosFuncionarios.length) {
          <p class="empty-state">Nenhum resultado encontrado para "{{ termo }}".</p>
        } @else {
          @if (resultadosOrdens.length > 0) {
            <div class="busca-secao">
              <h2>Ordens de Serviço ({{ resultadosOrdens.length }})</h2>
              <div class="busca-lista">
                @for (o of resultadosOrdens; track o.id) {
                  <a routerLink="/area-tecnico" class="busca-item" (click)="selecionarOrdem(o)">
                    <div class="busca-item-info">
                      <span class="busca-item-titulo">OS #{{ o.id }}</span>
                      <span class="busca-item-sub">{{ o.clienteNome }} — {{ o.aparelho }}</span>
                    </div>
                    <span class="busca-item-status status-{{ statusClass(o.status) }}">{{ o.status }}</span>
                  </a>
                }
              </div>
            </div>
          }

          @if (resultadosClientes.length > 0) {
            <div class="busca-secao">
              <h2>Clientes ({{ resultadosClientes.length }})</h2>
              <div class="busca-lista">
                @for (c of resultadosClientes; track c.id) {
                  <a routerLink="/area-tecnico" class="busca-item">
                    <div class="busca-item-info">
                      <span class="busca-item-titulo">{{ c.nome }}</span>
                      <span class="busca-item-sub">{{ c.email }} · {{ c.tipo }}</span>
                    </div>
                    <span class="busca-item-status status-{{ c.ativo !== false ? 'ativo' : 'inativo' }}">{{ c.ativo !== false ? 'Ativo' : 'Inativo' }}</span>
                  </a>
                }
              </div>
            </div>
          }

          @if (resultadosFuncionarios.length > 0) {
            <div class="busca-secao">
              <h2>Funcionários ({{ resultadosFuncionarios.length }})</h2>
              <div class="busca-lista">
                @for (f of resultadosFuncionarios; track f.id) {
                  <a routerLink="/area-tecnico" class="busca-item">
                    <div class="busca-item-info">
                      <span class="busca-item-titulo">{{ f.nome }}</span>
                      <span class="busca-item-sub">{{ f.cargo }} · {{ f.email }}</span>
                    </div>
                    <span class="busca-item-badge">{{ f.cargo }}</span>
                  </a>
                }
              </div>
            </div>
          }
        }
      </main>
    </div>
  `,
  styles: [`
    .busca-page { min-height: 100vh; background: var(--color-gray-50); }
    .busca-header {
      position: sticky; top: 0; z-index: var(--z-sticky);
      background: var(--color-white);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-bottom: 1px solid var(--color-surface-border);
      box-shadow: var(--shadow-sm);
    }
    .busca-header-inner { max-width: 1280px; margin: 0 auto; padding: 0 var(--space-6); height: 72px; display: flex; align-items: center; justify-content: space-between; }
    .busca-logo { font-size: var(--font-size-lg); font-weight: var(--font-weight-bold); color: var(--color-text-primary); text-decoration: none; }
    .busca-logo .accent { color: var(--color-primary); }
    .busca-voltar {
      display: flex; align-items: center; justify-content: center;
      width: 40px; height: 40px; border-radius: var(--radius-md);
      background: var(--color-gray-100); border: 1px solid var(--color-gray-200);
      color: var(--color-text-tertiary); cursor: pointer; transition: all var(--transition-fast);
    }
    .busca-voltar:hover { background: var(--color-gray-200); color: var(--color-text-primary); }
    .busca-main { max-width: 980px; margin: 0 auto; padding: var(--space-6) var(--space-6); }
    .busca-cabecalho { margin-bottom: var(--space-4); }
    .busca-cabecalho h1 { font-size: var(--font-size-3xl); font-weight: var(--font-weight-bold); color: var(--color-text-primary); margin-bottom: var(--space-1); }
    .busca-cabecalho p { color: var(--color-text-tertiary); font-size: var(--font-size-sm); }
    .busca-campo { display: flex; gap: var(--space-3); margin-bottom: var(--space-4); }
    .inp-lg { padding: var(--space-3) var(--space-4); font-size: var(--font-size-base); }
    .busca-secao { margin-bottom: var(--space-4); }
    .busca-secao h2 { font-size: var(--font-size-lg); font-weight: var(--font-weight-bold); color: var(--color-text-primary); margin-bottom: var(--space-3); }
    .busca-lista { display: flex; flex-direction: column; gap: var(--space-2); }
    .busca-item {
      display: flex; align-items: center; justify-content: space-between;
      padding: var(--space-3) var(--space-4); background: var(--color-white);
      border: 1px solid var(--color-surface-border); border-radius: var(--radius-lg);
      text-decoration: none; transition: all var(--transition-base); cursor: pointer;
      box-shadow: var(--card-shadow);
    }
    .busca-item:hover { border-color: var(--color-primary); transform: translateY(-1px); box-shadow: var(--shadow-md); }
    .busca-item-info { flex: 1; }
    .busca-item-titulo { font-size: var(--font-size-sm); font-weight: var(--font-weight-bold); color: var(--color-text-primary); display: block; }
    .busca-item-sub { font-size: var(--font-size-xs); color: var(--color-text-tertiary); display: block; margin-top: var(--space-1); }
    .busca-item-status { font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); padding: 0.1875rem 0.625rem; border-radius: var(--radius-full); white-space: nowrap; }
    .busca-item-badge { font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); padding: 0.1875rem 0.625rem; border-radius: var(--radius-full); background: var(--color-gray-100); color: var(--color-text-tertiary); white-space: nowrap; }
    .status-na-fila { background: var(--color-primary-light); color: var(--color-primary); }
    .status-em-análise { background: var(--color-warning-light); color: var(--color-warning); }
    .status-orçamento-aprovado { background: var(--color-primary-light); color: var(--color-primary); }
    .status-pronto { background: var(--color-success-light); color: var(--color-success); }
    .status-entregue { background: var(--color-gray-200); color: var(--color-gray-700); }
    .status-ativo { background: var(--color-success-light); color: var(--color-success); }
    .status-inativo { background: var(--color-gray-200); color: var(--color-gray-700); }
    .empty-state { text-align: center; padding: var(--space-12) var(--space-4); color: var(--color-text-tertiary); }
  `]
})
export class BuscaGlobalComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  termo = '';
  buscando = false;
  resultadosOrdens: OrdemServico[] = [];
  resultadosClientes: Cliente[] = [];
  resultadosFuncionarios: Funcionario[] = [];

  constructor(
    private ordensService: OrdensService,
    private clientesService: ClientesService,
    private funcionariosService: FuncionariosService,
    public auth: AuthService,
    private router: Router
  ) {}

  ngOnInit() {}

  private n(v: string): string {
    return String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  buscar() {
    if (!this.termo.trim()) {
      this.resultadosOrdens = [];
      this.resultadosClientes = [];
      this.resultadosFuncionarios = [];
      return;
    }
    this.buscando = true;
    const val = this.n(this.termo);

    this.ordensService.listar().pipe(takeUntil(this.destroy$)).subscribe(d => {
      this.resultadosOrdens = d.data.filter(o =>
        this.n(o.clienteNome).includes(val) ||
        this.n(o.aparelho).includes(val) ||
        String(o.id).includes(val) ||
        this.n(o.defeito).includes(val) ||
        this.n(o.status).includes(val)
      );
    });

    this.clientesService.listar().pipe(takeUntil(this.destroy$)).subscribe(d => {
      this.resultadosClientes = d.data.filter(c =>
        this.n(c.nome).includes(val) ||
        this.n(c.email).includes(val) ||
        String(c.id).includes(val)
      );
    });

    this.funcionariosService.listar().pipe(takeUntil(this.destroy$)).subscribe(d => {
      this.resultadosFuncionarios = d.data.filter(f =>
        this.n(f.nome).includes(val) ||
        this.n(f.email).includes(val) ||
        this.n(f.cargo).includes(val)
      );
    });

    this.buscando = false;
  }

  limpar() {
    this.termo = '';
    this.resultadosOrdens = [];
    this.resultadosClientes = [];
    this.resultadosFuncionarios = [];
  }

  selecionarOrdem(o: OrdemServico) {
    this.router.navigate(['/area-tecnico']);
  }

  statusClass(s: string): string {
    return s.toLowerCase().replace(/\s+/g, '-');
  }

  voltar() {
    this.router.navigate(['/']);
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
