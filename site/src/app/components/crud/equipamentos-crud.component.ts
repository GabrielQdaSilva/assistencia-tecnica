import { Component, OnInit, OnDestroy, ChangeDetectorRef, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { EquipamentosService } from '../../core/services/equipamentos.service';
import { ClientesService } from '../../core/services/clientes.service';
import { Equipamento, Cliente, CreateEquipamentoRequest, UpdateEquipamentoRequest } from '../../core/types/api';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-equipamentos-crud',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmDialogComponent],
  template: `
    <div class="crud-bar">
      <button class="btn-primary" (click)="toggleForm()">
        {{ showNewForm ? 'Cancelar' : '+ Novo Equipamento' }}
      </button>
    </div>

    @if (showNewForm) {
      <div class="form-card">
        <h3>Novo Equipamento</h3>
        <div class="form-grid">
          <label class="field">
            <span class="field-label">Cliente <span class="field-required">*</span></span>
            <input [(ngModel)]="clienteSearch" list="clientes-ee" placeholder="Digite o nome do cliente..." class="inp" [class.inp-error]="formErrors['clienteId']" (input)="onClienteInput()"/>
            <datalist id="clientes-ee">
              @for (c of clientes; track c.id) {
                <option [value]="c.nome"></option>
              }
            </datalist>
            @if (formErrors['clienteId']) { <span class="field-error">{{ formErrors['clienteId'] }}</span> }
          </label>
          <label class="field">
            <span class="field-label">Marca <span class="field-required">*</span></span>
            <input [(ngModel)]="form.marca" placeholder="Marca" class="inp" [class.inp-error]="formErrors['marca']"/>
            @if (formErrors['marca']) { <span class="field-error">{{ formErrors['marca'] }}</span> }
          </label>
          <label class="field">
            <span class="field-label">Modelo <span class="field-required">*</span></span>
            <input [(ngModel)]="form.modelo" placeholder="Modelo" class="inp" [class.inp-error]="formErrors['modelo']"/>
            @if (formErrors['modelo']) { <span class="field-error">{{ formErrors['modelo'] }}</span> }
          </label>
          <label class="field">
            <span class="field-label">Nº Série</span>
            <input [(ngModel)]="form.numeroSerie" placeholder="Nº Série" class="inp" [class.inp-error]="formErrors['serial']"/>
            @if (formErrors['serial']) { <span class="field-error">{{ formErrors['serial'] }}</span> }
          </label>
          <label class="field">
            <span class="field-label">IMEI / Patrimônio</span>
            <input [(ngModel)]="form.observacoes" placeholder="IMEI / Patrimônio" class="inp" [class.inp-error]="formErrors['imei']"/>
            @if (formErrors['imei']) { <span class="field-error">{{ formErrors['imei'] }}</span> }
          </label>
        </div>
        <label class="field field-area">
          <span class="field-label">Observações</span>
          <textarea [(ngModel)]="form.observacoes" placeholder="Observações" class="inp inp-area" rows="2"></textarea>
        </label>
        <button class="btn-primary" [disabled]="loading" (click)="salvar()">
          @if (loading) { Salvando... } @else { Salvar }
        </button>
        @if (erroGeral) {
          <p class="err">{{ erroGeral }}</p>
        }
      </div>
    }

    <div class="consult-card">
      <h3>Consultar</h3>
      <div class="scope-buttons">
        <button class="scope-btn" [class.active]="campo === 'id'" (click)="campo='id'">ID</button>
        <button class="scope-btn" [class.active]="campo === 'numeroSerie'" (click)="campo='serial'">Nº Série</button>
        <button class="scope-btn" [class.active]="campo === 'imei'" (click)="campo='imei'">IMEI</button>
        <button class="scope-btn" [class.active]="campo === 'cliente'" (click)="campo='cliente'">Cliente</button>
      </div>
      <div class="consult-row">
        <input [(ngModel)]="valor" (input)="consultar()" [placeholder]="'Buscar por ' + campo" class="inp"/>
      </div>
      @if (resultados.length > 0) {
        <div class="consult-result">
          <p class="consult-count">{{ resultados.length }} resultado(s)</p>
          @for (r of resultados; track r.id) {
            <div class="consult-item">
              <p><strong>ID:</strong> {{ r.id }}</p>
              <p><strong>Cliente:</strong> {{ r.cliente?.nome }}</p>
              <p><strong>Marca/Modelo:</strong> {{ r.marca }} {{ r.modelo }}</p>
              <p><strong>Serial:</strong> {{ r.numeroSerie || '-' }}</p>
              <p><strong>IMEI:</strong> {{ r.numeroSerie || '-' }}</p>
              <p><strong>Obs:</strong> {{ r.observacoes || '-' }}</p>
            </div>
          }
        </div>
      }
      @if (erro) {
        <p class="err">{{ erro }}</p>
      }
    </div>

    <div class="table-wrapper">
      @if (listLoading) {
        <p class="empty">Carregando...</p>
      } @else if (itens.length === 0) {
        <p class="empty">Nenhum equipamento cadastrado.</p>
      } @else {
        <table>
          <thead>
            <tr><th>ID</th><th>Cliente</th><th>Marca/Modelo</th><th>Serial</th><th>IMEI</th><th>Ações</th></tr>
          </thead>
          <tbody>
            @for (e of itens; track e.id) {
              <tr>
                <td>{{ e.id }}</td>
                <td>{{ e.cliente?.nome }}</td>
                <td>{{ e.marca }} {{ e.modelo }}</td>
                <td>{{ e.numeroSerie || '-' }}</td>
                <td>{{ e.numeroSerie || '-' }}</td>
                <td class="actions">
                  <button class="btn-sm btn-blue" (click)="editar(e)">Editar</button>
                  <button class="btn-sm btn-red" (click)="confirmExcluir(e)">Excluir</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>

    @if (showEditForm) {
      <div class="form-card">
        <h3>Editar Equipamento</h3>
        <div class="form-grid">
          <label class="field">
            <span class="field-label">Cliente <span class="field-required">*</span></span>
            <input [(ngModel)]="clienteSearch" list="clientes-ee" placeholder="Digite o nome do cliente..." class="inp" [class.inp-error]="formErrors['clienteId']" (input)="onClienteInput()"/>
            <datalist id="clientes-ee">
              @for (c of clientes; track c.id) {
                <option [value]="c.nome"></option>
              }
            </datalist>
            @if (formErrors['clienteId']) { <span class="field-error">{{ formErrors['clienteId'] }}</span> }
          </label>
          <label class="field">
            <span class="field-label">Marca <span class="field-required">*</span></span>
            <input [(ngModel)]="form.marca" placeholder="Marca" class="inp" [class.inp-error]="formErrors['marca']"/>
            @if (formErrors['marca']) { <span class="field-error">{{ formErrors['marca'] }}</span> }
          </label>
          <label class="field">
            <span class="field-label">Modelo <span class="field-required">*</span></span>
            <input [(ngModel)]="form.modelo" placeholder="Modelo" class="inp" [class.inp-error]="formErrors['modelo']"/>
            @if (formErrors['modelo']) { <span class="field-error">{{ formErrors['modelo'] }}</span> }
          </label>
          <label class="field">
            <span class="field-label">Nº Série</span>
            <input [(ngModel)]="form.numeroSerie" placeholder="Nº Série" class="inp" [class.inp-error]="formErrors['serial']"/>
            @if (formErrors['serial']) { <span class="field-error">{{ formErrors['serial'] }}</span> }
          </label>
          <label class="field">
            <span class="field-label">IMEI / Patrimônio</span>
            <input [(ngModel)]="form.observacoes" placeholder="IMEI / Patrimônio" class="inp" [class.inp-error]="formErrors['imei']"/>
            @if (formErrors['imei']) { <span class="field-error">{{ formErrors['imei'] }}</span> }
          </label>
        </div>
        <label class="field field-area">
          <span class="field-label">Observações</span>
          <textarea [(ngModel)]="form.observacoes" placeholder="Observações" class="inp inp-area" rows="2"></textarea>
        </label>
        <div class="form-actions">
          <button class="btn-primary" [disabled]="loading" (click)="salvar()">
            @if (loading) { Salvando... } @else { Salvar }
          </button>
          <button class="btn-sec" (click)="cancelar()">Cancelar</button>
        </div>
        @if (erroGeral) {
          <p class="err">{{ erroGeral }}</p>
        }
      </div>
    }

    <app-confirm-dialog
      [show]="confirm.show"
      [title]="confirm.title"
      [text]="confirm.text"
      [loading]="confirm.loading"
      (confirmar)="confirmOk()"
      (cancelar)="confirmCancel()"
    />

    @if (sucesso) {
      <p class="success">{{ sucesso }}</p>
    }
    @if (!showNewForm && !showEditForm && erroGeral) {
      <p class="err">{{ erroGeral }}</p>
    }
  `,
  styles: [`
    :host { display: flex; flex-direction: column; gap: var(--space-5); }
    .crud-bar { display: flex; gap: var(--space-2); }
    .form-card {
      background: var(--color-white); border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-xl); padding: var(--space-6);
      border-left: 3px solid var(--color-primary);
      box-shadow: var(--card-shadow);
    }
    .form-card h3 { font-size: var(--font-size-sm); font-weight: var(--font-weight-semibold); margin-bottom: var(--space-3); color: var(--color-text-primary); }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: var(--space-3); margin-bottom: var(--space-3); }
    .form-actions { display: flex; gap: var(--space-3); }
    .consult-card {
      background: var(--color-white); border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-xl); padding: var(--space-6);
      border-left: 3px solid var(--color-primary);
      box-shadow: var(--card-shadow);
    }
    .consult-card h3 { font-size: var(--font-size-sm); font-weight: var(--font-weight-semibold); margin-bottom: var(--space-3); color: var(--color-text-primary); }
    .scope-buttons { display: flex; gap: var(--space-2); margin-bottom: var(--space-3); flex-wrap: wrap; }
    .scope-btn {
      padding: var(--space-2) var(--space-4); font-size: var(--font-size-xs); font-weight: var(--font-weight-medium);
      background: var(--color-gray-100); color: var(--color-text-tertiary);
      border: 1px solid var(--color-gray-300); border-radius: var(--radius-full);
      cursor: pointer; transition: all var(--transition-fast);
    }
    .scope-btn:hover { color: var(--color-text-primary); border-color: var(--color-gray-400); }
    .scope-btn.active { background: var(--color-primary); color: #fff; border-color: var(--color-primary); }
    .consult-row { display: flex; gap: var(--space-2); align-items: center; }
    .consult-result {
      margin-top: var(--space-3); background: var(--color-gray-50);
      border-radius: var(--radius-md); padding: var(--space-3) var(--space-4);
      border: 1px solid var(--color-surface-border);
    }
    .consult-result p { margin-bottom: var(--space-1); font-size: var(--font-size-sm); }
    .consult-count { font-size: var(--font-size-xs); color: var(--color-text-tertiary); margin-bottom: var(--space-2); }
    .consult-item {
      padding: var(--space-2) 0; border-top: 1px solid var(--color-surface-border);
    }
    .consult-item:first-child { border-top: none; }
    .table-wrapper {
      background: var(--color-white); border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-lg); overflow-x: auto;
      box-shadow: var(--card-shadow);
    }
    table { width: 100%; border-collapse: collapse; min-width: 600px; }
    th, td { padding: var(--space-3) var(--space-4); text-align: left; font-size: var(--font-size-sm); }
    th {
      background: var(--color-gray-100); font-weight: var(--font-weight-semibold);
      color: var(--color-text-tertiary); text-transform: uppercase;
      font-size: var(--font-size-xs); letter-spacing: 0.05em;
      border-bottom: 1px solid var(--color-surface-border); white-space: nowrap;
    }
    td { color: var(--color-text-primary); border-bottom: 1px solid var(--color-surface-border); }
    tbody tr:last-child td { border-bottom: none; }
    tbody tr:hover td { background: var(--color-primary-light); }
    td.actions { white-space: nowrap; }
    td.actions .btn-sm + .btn-sm { margin-left: var(--space-2); }
    .empty { padding: var(--space-8); text-align: center; color: var(--color-text-tertiary); }
    .inp {
      background: var(--color-white); border: 1px solid var(--color-gray-300);
      border-radius: var(--radius-md); padding: var(--space-3);
      color: var(--color-text-primary); font-size: var(--font-size-sm);
      outline: none; transition: all var(--transition-fast); width: 100%;
    }
    .inp:focus { border-color: var(--color-primary); box-shadow: var(--focus-ring); background-color: var(--color-gray-50); }
    .inp-area { resize: vertical; font-family: inherit; }
    .field-required { color: var(--color-error); margin-left: var(--space-1); }
    .inp-error { border-color: var(--color-error); }
    .inp-error:focus { box-shadow: 0 0 0 3px rgba(255,59,48,0.1); }
    .field-error { display: block; color: var(--color-error); font-size: var(--font-size-xs); margin-top: var(--space-1); }
    .btn-primary {
      display: inline-flex; align-items: center; gap: var(--space-2);
      padding: var(--space-3) var(--space-6); background: var(--color-primary); color: #fff;
      border: none; border-radius: var(--radius-md); font-size: var(--font-size-sm); font-weight: var(--font-weight-semibold);
      cursor: pointer; transition: all var(--transition-fast); white-space: nowrap; font-family: inherit;
    }
    .btn-primary:hover { background: var(--color-primary-hover); transform: translateY(-1px); }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
    .btn-sec {
      padding: var(--space-3) var(--space-6); background: var(--color-gray-100); color: var(--color-text-primary);
      border: none; border-radius: var(--radius-md); font-size: var(--font-size-sm); font-weight: var(--font-weight-medium);
      cursor: pointer; transition: all var(--transition-fast); font-family: inherit;
    }
    .btn-sec:hover { background: var(--color-gray-200); }
    .btn-sm { padding: var(--space-2) var(--space-4); font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); border: none; border-radius: var(--radius-sm); cursor: pointer; transition: all var(--transition-fast); }
    .btn-blue { background: var(--color-primary); color: #fff; }
    .btn-blue:hover { background: var(--color-primary-hover); transform: translateY(-1px); }
    .btn-red { background: var(--color-error); color: #fff; }
    .btn-red:hover { background: var(--color-primary-hover); transform: translateY(-1px); }
    .err { color: var(--color-error); font-size: var(--font-size-sm); padding: var(--space-2) 0; }
    .err::before { content: '\u26A0'; }
    .success {
      color: var(--color-success); font-size: var(--font-size-sm); padding: var(--space-2) var(--space-4); font-weight: var(--font-weight-medium);
      background: var(--color-success-light); border: 1px solid rgba(52,199,89,0.15);
      border-radius: var(--radius-md);
    }
    .success::before { content: '\u2713'; font-weight: var(--font-weight-bold); }
  `]
})
export class EquipamentosCrudComponent implements OnInit, OnDestroy {
  constructor(
    private service: EquipamentosService,
    private clientesService: ClientesService,
    private cdr: ChangeDetectorRef,
    private el: ElementRef
  ) {}

  itens: Equipamento[] = [];
  clientes: Cliente[] = [];
  clienteSearch = '';
  onClienteInput() {
    const c = this.clientes.find(cl => cl.nome === this.clienteSearch);
    this.form.clienteId = c ? c.id : undefined;
  }
  showNewForm = false;
  showEditForm = false;
  editId: number | null = null;
  form: Partial<Equipamento> = {};
  loading = false;
  listLoading = false;
  campo = 'id';
  valor = '';
  resultados: Equipamento[] = [];
  erro = '';
  sucesso = '';
  erroGeral = '';
  formErrors: Record<string, string> = {};
  private destroy$ = new Subject<void>();
  confirm = { show: false, title: '', text: '', loading: false, item: null as Equipamento | null };

  ngOnInit() {
    this.clientesService.list({ limit: 100 }).pipe(takeUntil(this.destroy$)).subscribe({
      next: response => { this.clientes = (response.data || []).filter(c => c.ativo); },
      error: () => { this.erroGeral = 'Erro ao carregar clientes.'; this.cdr.detectChanges(); }
    });
    this.listar();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  listar() {
    this.listLoading = true;
    this.service.list({ limit: 100 }).pipe(takeUntil(this.destroy$)).subscribe({
      next: response => { this.itens = response.data || []; this.listLoading = false; this.cdr.detectChanges(); },
      error: () => { this.erroGeral = 'Erro ao carregar.'; this.listLoading = false; this.cdr.detectChanges(); }
    });
  }

  cancelar() {
    this.showNewForm = false;
    this.showEditForm = false;
    this.editId = null;
    this.form = {};
    this.formErrors = {};
    this.clienteSearch = '';
  }

  salvar() {
    this.formErrors = {};
    if (!this.form.clienteId) { this.formErrors['clienteId'] = 'Cliente é obrigatório.'; }
    if (!this.form.marca) { this.formErrors['marca'] = 'Marca é obrigatória.'; }
    if (!this.form.modelo) { this.formErrors['modelo'] = 'Modelo é obrigatório.'; }
    if (Object.keys(this.formErrors).length) return;
    if (this.form.numeroSerie) {
      const dupSerial = this.itens.find(e => e.id !== this.editId && e.numeroSerie === this.form.numeroSerie);
      if (dupSerial) { this.formErrors['serial'] = 'Já existe equipamento com este Nº de Série.'; return; }
    }
    if (this.form.observacoes) {
      const dupImei = this.itens.find(e => e.id !== this.editId && e.numeroSerie === this.form.observacoes);
      if (dupImei) { this.formErrors['imei'] = 'Já existe equipamento com este IMEI.'; return; }
    }
    this.loading = true;
    this.erroGeral = '';
    const c = this.clientes.find(cl => cl.id === this.form.clienteId);
    this.clienteSearch = c ? c.nome : '';
    if (this.editId) {
      const payload: UpdateEquipamentoRequest = {
        clienteId: this.form.clienteId!,
        marca: this.form.marca!,
        modelo: this.form.modelo!,
        numeroSerie: this.form.numeroSerie,
        observacoes: this.form.observacoes
      };
      const op = this.service.update(this.editId!, payload);
      op.pipe(takeUntil(this.destroy$)).subscribe({
        next: () => {
          this.loading = false;
          this.cancelar();
          this.sucesso = 'Equipamento atualizado.';
          this.cdr.detectChanges();
          setTimeout(() => { this.sucesso = ''; this.cdr.detectChanges(); }, 3000);
          this.listar();
        },
        error: () => { this.erroGeral = 'Erro ao atualizar.'; this.loading = false; this.cdr.detectChanges(); }
      });
    } else {
      const payload: CreateEquipamentoRequest = {
        clienteId: this.form.clienteId!,
        tipo: this.form.tipo ?? '',
        marca: this.form.marca!,
        modelo: this.form.modelo!,
        numeroSerie: this.form.numeroSerie,
        observacoes: this.form.observacoes
      };
      const op = this.service.create(payload);
      op.pipe(takeUntil(this.destroy$)).subscribe({
        next: () => {
          this.loading = false;
          this.cancelar();
          this.sucesso = 'Equipamento cadastrado.';
          this.cdr.detectChanges();
          setTimeout(() => { this.sucesso = ''; this.cdr.detectChanges(); }, 3000);
          this.listar();
        },
        error: () => { this.erroGeral = 'Erro ao cadastrar.'; this.loading = false; this.cdr.detectChanges(); }
      });
    }
  }

  toggleForm() {
    this.showNewForm = !this.showNewForm;
    this.showEditForm = false;
    this.editId = null;
    this.form = {};
    this.sucesso = '';
    this.erroGeral = '';
    this.formErrors = {};
    this.clienteSearch = '';
    if (this.showNewForm) this.scrollToForm();
  }

  private scrollToForm() {
    setTimeout(() => {
      const el = this.el.nativeElement.querySelector('.form-card');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        (el.querySelector('input, select, textarea') as HTMLElement)?.focus();
      }
    }, 100);
  }

  editar(e: Equipamento) {
    this.editId = e.id ?? null;
    this.form = { ...e };
    this.showNewForm = false;
    this.showEditForm = true;
    this.sucesso = '';
    this.erroGeral = '';
    this.formErrors = {};
    const c = this.clientes.find(cl => cl.id === e.clienteId);
    this.clienteSearch = c ? c.nome : '';
    this.scrollToForm();
  }

  confirmExcluir(e: Equipamento) {
    this.confirm = { show: true, title: 'Excluir Equipamento', text: `Excluir "${e.marca} ${e.modelo}"?`, loading: false, item: e };
  }
  confirmOk() {
    const e = this.confirm.item; if (!e?.id) return; this.confirm.loading = true;
    this.service.delete(e.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => { this.confirm = { show: false, title: '', text: '', loading: false, item: null }; this.sucesso = 'Equipamento excluído.'; this.cdr.detectChanges(); setTimeout(() => { this.sucesso = ''; this.cdr.detectChanges(); }, 3000); this.listar(); },
      error: () => { this.confirm.show = false; this.erroGeral = 'Erro ao excluir.'; this.cdr.detectChanges(); }
    });
  }
  confirmCancel() { this.confirm = { show: false, title: '', text: '', loading: false, item: null }; }

  private n(v: string): string {
    return v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  consultar() {
    this.erro = '';
    this.resultados = [];
    if (!this.valor) { this.cdr.detectChanges(); return; }
    const val = this.n(this.valor);
    if (this.campo === 'id') {
      this.resultados = this.itens.filter(e => String(e.id).includes(val));
      if (this.resultados.length === 0) this.erro = 'Não encontrado.';
    } else if (this.campo === 'cliente') {
      this.resultados = this.itens.filter(e => this.n(e.cliente?.nome ?? '').includes(val));
      if (this.resultados.length === 0) this.erro = 'Não encontrado.';
    } else {
      this.resultados = this.itens.filter(e => this.n(String(e[this.campo as keyof Equipamento] ?? '')).includes(val));
      if (this.resultados.length === 0) this.erro = 'Não encontrado.';
    }
    this.cdr.detectChanges();
  }
}
