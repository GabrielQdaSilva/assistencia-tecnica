import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { OrdensService } from '../../core/services/ordens.service';
import { FuncionariosService } from '../../core/services/funcionarios.service';
import { AuthService } from '../../core/services/auth.service';
import { OrdemServico, Funcionario } from '../../core/types/types';
import { MaskTelPipe } from '../../core/pipes/mask.pipes';

@Component({
  selector: 'app-minha-conta-gerente',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MaskTelPipe],
  template: `
    <div class="gerente-page">
      <header class="gerente-header">
        <div class="gerente-header-inner">
          <a class="gerente-logo" routerLink="/">Prime <span class="accent">Assistência</span></a>
          <div class="gerente-header-right">
            <span class="gerente-badge">Minha Conta — Gerente</span>
            @if (auth.getUser(); as user) {
              <button class="gerente-logout" (click)="sair()" title="Sair">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              </button>
            }
          </div>
        </div>
      </header>

      <main class="gerente-main">
        <div class="gerente-welcome">
          <h1>Olá, {{ gerente?.nome }}!</h1>
          <p>Gerencie a operação da assistência técnica e acompanhe o desempenho da equipe.</p>
        </div>

        @if (toast.show) {
          <div class="toast" [class]="'toast-' + toast.tipo">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              @if (toast.tipo === 'success') {
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
              } @else {
                <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
              }
            </svg>
            <span>{{ toast.message }}</span>
          </div>
        }

        <div class="gerente-tabs">
          <button class="gerente-tab" [class.active]="aba === 'perfil'" (click)="aba = 'perfil'">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
            Meu Perfil
          </button>
          <button class="gerente-tab" [class.active]="aba === 'operacao'" (click)="aba = 'operacao'">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3L1 9L12 15L23 9L12 3Z"/><path d="M12 3V15M23 9L1 9"/></svg>
            Operação
          </button>
        </div>

        @if (aba === 'perfil') {
          <div class="section-card">
            <h2>Meus Dados</h2>
            <div class="profile-grid">
              <div class="profile-field">
                <label>Nome</label>
                <p class="profile-value">{{ gerente?.nome }}</p>
              </div>
              <div class="profile-field">
                <label>Cargo</label>
                <p class="profile-value">{{ gerente?.cargo }}</p>
              </div>
              <div class="profile-field">
                <label>E-mail</label>
                <p class="profile-value">{{ gerente?.email }}</p>
              </div>
              <div class="profile-field">
                <label>Telefone</label>
                <p class="profile-value">{{ (gerente?.telefone || '') | maskTel }}</p>
              </div>
              <div class="profile-field">
                <label>Salário</label>
                <p class="profile-value">{{ gerente?.salario ? ('R$ ' + gerente!.salario!.toFixed(2)) : '—' }}</p>
              </div>
            </div>

            <div class="form-actions">
              <button class="btn-sec" (click)="editarPerfil = !editarPerfil">
                {{ editarPerfil ? 'Cancelar' : 'Editar Perfil' }}
              </button>
            </div>

            @if (editarPerfil) {
              <div class="form-card">
                <h3>Editar Perfil</h3>
                <div class="form-grid">
                  <label class="field">
                    <span class="field-label">Nome <span class="field-required">*</span></span>
                    <input [(ngModel)]="perfilForm.nome" placeholder="Nome" class="inp" [class.inp-error]="formErrors['nome']"/>
                    @if (formErrors['nome']) { <span class="field-error">{{ formErrors['nome'] }}</span> }
                  </label>
                  <label class="field">
                    <span class="field-label">Cargo <span class="field-required">*</span></span>
                    <input [(ngModel)]="perfilForm.cargo" placeholder="Cargo" class="inp" [class.inp-error]="formErrors['cargo']"/>
                    @if (formErrors['cargo']) { <span class="field-error">{{ formErrors['cargo'] }}</span> }
                  </label>
                  <label class="field">
                    <span class="field-label">Telefone</span>
                    <input [(ngModel)]="perfilForm.telefone" placeholder="Telefone" class="inp"/>
                  </label>
                  <label class="field">
                    <span class="field-label">E-mail</span>
                    <input [(ngModel)]="perfilForm.email" placeholder="E-mail" class="inp" [class.inp-error]="formErrors['email']"/>
                    @if (formErrors['email']) { <span class="field-error">{{ formErrors['email'] }}</span> }
                  </label>
                </div>
                <div class="form-actions">
                  <button class="btn-primary" [disabled]="saving" (click)="salvarPerfil()">
                    @if (saving) { Salvando... } @else { Salvar }
                  </button>
                  <button class="btn-sec" (click)="editarPerfil = false">Cancelar</button>
                </div>
                @if (erroGeral) { <p class="err">{{ erroGeral }}</p> }
              </div>
            }
          </div>
        }

        @if (aba === 'operacao') {
          <div class="section-card">
            <div class="os-header">
              <h2>Visão Geral da Operação</h2>
            </div>

            <div class="os-stats">
              <div class="stat-item">
                <span class="stat-num">{{ kpi.totalOrdens }}</span>
                <span class="stat-label">Total OS</span>
              </div>
              <div class="stat-item">
                <span class="stat-num">{{ kpi.ordensPendente }}</span>
                <span class="stat-label">Pendentes</span>
              </div>
              <div class="stat-item">
                <span class="stat-num">{{ kpi.ordensConcluidas }}</span>
                <span class="stat-label">Concluídas</span>
              </div>
              <div class="stat-item">
                <span class="stat-num">R$ {{ kpi.faturamento.toFixed(2) }}</span>
                <span class="stat-label">Faturamento</span>
              </div>
              <div class="stat-item">
                <span class="stat-num">{{ kpi.totalTecnicos }}</span>
                <span class="stat-label">Técnicos</span>
              </div>
              <div class="stat-item">
                <span class="stat-num">{{ kpi.totalClientes }}</span>
                <span class="stat-label">Clientes</span>
              </div>
            </div>

            <div class="operacao-alertas">
              @if (estoqueBaixo.length > 0) {
                <div class="alert-box alert-warn">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                  <div>
                    <strong>Estoque baixo:</strong> {{ estoqueBaixo.length }} item(ns) abaixo do mínimo.
                  </div>
                </div>
              }
              @if (garantiaExpirada.length > 0) {
                <div class="alert-box alert-danger">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                  <div>
                    <strong>Garantia expirada:</strong> {{ garantiaExpirada.length }} OS com garantia vencida.
                  </div>
                </div>
              }
              @if (estoqueBaixo.length === 0 && garantiaExpirada.length === 0) {
                <div class="alert-box alert-success">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                  <div>Sem alertas pendentes. Tudo sob controle.</div>
                </div>
              }
            </div>

            <div class="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>ID</th><th>Cliente</th><th>Aparelho</th><th>Técnico</th><th>Status</th><th>Prioridade</th><th>Entrada</th><th>Valor</th>
                  </tr>
                </thead>
                <tbody>
                  @for (o of todasOrdens; track o.id) {
                    <tr>
                      <td>#{{ o.id }}</td>
                      <td>{{ o.clienteNome }}</td>
                      <td>{{ o.aparelho }}</td>
                      <td>{{ o.tecnicoNome }}</td>
                      <td><span class="status-badge" [class]="statusClass(o.status)">{{ o.status }}</span></td>
                      <td><span class="prio-badge" [class]="'prio-' + o.prioridade.toLowerCase()">{{ o.prioridade }}</span></td>
                      <td>{{ o.dataEntrada }}</td>
                      <td>{{ o.valorTotal ? 'R$ ' + o.valorTotal.toFixed(2) : '-' }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }
      </main>
    </div>
  `,
  styles: [`
    .gerente-page { min-height: 100vh; background: var(--bg); }
    .gerente-header { position: sticky; top: 0; z-index: 100; background: rgba(11,17,32,.92); backdrop-filter: blur(12px); border-bottom: 1px solid var(--border); }
    .gerente-header-inner { max-width: 1280px; margin: 0 auto; padding: 0 24px; height: 64px; display: flex; align-items: center; justify-content: space-between; }
    .gerente-logo { font-size: 1.1rem; font-weight: 700; color: var(--text); text-decoration: none; }
    .gerente-logo .accent { color: var(--primary); }
    .gerente-header-right { display: flex; align-items: center; gap: 14px; }
    .gerente-badge { font-size: .8rem; font-weight: 600; padding: 6px 16px; background: rgba(168,85,247,.15); color: #c084fc; border-radius: 12px; }
    .gerente-logout { display: flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 8px; background: transparent; border: 1px solid var(--border); color: var(--text-muted); cursor: pointer; transition: all .2s; }
    .gerente-logout:hover { background: rgba(239,68,68,.1); color: #f87171; border-color: rgba(239,68,68,.2); }
    .gerente-main { max-width: 1280px; margin: 0 auto; padding: 32px 24px; }
    .gerente-welcome { margin-bottom: 28px; }
    .gerente-welcome h1 { font-size: 1.6rem; font-weight: 700; color: var(--text); margin-bottom: 6px; }
    .gerente-welcome p { color: var(--text-muted); font-size: .95rem; }
    .gerente-tabs { display: flex; gap: 0; margin-bottom: 24px; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 4px; }
    .gerente-tab { flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 12px 20px; background: transparent; color: var(--text-muted); border: none; cursor: pointer; font-size: .85rem; font-weight: 600; border-radius: 8px; transition: all .2s; }
    .gerente-tab:hover { color: var(--text); background: var(--surface-hover); }
    .gerente-tab.active { color: #fff; background: var(--primary); }
    .gerente-tab svg { flex-shrink: 0; }
    .section-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 28px; }
    .section-card h2 { font-size: 1.2rem; font-weight: 700; color: var(--text); margin-bottom: 20px; }
    .profile-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 20px; margin-bottom: 24px; }
    .profile-field { display: flex; flex-direction: column; gap: 6px; }
    .profile-field label { font-size: .78rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: .06em; }
    .profile-value { font-size: .95rem; color: var(--text); font-weight: 500; }
    .os-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; flex-wrap: wrap; gap: 12px; }
    .os-header h2 { margin-bottom: 0; }
    .os-stats { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; margin-bottom: 24px; }
    @media (max-width: 900px) { .os-stats { grid-template-columns: repeat(3, 1fr); } }
    @media (max-width: 550px) { .os-stats { grid-template-columns: repeat(2, 1fr); } }
    .stat-item { background: var(--surface-hover); border: 1px solid var(--border); border-radius: 10px; padding: 16px; text-align: center; }
    .stat-num { font-size: 1.5rem; font-weight: 800; color: var(--text); display: block; }
    .stat-label { font-size: .75rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: .04em; }
    .operacao-alertas { margin-bottom: 24px; }
    .table-wrapper { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; min-width: 700px; }
    th, td { padding: 12px 16px; text-align: left; font-size: .85rem; }
    th { background: var(--surface-hover); font-weight: 600; color: var(--text-muted); text-transform: uppercase; font-size: .7rem; letter-spacing: .6px; border-bottom: 1px solid var(--border); white-space: nowrap; }
    td { color: var(--text); border-bottom: 1px solid var(--border); }
    tbody tr:last-child td { border-bottom: none; }
    tbody tr:hover td { background: rgba(6,182,212,.03); }
    td.actions { white-space: nowrap; }
    .empty { padding: 48px; text-align: center; color: var(--text-muted); }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 14px; margin-bottom: 16px; }
    .form-actions { display: flex; gap: 10px; margin-top: 16px; flex-wrap: wrap; }
    .field { display: flex; flex-direction: column; gap: 5px; }
    .field-label { font-size: .78rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: .05em; }
    .field-error { font-size: .75rem; color: var(--danger); margin-top: 2px; display: block; }
    .field-required { color: var(--danger); margin-left: 2px; }
    .inp { background: var(--bg); border: 1px solid var(--border); border-radius: 8px; padding: 11px 16px; color: var(--text); font-size: .9rem; outline: none; transition: all .2s; width: 100%; }
    .inp:focus { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(6,182,212,.1); }
    .inp-error { border-color: var(--danger); }
    .err { color: var(--danger); font-size: .9rem; padding: 10px 0; display: flex; align-items: center; gap: 6px; }
    .btn-primary { display: inline-flex; align-items: center; gap: 8px; padding: 11px 24px; background: var(--primary); color: #fff; border: none; border-radius: 8px; font-size: .9rem; font-weight: 600; cursor: pointer; transition: all .2s; white-space: nowrap; }
    .btn-primary:hover { background: var(--primary-hover); transform: translateY(-1px); }
    .btn-primary:disabled { opacity: .5; cursor: not-allowed; transform: none; }
    .btn-sec { padding: 11px 24px; background: var(--surface-hover); color: var(--text); border: none; border-radius: 8px; font-size: .9rem; font-weight: 500; cursor: pointer; transition: all .2s; }
    .btn-sec:hover { background: var(--border); }
    .status-badge { display: inline-block; padding: 4px 12px; border-radius: 9999px; font-size: .75rem; font-weight: 600; white-space: nowrap; }
    .status-na-fila { background: var(--primary-light); color: var(--primary); }
    .status-em-análise { background: rgba(234,179,8,.12); color: #fbbf24; }
    .status-orçamento-aprovado { background: rgba(168,85,247,.12); color: #c084fc; }
    .status-pronto { background: rgba(34,197,94,.12); color: #4ade80; }
    .status-entregue { background: rgba(107,114,128,.12); color: #9ca3af; }
    .prio-badge { display: inline-block; padding: 3px 10px; border-radius: 6px; font-size: .7rem; font-weight: 700; white-space: nowrap; text-transform: uppercase; letter-spacing: .04em; }
    .prio-baixa { background: rgba(107,114,128,.12); color: #9ca3af; }
    .prio-normal { background: var(--primary-light); color: var(--primary); }
    .prio-alta { background: rgba(249,115,22,.12); color: #fb923c; }
    .prio-urgente { background: rgba(239,68,68,.12); color: #f87171; }
  `]
})
export class MinhaContaGerenteComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  aba: 'perfil' | 'operacao' = 'perfil';
  gerente: Funcionario | null = null;
  todasOrdens: OrdemServico[] = [];
  kpi = { totalOrdens: 0, ordensPendente: 0, ordensConcluidas: 0, faturamento: 0, totalTecnicos: 0, totalClientes: 0 };
  estoqueBaixo: any[] = [];
  garantiaExpirada: any[] = [];
  loading = false;
  saving = false;
  editarPerfil = false;
  perfilForm: Partial<Funcionario> = {};
  formErrors: Record<string, string> = {};
  erroGeral = '';
  toast = { show: false, message: '', tipo: 'success' as 'success' | 'error' };

  constructor(
    private ordensService: OrdensService,
    private funcionariosService: FuncionariosService,
    public auth: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    const user = this.auth.getUser();
    if (!user) { this.router.navigate(['/login']); return; }
    this.carregarDados();
  }

  private mostrarToast(message: string, tipo: 'success' | 'error' = 'success') {
    this.toast = { show: true, message, tipo };
    setTimeout(() => this.toast.show = false, 3500);
  }

  private carregarDados() {
    const userId = this.auth.getUser()?.id;
    if (!userId) return;
    this.loading = true;

    this.funcionariosService.buscarPorId(userId).pipe(takeUntil(this.destroy$)).subscribe({
      next: (f) => {
        this.gerente = f;
        this.perfilForm = { ...f };
      },
      error: () => this.erroGeral = 'Erro ao carregar perfil.'
    });

    this.ordensService.listar().pipe(takeUntil(this.destroy$)).subscribe({
      next: (ordens) => {
        this.todasOrdens = ordens;
        const entregues = ordens.filter(o => o.status === 'Pronto' || o.status === 'Entregue');
        this.kpi.totalOrdens = ordens.length;
        this.kpi.ordensPendente = ordens.filter(o => o.status !== 'Pronto' && o.status !== 'Entregue').length;
        this.kpi.ordensConcluidas = entregues.length;
        this.kpi.faturamento = entregues.reduce((s, o) => s + (o.valorTotal ?? 0), 0);
        this.loading = false;
      },
      error: () => { this.loading = false; this.erroGeral = 'Erro ao carregar operação.'; }
    });
  }

  statusClass(s: string): string {
    return 'status-' + s.toLowerCase().replace(/\s+/g, '-');
  }

  editarPerfilToggle() {
    this.editarPerfil = !this.editarPerfil;
    this.formErrors = {};
    this.erroGeral = '';
    if (this.gerente) this.perfilForm = { ...this.gerente };
  }

  salvarPerfil() {
    this.formErrors = {};
    if (!this.perfilForm.nome) { this.formErrors['nome'] = 'Nome é obrigatório.'; }
    if (!this.perfilForm.cargo) { this.formErrors['cargo'] = 'Cargo é obrigatório.'; }
    if (this.perfilForm.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.perfilForm.email)) {
      this.formErrors['email'] = 'E-mail inválido.';
    }
    if (Object.keys(this.formErrors).length) return;

    this.saving = true;
    this.erroGeral = '';
    const userId = this.auth.getUser()?.id;
    if (!userId) return;

    this.funcionariosService.editar({ ...this.perfilForm as Funcionario, id: userId })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.saving = false;
          this.editarPerfil = false;
          this.mostrarToast('Perfil atualizado com sucesso.');
          this.carregarDados();
        },
        error: () => { this.saving = false; this.erroGeral = 'Erro ao atualizar perfil.'; }
      });
  }

  sair() {
    this.auth.logout();
    this.router.navigate(['/']);
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Expostos para o template (preenchidos pelo carregamento de estoque/garantia via backend se disponível)
  get estoqueBaixoItems() { return this.estoqueBaixo; }
  get garantiaExpiradaItems() { return this.garantiaExpirada; }
}
