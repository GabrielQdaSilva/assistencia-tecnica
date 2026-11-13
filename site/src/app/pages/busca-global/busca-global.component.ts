import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { OrdensService } from '../../core/services/ordens.service';
import { ClientesService } from '../../core/services/clientes.service';
import { FuncionariosService } from '../../core/services/funcionarios.service';
import { OrdemServico, Cliente, Funcionario } from '../../core/types/types';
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
    .busca-page { min-height: 100vh; background: var(--bg); }
    .busca-header { position: sticky; top: 0; z-index: 100; background: rgba(11,17,32,.92); backdrop-filter: blur(12px); border-bottom: 1px solid var(--border); }
    .busca-header-inner { max-width: 1280px; margin: 0 auto; padding: 0 24px; height: 64px; display: flex; align-items: center; justify-content: space-between; }
    .busca-logo { font-size: 1.1rem; font-weight: 700; color: var(--text); text-decoration: none; }
    .busca-logo .accent { color: var(--primary); }
    .busca-voltar { display: flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 8px; background: transparent; border: 1px solid var(--border); color: var(--text-muted); cursor: pointer; }
    .busca-voltar:hover { background: var(--surface-hover); color: var(--text); }
    .busca-main { max-width: 980px; margin: 0 auto; padding: 32px 24px; }
    .busca-cabecalho { margin-bottom: 24px; }
    .busca-cabecalho h1 { font-size: 1.6rem; font-weight: 700; color: var(--text); margin-bottom: 6px; }
    .busca-cabecalho p { color: var(--text-muted); font-size: .95rem; }
    .busca-campo { display: flex; gap: 10px; margin-bottom: 32px; }
    .inp-lg { padding: 14px 20px; font-size: 1rem; }
    .busca-secao { margin-bottom: 28px; }
    .busca-secao h2 { font-size: 1.1rem; font-weight: 700; color: var(--text); margin-bottom: 14px; }
    .busca-lista { display: flex; flex-direction: column; gap: 10px; }
    .busca-item { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; text-decoration: none; transition: all .2s; cursor: pointer; }
    .busca-item:hover { border-color: var(--primary); transform: translateY(-1px); box-shadow: var(--shadow); }
    .busca-item-info { flex: 1; }
    .busca-item-titulo { font-size: .95rem; font-weight: 700; color: var(--text); display: block; }
    .busca-item-sub { font-size: .82rem; color: var(--text-muted); display: block; margin-top: 2px; }
    .busca-item-status { font-size: .72rem; font-weight: 600; padding: 4px 10px; border-radius: 9999px; white-space: nowrap; }
    .busca-item-badge { font-size: .72rem; font-weight: 600; padding: 4px 10px; border-radius: 9999px; background: var(--surface-hover); color: var(--text-muted); white-space: nowrap; }
    .status-na-fila { background: var(--primary-light); color: var(--primary); }
    .status-em-análise { background: rgba(234,179,8,.12); color: #fbbf24; }
    .status-orçamento-aprovado { background: rgba(168,85,247,.12); color: #c084fc; }
    .status-pronto { background: rgba(34,197,94,.12); color: #4ade80; }
    .status-entregue { background: rgba(107,114,128,.12); color: #9ca3af; }
    .status-ativo { background: rgba(34,197,94,.12); color: #4ade80; }
    .status-inativo { background: rgba(107,114,128,.12); color: #9ca3af; }
    .empty-state { text-align: center; padding: 60px 24px; color: var(--text-muted); }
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
      this.resultadosOrdens = d.filter(o =>
        this.n(o.clienteNome).includes(val) ||
        this.n(o.aparelho).includes(val) ||
        String(o.id).includes(val) ||
        this.n(o.defeito).includes(val) ||
        this.n(o.status).includes(val)
      );
    });

    this.clientesService.listar().pipe(takeUntil(this.destroy$)).subscribe(d => {
      this.resultadosClientes = d.filter(c =>
        this.n(c.nome).includes(val) ||
        this.n(c.email).includes(val) ||
        String(c.id).includes(val)
      );
    });

    this.funcionariosService.listar().pipe(takeUntil(this.destroy$)).subscribe(d => {
      this.resultadosFuncionarios = d.filter(f =>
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
