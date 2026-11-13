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
    `.tecnico-page { min-height: 100vh; background: var(--bg); }
    .tecnico-header { position: sticky; top: 0; z-index: 100; background: rgba(11,17,32,.92); backdrop-filter: blur(12px); border-bottom: 1px solid var(--border); }
    .tecnico-header-inner { max-width: 980px; margin: 0 auto; padding: 0 24px; height: 64px; display: flex; align-items: center; justify-content: space-between; }
    .tecnico-logo { font-size: 1.1rem; font-weight: 700; color: var(--text); text-decoration: none; }
    .tecnico-logo .accent { color: var(--primary); }
    .tecnico-header-right { display: flex; align-items: center; gap: 14px; }
    .tecnico-badge { font-size: .8rem; font-weight: 600; padding: 6px 16px; background: var(--primary-light); color: var(--primary); border-radius: 12px; }
    .tecnico-logout { display: flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 8px; background: transparent; border: 1px solid var(--border); color: var(--text-muted); cursor: pointer; transition: all .2s; }
    .tecnico-logout:hover { background: rgba(239,68,68,.1); color: #f87171; border-color: rgba(239,68,68,.2); }
    .tecnico-main { max-width: 980px; margin: 0 auto; padding: 32px 24px; }
    .tecnico-welcome { margin-bottom: 28px; }
    .tecnico-welcome h1 { font-size: 1.6rem; font-weight: 700; color: var(--text); margin-bottom: 6px; }
    .tecnico-welcome p { color: var(--text-muted); font-size: .95rem; }
    .tecnico-tabs { display: flex; gap: 0; margin-bottom: 24px; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 4px; }
    .tecnico-tab { flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 12px 20px; background: transparent; color: var(--text-muted); border: none; cursor: pointer; font-size: .85rem; font-weight: 600; border-radius: 8px; transition: all .2s; }
    .tecnico-tab:hover { color: var(--text); background: var(--surface-hover); }
    .tecnico-tab.active { color: #fff; background: var(--primary); }
    .tecnico-tab svg { flex-shrink: 0; }
    .section-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 28px; }
    .section-card h2 { font-size: 1.2rem; font-weight: 700; color: var(--text); margin-bottom: 20px; }
    .profile-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 20px; margin-bottom: 24px; }
    .profile-field { display: flex; flex-direction: column; gap: 6px; }
    .profile-field label { font-size: .78rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: .06em; }
    .profile-value { font-size: .95rem; color: var(--text); font-weight: 500; }
    .os-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; flex-wrap: wrap; gap: 12px; }
    .os-header h2 { margin-bottom: 0; }
    .os-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
    @media (max-width: 700px) { .os-stats { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 450px) { .os-stats { grid-template-columns: 1fr; } }
    .stat-item { background: var(--surface-hover); border: 1px solid var(--border); border-radius: 10px; padding: 16px; text-align: center; }
    .stat-num { font-size: 1.5rem; font-weight: 800; color: var(--text); display: block; }
    .stat-label { font-size: .75rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: .04em; }
    .empty-state { text-align: center; padding: 40px; color: var(--text-muted); }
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
    .success { color: var(--success); font-size: .9rem; padding: 10px 16px; font-weight: 500; background: rgba(34,197,94,.08); border: 1px solid rgba(34,197,94,.15); border-radius: 8px; display: flex; align-items: center; gap: 6px; }
    .btn-primary { display: inline-flex; align-items: center; gap: 8px; padding: 11px 24px; background: var(--primary); color: #fff; border: none; border-radius: 8px; font-size: .9rem; font-weight: 600; cursor: pointer; transition: all .2s; white-space: nowrap; }
    .btn-primary:hover { background: var(--primary-hover); transform: translateY(-1px); }
    .btn-primary:disabled { opacity: .5; cursor: not-allowed; transform: none; }
    .btn-sec { padding: 11px 24px; background: var(--surface-hover); color: var(--text); border: none; border-radius: 8px; font-size: .9rem; font-weight: 500; cursor: pointer; transition: all .2s; }
    .btn-sec:hover { background: var(--border); }
    .btn-sm { padding: 7px 16px; font-size: .8rem; font-weight: 600; border: none; border-radius: 6px; cursor: pointer; transition: all .2s; }
    .btn-blue { background: var(--primary); color: #fff; }
    .btn-blue:hover { background: var(--primary-hover); transform: translateY(-1px); }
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
    .prio-urgente { background: rgba(239,68,68,.12); color: #f87171; }`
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
        this.minhasOs = ordens.filter(o => o.tecnicoId === userId);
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

  imprimirOS(o: OrdemServico) {
    const w = window.open('', '_blank');
    if (!w) return;
    const e = (v: unknown) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    w.document.write([
      '<html><head><title>OS #', e(o.id), ' - Prime Assistência</title>',
      '<style>body{font-family:Courier New,monospace;font-size:12px;padding:20px;color:#000;background:#fff}h1{font-size:18px;text-align:center;margin-bottom:4px}h2{font-size:13px;text-align:center;color:#555;margin-bottom:20px;font-weight:normal}table{width:100%;border-collapse:collapse;margin:12px 0}th,td{border:1px solid #ccc;padding:6px 10px;text-align:left;font-size:11px}th{background:#f0f0f0;font-weight:700}</style></head><body>',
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
