import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { OrdensService } from '../../core/services/ordens.service';
import { FuncionariosService } from '../../core/services/funcionarios.service';
import { AuthService } from '../../core/services/auth.service';
import { OrdemServico, Funcionario } from '../../core/types/api';
import { MaskTelPipe } from '../../core/pipes/mask.pipes';

@Component({
  selector: 'app-minha-conta-tecnico',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MaskTelPipe],
  template: `
    <div class="tecnico-page">
      <header class="tecnico-header">
        <div class="tecnico-header-inner">
          <a class="tecnico-logo" routerLink="/">Prime <span class="accent">Assistência</span></a>
          <div class="tecnico-header-right">
            <span class="tecnico-badge">Minha Conta — Técnico</span>
            @if (auth.getUser(); as user) {
              <button class="tecnico-logout" (click)="sair()" title="Sair">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              </button>
            }
          </div>
        </div>
      </header>

      <main class="tecnico-main">
        <div class="tecnico-welcome">
          <h1>Olá, {{ tecnico?.nome }}!</h1>
          <p>Aqui você acompanha suas ordens de serviço e gerencia seu perfil.</p>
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

        <!-- Tabs -->
        <div class="tecnico-tabs">
          <button class="tecnico-tab" [class.active]="aba === 'perfil'" (click)="aba = 'perfil'">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
            Meu Perfil
          </button>
          <button class="tecnico-tab" [class.active]="aba === 'minhas-os'" (click)="aba = 'minhas-os'">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/></svg>
            Minhas OS
          </button>
        </div>

        <!-- Perfil -->
        @if (aba === 'perfil') {
          <div class="section-card">
            <h2>Meus Dados</h2>
            <div class="profile-grid">
              <div class="profile-field">
                <label>Nome</label>
                <p class="profile-value">{{ tecnico?.nome }}</p>
              </div>
              <div class="profile-field">
                <label>Cargo</label>
                <p class="profile-value">{{ tecnico?.cargo }}</p>
              </div>
              <div class="profile-field">
                <label>E-mail</label>
                <p class="profile-value">{{ tecnico?.email }}</p>
              </div>
              <div class="profile-field">
                <label>Telefone</label>
                <p class="profile-value">{{ (tecnico?.telefone || '') | maskTel }}</p>
              </div>
              <div class="profile-field">
                <label>Salário</label>
                <p class="profile-value">{{ tecnico?.salario ? ('R$ ' + tecnico!.salario!.toFixed(2)) : '—' }}</p>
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

        <!-- Minhas OS -->
        @if (aba === 'minhas-os') {
          <div class="section-card">
            <div class="os-header">
              <h2>Minhas Ordens de Serviço</h2>
              <button class="btn-sec" (click)="exportarCSV()" title="Exportar CSV">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Exportar CSV
              </button>
            </div>

            @if (minhasOs.length === 0) {
              <p class="empty-state">Nenhuma ordem de serviço atribuída a você.</p>
            } @else {
              <div class="os-stats">
                <div class="stat-item">
                  <span class="stat-num">{{ minhasOs.length }}</span>
                  <span class="stat-label">Total</span>
                </div>
                <div class="stat-item">
                  <span class="stat-num">{{ minhasOs.filter(o => o.status === 'Entregue').length }}</span>
                  <span class="stat-label">Concluídas</span>
                </div>
                <div class="stat-item">
                  <span class="stat-num">{{ minhasOs.filter(o => o.status !== 'Entregue').length }}</span>
                  <span class="stat-label">Pendentes</span>
                </div>
                <div class="stat-item">
                  <span class="stat-num">R$ {{ faturamentoPessoal.toFixed(2) }}</span>
                  <span class="stat-label">Faturamento</span>
                </div>
              </div>

              <div class="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th><th>Cliente</th><th>Aparelho</th><th>Status</th><th>Prioridade</th><th>Entrada</th><th>Valor</th><th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (o of minhasOs; track o.id) {
                      <tr>
                        <td>#{{ o.id }}</td>
                        <td>{{ o.clienteNome }}</td>
                        <td>{{ o.aparelho }}</td>
                        <td><span class="status-badge" [class]="statusClass(o.status)">{{ o.status }}</span></td>
                        <td><span class="prio-badge" [class]="'prio-' + o.prioridade.toLowerCase()">{{ o.prioridade }}</span></td>
                        <td>{{ o.dataEntrada }}</td>
                        <td>{{ o.valorTotal ? 'R$ ' + o.valorTotal.toFixed(2) : '-' }}</td>
                        <td class="actions">
                          <button class="btn-sm btn-blue" (click)="imprimirOS(o)">Imprimir</button>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>
        }
      </main>
    </div>
  `,
  styles: [
    `.tecnico-page { min-height: 100vh; background: var(--color-gray-50); }
    .tecnico-header {
      position: sticky; top: 0; z-index: var(--z-sticky);
      background: var(--card-bg);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-bottom: 1px solid var(--color-surface-border);
      box-shadow: var(--shadow-sm);
    }
    .tecnico-header-inner { max-width: 980px; margin: 0 auto; padding: 0 var(--space-6); height: 72px; display: flex; align-items: center; justify-content: space-between; }
    .tecnico-logo { font-size: var(--font-size-lg); font-weight: var(--font-weight-bold); color: var(--color-text-primary); text-decoration: none; }
    .tecnico-logo .accent { color: var(--color-primary); }
    .tecnico-header-right { display: flex; align-items: center; gap: var(--space-3); }
    .tecnico-badge { font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); padding: var(--space-2) var(--space-4); background: var(--color-primary-light); color: var(--color-primary); border-radius: var(--radius-md); }
    .tecnico-logout {
      display: flex; align-items: center; justify-content: center;
      width: 40px; height: 40px; border-radius: var(--radius-md);
      background: var(--color-gray-100); border: 1px solid var(--color-gray-200);
      color: var(--color-text-tertiary); cursor: pointer; transition: all var(--transition-fast);
    }
    .tecnico-logout:hover { background: var(--color-error-light); color: var(--color-error); border-color: var(--color-error-light); }
    .tecnico-main { max-width: 980px; margin: 0 auto; padding: var(--space-6) var(--space-6); }
    .tecnico-welcome { margin-bottom: var(--space-5); }
    .tecnico-welcome h1 { font-size: var(--font-size-3xl); font-weight: var(--font-weight-bold); color: var(--color-text-primary); margin-bottom: var(--space-1); }
    .tecnico-welcome p { color: var(--color-text-tertiary); font-size: var(--font-size-sm); }
    .tecnico-tabs {
      display: flex; gap: 0; margin-bottom: var(--space-4);
      background: var(--card-bg); border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-lg); padding: var(--space-1); box-shadow: var(--card-shadow);
    }
    .tecnico-tab {
      flex: 1; display: flex; align-items: center; justify-content: center; gap: var(--space-2);
      padding: var(--space-3) var(--space-4); background: transparent; color: var(--color-text-tertiary);
      border: none; cursor: pointer; font-size: var(--font-size-sm); font-weight: var(--font-weight-medium);
      border-radius: var(--radius-md); transition: all var(--transition-fast);
    }
    .tecnico-tab:hover { color: var(--color-text-primary); background: var(--color-gray-100); }
    .tecnico-tab.active { color: #fff; background: var(--color-primary); }
    .tecnico-tab svg { flex-shrink: 0; }
    .section-card {
      background: var(--card-bg); border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-xl); padding: var(--space-6); box-shadow: var(--card-shadow);
    }
    .section-card h2 { font-size: var(--font-size-xl); font-weight: var(--font-weight-bold); color: var(--color-text-primary); margin-bottom: var(--space-4); }
    .profile-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: var(--space-4); margin-bottom: var(--space-4); }
    .profile-field { display: flex; flex-direction: column; gap: var(--space-1); }
    .profile-field label { font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); color: var(--color-text-tertiary); text-transform: uppercase; letter-spacing: 0.05em; }
    .profile-value { font-size: var(--font-size-sm); color: var(--color-text-primary); font-weight: var(--font-weight-medium); }
    .os-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-4); flex-wrap: wrap; gap: var(--space-3); }
    .os-header h2 { margin-bottom: 0; }
    .os-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-3); margin-bottom: var(--space-4); }
    @media (max-width: 700px) { .os-stats { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 450px) { .os-stats { grid-template-columns: 1fr; } }
    .stat-item {
      background: var(--color-gray-100); border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-md); padding: var(--space-3); text-align: center;
    }
    .stat-num { font-size: var(--font-size-2xl); font-weight: var(--font-weight-bold); color: var(--color-text-primary); display: block; }
    .stat-label { font-size: var(--font-size-xs); color: var(--color-text-tertiary); font-weight: var(--font-weight-semibold); text-transform: uppercase; letter-spacing: 0.05em; }
    .empty-state { text-align: center; padding: var(--space-8); color: var(--color-text-tertiary); }
    .table-wrapper {
      background: var(--card-bg); border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-lg); overflow-x: auto; box-shadow: var(--card-shadow);
    }
    table { width: 100%; border-collapse: collapse; min-width: 700px; }
    th, td { padding: var(--space-3) var(--space-4); text-align: left; font-size: var(--font-size-sm); }
    th {
      background: var(--color-gray-100); font-weight: var(--font-weight-semibold);
      color: var(--color-text-tertiary); text-transform: uppercase; font-size: var(--font-size-xs);
      letter-spacing: 0.05em; border-bottom: 1px solid var(--color-surface-border); white-space: nowrap;
    }
    td { color: var(--color-text-primary); border-bottom: 1px solid var(--color-surface-border); }
    tbody tr:last-child td { border-bottom: none; }
    tbody tr:hover td { background: var(--color-gray-50); }
    td.actions { white-space: nowrap; }
    .empty { padding: var(--space-8); text-align: center; color: var(--color-text-tertiary); }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: var(--space-3); margin-bottom: var(--space-4); }
    .form-actions { display: flex; gap: var(--space-3); margin-top: var(--space-4); flex-wrap: wrap; }
    .field { display: flex; flex-direction: column; gap: var(--space-2); }
    .field-label { font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); color: var(--color-text-tertiary); text-transform: uppercase; letter-spacing: 0.05em; }
    .field-error { font-size: var(--font-size-xs); color: var(--color-error); margin-top: var(--space-1); display: block; }
    .field-required { color: var(--color-error); margin-left: var(--space-1); }
    .inp {
      background: var(--card-bg); border: 1px solid var(--color-gray-300);
      border-radius: var(--radius-md); padding: var(--space-3); color: var(--color-text-primary);
      font-size: var(--font-size-sm); outline: none; transition: all var(--transition-fast); width: 100%;
    }
    .inp:focus { border-color: var(--color-primary); box-shadow: var(--focus-ring); background-color: var(--color-gray-50); }
    .inp-error { border-color: var(--color-error); }
    .err { color: var(--color-error); font-size: var(--font-size-sm); padding: var(--space-2) 0; display: flex; align-items: center; gap: var(--space-2); }
    .success { color: var(--color-success); font-size: var(--font-size-sm); padding: var(--space-2) var(--space-4); font-weight: var(--font-weight-medium); background: var(--color-success-light); border: 1px solid rgba(52,199,89,0.15); border-radius: var(--radius-md); display: flex; align-items: center; gap: var(--space-2); }
    .btn-primary {
      display: inline-flex; align-items: center; gap: var(--space-2);
      padding: var(--space-3) var(--space-6); background: var(--color-primary); color: #fff;
      border: none; border-radius: var(--radius-md); font-size: var(--font-size-sm);
      font-weight: var(--font-weight-semibold); cursor: pointer; transition: all var(--transition-fast);
      white-space: nowrap; font-family: inherit;
    }
    .btn-primary:hover { background: var(--color-primary-hover); transform: translateY(-1px); }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
    .btn-sec {
      padding: var(--space-3) var(--space-6); background: var(--color-gray-100); color: var(--color-text-primary);
      border: none; border-radius: var(--radius-md); font-size: var(--font-size-sm);
      font-weight: var(--font-weight-medium); cursor: pointer; transition: all var(--transition-fast);
      font-family: inherit;
    }
    .btn-sec:hover { background: var(--color-gray-200); }
    .btn-sm {
      padding: var(--space-2) var(--space-4); font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold);
      border: none; border-radius: var(--radius-sm); cursor: pointer; transition: all var(--transition-fast);
    }
    .btn-blue { background: var(--color-primary); color: #fff; }
    .btn-blue:hover { background: var(--color-primary-hover); transform: translateY(-1px); }
    .status-badge {
      display: inline-block; padding: 0.1875rem 0.625rem; border-radius: var(--radius-full);
      font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); white-space: nowrap;
    }
    .status-na-fila { background: var(--color-primary-light); color: var(--color-primary); }
    .status-em-análise { background: var(--color-warning-light); color: var(--color-warning); }
    .status-orçamento-aprovado { background: var(--color-primary-light); color: var(--color-primary); }
    .status-pronto { background: var(--color-success-light); color: var(--color-success); }
    .status-entregue { background: var(--color-gray-200); color: var(--color-gray-700); }
    .prio-badge {
      display: inline-block; padding: 0.1875rem 0.5rem; border-radius: var(--radius-sm);
      font-size: var(--font-size-xs); font-weight: var(--font-weight-bold); white-space: nowrap;
      text-transform: uppercase; letter-spacing: 0.04em;
    }
    .prio-baixa { background: var(--color-gray-200); color: var(--color-gray-700); }
    .prio-normal { background: var(--color-primary-light); color: var(--color-primary); }
    .prio-alta { background: var(--color-warning-light); color: var(--color-warning); }
    .prio-urgente { background: var(--color-error-light); color: var(--color-error); }`
  ]
})
export class MinhaContaTecnicoComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  aba: 'perfil' | 'minhas-os' = 'perfil';
  tecnico: Funcionario | null = null;
  minhasOs: OrdemServico[] = [];
  faturamentoPessoal = 0;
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
        this.tecnico = f;
        this.perfilForm = { ...f };
      },
      error: () => this.erroGeral = 'Erro ao carregar perfil.'
    });

    this.ordensService.listar().pipe(takeUntil(this.destroy$)).subscribe({
      next: (ordens) => {
        const data = ordens.data || [];
        this.minhasOs = data.filter(o => o.tecnicoId === userId);
        this.faturamentoPessoal = this.minhasOs
          .filter(o => o.status === 'Pronto' || o.status === 'Entregue')
          .reduce((s, o) => s + (o.valorTotal ?? 0), 0);
        this.loading = false;
      },
      error: () => { this.loading = false; this.erroGeral = 'Erro ao carregar suas OS.'; }
    });
  }

  statusClass(s: string): string {
    return 'status-' + s.toLowerCase().replace(/\s+/g, '-');
  }

  editarPerfilToggle() {
    this.editarPerfil = !this.editarPerfil;
    this.formErrors = {};
    this.erroGeral = '';
    if (this.tecnico) this.perfilForm = { ...this.tecnico };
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

    this.funcionariosService.editar(userId, { ...this.perfilForm as Funcionario })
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

  imprimirOS(o: OrdemServico) {
    const w = window.open('', '_blank');
    if (!w) return;
    const e = (v: unknown) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    w.document.write([
      '<html><head><title>OS #', e(o.id), ' - Prime Assistência</title>',
      '<style>body{font-family:Courier New,monospace;font-size:12px;padding:20px;color:#000;background: var(--card-bg)}h1{font-size:18px;text-align:center;margin-bottom:4px}h2{font-size:13px;text-align:center;color:#555;margin-bottom:20px;font-weight:normal}table{width:100%;border-collapse:collapse;margin:12px 0}th,td{border:1px solid #ccc;padding:6px 10px;text-align:left;font-size:11px}th{background: var(--color-gray-100);font-weight:700}</style></head><body>',
      '<h1>Prime Assistência</h1><h2>Ordem de Serviço #', e(o.id), '</h2>',
      '<table><tr><th>Cliente</th><td>', e(o.clienteNome), '</td></tr>',
      '<tr><th>Aparelho</th><td>', e(o.aparelho), '</td></tr>',
      '<tr><th>Tipo</th><td>', e(o.tipoAparelho), '</td></tr>',
      '<tr><th>Defeito</th><td>', e(o.defeito), '</td></tr>',
      '<tr><th>Diagnóstico</th><td>', e(o.diagnosticos || '—'), '</td></tr>',
      '<tr><th>Status</th><td>', e(o.status), '</td></tr>',
      '<tr><th>Prioridade</th><td>', e(o.prioridade), '</td></tr>',
      '<tr><th>Técnico</th><td>', e(o.tecnicoNome), '</td></tr>',
      '<tr><th>Entrada</th><td>', e(o.dataEntrada), '</td></tr>',
      o.tempoEstimado ? '<tr><th>Prazo</th><td>' + e(o.tempoEstimado) + ' dias</td></tr>' : '',
      o.valorTotal ? '<tr><th>Total</th><td>R$ ' + e(o.valorTotal.toFixed(2)) + '</td></tr>' : '',
      '</table>',
      '<div style="text-align:center;margin-top:24px;font-size:10px;color:#888;border-top:1px dashed #ccc;padding-top:12px">Documento gerado em ', e(new Date().toLocaleString('pt-BR')), ' - Prime Assistência</div>',
      '<script>window.print();window.close();</script></body></html>'
    ].join(''));
    w.document.close();
  }

  exportarCSV() {
    const header = 'ID,Cliente,Aparelho,Status,Prioridade,Entrada,Valor';
    const rows = this.minhasOs.map(o => [
      o.id ?? '',
      o.clienteNome ?? '',
      o.aparelho ?? '',
      o.status ?? '',
      o.prioridade ?? '',
      o.dataEntrada ?? '',
      o.valorTotal?.toFixed(2) ?? ''
    ].join(','));
    const csv = '\ufeff' + [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `minhas-os-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    this.mostrarToast('Suas OS foram exportadas para CSV.');
  }

  sair() {
    this.auth.logout();
    this.router.navigate(['/']);
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
