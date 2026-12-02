import { Component, OnInit, OnDestroy, ChangeDetectorRef, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { ClientesService } from '../../core/services/clientes.service';
import { Cliente, CreateClienteRequest, UpdateClienteRequest } from '../../core/types/api';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-clientes-crud',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmDialogComponent],
  template: `
    <div class="crud-bar">
      <button class="btn-primary" (click)="toggleForm()">
        {{ showNewForm ? 'Cancelar' : '+ Novo Cliente' }}
      </button>
    </div>

    @if (showNewForm) {
      <div class="form-card">
        <h3>Novo Cliente</h3>
        <div class="form-grid">
          <label class="field">
            <span class="field-label">Nome <span class="field-required">*</span></span>
            <input [(ngModel)]="form.nome" placeholder="Nome" class="inp" [class.inp-error]="formErrors['nome']"/>
            @if (formErrors['nome']) {
              <span class="field-error">{{ formErrors['nome'] }}</span>
            }
          </label>
          <label class="field">
            <span class="field-label">Tipo</span>
            <select [(ngModel)]="form.tipo" class="inp">
              <option value="PF">Pessoa Física</option>
              <option value="PJ">Pessoa Jurídica</option>
            </select>
          </label>
          <label class="field">
            <span class="field-label">{{ form.tipo === 'PJ' ? 'CNPJ' : 'CPF' }}</span>
            <input [(ngModel)]="form.cpfCnpj" [placeholder]="form.tipo === 'PJ' ? 'CNPJ' : 'CPF'" class="inp" [class.inp-error]="formErrors['cpfCnpj']"/>
            @if (formErrors['cpfCnpj']) {
              <span class="field-error">{{ formErrors['cpfCnpj'] }}</span>
            }
          </label>
          <label class="field">
            <span class="field-label">Telefone</span>
            <input [(ngModel)]="form.telefone" placeholder="Telefone" class="inp"/>
          </label>
          <label class="field">
            <span class="field-label">Email <span class="field-required">*</span></span>
            <input [(ngModel)]="form.email" placeholder="Email" class="inp" [class.inp-error]="formErrors['email']"/>
            @if (formErrors['email']) {
              <span class="field-error">{{ formErrors['email'] }}</span>
            }
          </label>
          <label class="field">
            <span class="field-label">Endereço</span>
            <input [(ngModel)]="form.endereco" placeholder="Endereço" class="inp"/>
          </label>
        </div>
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
        <button class="scope-btn" [class.active]="campo === 'nome'" (click)="campo='nome'">Nome</button>
        <button class="scope-btn" [class.active]="campo === 'cpfCnpj'" (click)="campo='cpfCnpj'">CPF/CNPJ</button>
        <button class="scope-btn" [class.active]="campo === 'email'" (click)="campo='email'">Email</button>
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
              <p><strong>Nome:</strong> {{ r.nome }}</p>
              <p><strong>{{ r.tipo === 'PJ' ? 'CNPJ' : 'CPF' }}:</strong> {{ r.cpfCnpj }}</p>
              <p><strong>Telefone:</strong> {{ r.telefone }}</p>
              <p><strong>Email:</strong> {{ r.email }}</p>
              <p><strong>Endereço:</strong> {{ r.endereco }}</p>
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
      } @else if (ativos.length === 0) {
        <p class="empty">Nenhum cliente ativo encontrado.</p>
      } @else {
        <table>
          <thead>
            <tr><th>ID</th><th>Nome</th><th>Tipo</th><th>CPF/CNPJ</th><th>Telefone</th><th>Email</th><th>Ações</th></tr>
          </thead>
          <tbody>
            @for (c of ativos; track c.id) {
              <tr>
                <td>{{ c.id }}</td>
                <td>{{ c.nome }}</td>
                <td>{{ c.tipo }}</td>
                <td>{{ c.cpfCnpj }}</td>
                <td>{{ c.telefone }}</td>
                <td>{{ c.email }}</td>
                <td class="actions">
                  <button class="btn-sm btn-blue" (click)="editar(c)">Editar</button>
                  <button class="btn-sm btn-red" (click)="confirmExcluir(c)">Excluir</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>

    @if (showEditForm) {
      <div class="form-card">
        <h3>Editar Cliente</h3>
        <div class="form-grid">
          <label class="field">
            <span class="field-label">Nome <span class="field-required">*</span></span>
            <input [(ngModel)]="form.nome" placeholder="Nome" class="inp" [class.inp-error]="formErrors['nome']"/>
            @if (formErrors['nome']) {
              <span class="field-error">{{ formErrors['nome'] }}</span>
            }
          </label>
          <label class="field">
            <span class="field-label">Tipo</span>
            <select [(ngModel)]="form.tipo" class="inp">
              <option value="PF">Pessoa Física</option>
              <option value="PJ">Pessoa Jurídica</option>
            </select>
          </label>
          <label class="field">
            <span class="field-label">{{ form.tipo === 'PJ' ? 'CNPJ' : 'CPF' }}</span>
            <input [(ngModel)]="form.cpfCnpj" [placeholder]="form.tipo === 'PJ' ? 'CNPJ' : 'CPF'" class="inp" [class.inp-error]="formErrors['cpfCnpj']"/>
            @if (formErrors['cpfCnpj']) {
              <span class="field-error">{{ formErrors['cpfCnpj'] }}</span>
            }
          </label>
          <label class="field">
            <span class="field-label">Telefone</span>
            <input [(ngModel)]="form.telefone" placeholder="Telefone" class="inp"/>
          </label>
          <label class="field">
            <span class="field-label">Email <span class="field-required">*</span></span>
            <input [(ngModel)]="form.email" placeholder="Email" class="inp" [class.inp-error]="formErrors['email']"/>
            @if (formErrors['email']) {
              <span class="field-error">{{ formErrors['email'] }}</span>
            }
          </label>
          <label class="field">
            <span class="field-label">Endereço</span>
            <input [(ngModel)]="form.endereco" placeholder="Endereço" class="inp"/>
          </label>
        </div>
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
      border: 1px solid var(--color-gray-300); border-radius: var(--radius-md); font-size: var(--font-size-sm); font-weight: var(--font-weight-medium);
      cursor: pointer; transition: all var(--transition-fast); font-family: inherit;
    }
    .btn-sec:hover { background: var(--color-gray-200); }
    .form-actions { display: flex; gap: var(--space-3); margin-top: var(--space-4); }
    .btn-sm { padding: var(--space-2) var(--space-4); font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); border: none; border-radius: var(--radius-sm); cursor: pointer; transition: all var(--transition-fast); }
    .btn-blue { background: var(--color-primary); color: #fff; }
    .btn-blue:hover { background: var(--color-primary-hover); transform: translateY(-1px); }
    .btn-red { background: var(--color-error); color: #fff; }
    .btn-red:hover { background: var(--color-primary-hover); transform: translateY(-1px); }
    .err { color: var(--color-error); font-size: var(--font-size-sm); padding: var(--space-2) 0; display: flex; align-items: center; gap: var(--space-2); }
    .err::before { content: '\u26A0'; }
    .success {
      color: var(--color-success); font-size: var(--font-size-sm); padding: var(--space-2) var(--space-4); font-weight: var(--font-weight-medium);
      background: var(--color-success-light); border: 1px solid rgba(52,199,89,0.15);
      border-radius: var(--radius-md); display: flex; align-items: center; gap: var(--space-2);
    }
    .success::before { content: '\u2713'; font-weight: var(--font-weight-bold); }
    .inp-error { border-color: var(--color-error); }
    .inp-error:focus { box-shadow: 0 0 0 3px rgba(255,59,48,0.1); }
    .field-required { color: var(--color-error); margin-left: var(--space-1); }
    .field-error { display: block; color: var(--color-error); font-size: var(--font-size-xs); margin-top: var(--space-1); }
  `]
})
export class ClientesCrudComponent implements OnInit, OnDestroy {
  constructor(private service: ClientesService, private cdr: ChangeDetectorRef, private el: ElementRef, public auth: AuthService) {}

  todos: Cliente[] = [];
  showNewForm = false;
  showEditForm = false;
  editId: number | null = null;
  form: Partial<Cliente> = { tipo: 'PF', ativo: true };
  loading = false;
  listLoading = false;
  campo = 'id';
  valor = '';
  resultados: Cliente[] = [];
  erro = '';
  sucesso = '';
  erroGeral = '';
  formErrors: Record<string, string> = {};
  confirm = { show: false, title: '', text: '', loading: false, item: null as Cliente | null };

  get ativos() { return this.todos.filter(c => c.ativo); }

  private maskTel(v: string): string {
    const d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return `(${d}`;
    if (d.length <= 6) return `(${d.slice(0,2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`;
    return `(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`;
  }

  private maskCpfCnpj(v: string): string {
    const d = v.replace(/\D/g, '').slice(0, 14);
    if (this.form.tipo === 'PJ') {
      if (d.length <= 2) return d;
      if (d.length <= 5) return `${d.slice(0,2)}.${d.slice(2)}`;
      if (d.length <= 8) return `${d.slice(0,2)}.${d.slice(2,5)}.${d.slice(5)}`;
      if (d.length <= 12) return `${d.slice(0,2)}.${d.slice(2,5)}.${d.slice(5,8)}/${d.slice(8)}`;
      return `${d.slice(0,2)}.${d.slice(2,5)}.${d.slice(5,8)}/${d.slice(8,12)}-${d.slice(12)}`;
    }
    if (d.length <= 3) return d;
    if (d.length <= 6) return `${d.slice(0,3)}.${d.slice(3)}`;
    if (d.length <= 9) return `${d.slice(0,3)}.${d.slice(3,6)}.${d.slice(6)}`;
    return `${d.slice(0,3)}.${d.slice(3,6)}.${d.slice(6,9)}-${d.slice(9)}`;
  }

  private destroy$ = new Subject<void>();

  ngOnInit() {
    this.listar();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  listar() {
    this.listLoading = true;
    this.service.list({ limit: 100 }).pipe(takeUntil(this.destroy$)).subscribe({
      next: response => { this.todos = response.data || []; this.listLoading = false; this.cdr.detectChanges(); },
      error: () => { this.erroGeral = 'Erro ao carregar.'; this.listLoading = false; this.cdr.detectChanges(); }
    });
  }

  salvar() {
    this.formErrors = {};
    if (!this.form.nome) { this.formErrors['nome'] = 'Nome é obrigatório.'; }
    if (!this.form.email) { this.formErrors['email'] = 'Email é obrigatório.'; }
    if (this.form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.form.email)) {
      this.formErrors['email'] = 'Email inválido.';
    }
    if (this.form.tipo === 'PF') {
      const cpf = (this.form.cpfCnpj ?? '').replace(/\D/g, '');
      if (cpf.length > 0 && cpf.length !== 11) {
        this.formErrors['cpfCnpj'] = 'CPF deve ter 11 dígitos.';
      }
    }
    if (this.form.tipo === 'PJ') {
      const cnpj = (this.form.cpfCnpj ?? '').replace(/\D/g, '');
      if (cnpj.length > 0 && cnpj.length !== 14) {
        this.formErrors['cpfCnpj'] = 'CNPJ deve ter 14 dígitos.';
      }
    }
    if (Object.keys(this.formErrors).length) return;
    const dup = this.todos.find(c =>
      c.id !== this.editId && (
        c.nome.toLowerCase() === this.form.nome?.toLowerCase() ||
        (this.form.email && (c.email ?? '').toLowerCase() === this.form.email.toLowerCase()) ||
        (this.form.cpfCnpj && c.cpfCnpj === this.form.cpfCnpj)
      )
    );
    if (dup) {
      this.erroGeral = 'Já existe um cliente com este nome, email ou CPF/CNPJ.';
      return;
    }
    this.loading = true;
    this.erroGeral = '';
    const editando = !!this.editId;
    const user = this.auth.getUser();
    const responsavel = user?.nome ?? 'Sistema';

    let op: any;
    if (editando) {
      const original = this.todos.find(c => c.id === this.editId);
        }
      }
      const payload: Cliente = { ...this.form as Cliente, ativo: true, historico: [...(original?.historico ?? []), ...historico] };
      op = this.service.update(this.editId!, payload);
    } else {
      const payload: CreateClienteRequest = { ...this.form as Partial<Cliente>, ativo: true, tipo: this.form.tipo || 'PF' };
      op = this.service.create(payload);
    }

    op.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.loading = false;
        this.showNewForm = false;
        this.showEditForm = false;
        this.editId = null;
        this.form = { tipo: 'PF', ativo: true };
        this.sucesso = editando ? 'Cliente atualizado.' : 'Cliente cadastrado.';
        this.cdr.detectChanges();
        setTimeout(() => { this.sucesso = ''; this.cdr.detectChanges(); }, 3000);
        this.listar();
      },
      error: () => { this.erroGeral = 'Erro ao salvar.'; this.loading = false; this.cdr.detectChanges(); }
    });
  }

  toggleForm() {
    this.showNewForm = !this.showNewForm;
    this.showEditForm = false;
    this.editId = null;
    this.form = { tipo: 'PF', ativo: true };
    this.sucesso = '';
    this.erroGeral = '';
    this.formErrors = {};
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

  editar(c: Cliente) {
    this.editId = c.id ?? null;
    this.form = { ...c };
    this.showNewForm = false;
    this.showEditForm = true;
    this.sucesso = '';
    this.erroGeral = '';
    this.formErrors = {};
    this.scrollToForm();
  }

  cancelar() {
    this.showNewForm = false;
    this.showEditForm = false;
    this.editId = null;
    this.form = { tipo: 'PF', ativo: true };
    this.erroGeral = '';
    this.formErrors = {};
  }

  confirmExcluir(c: Cliente) {
    this.confirm = { show: true, title: 'Excluir Cliente', text: `Excluir "${c.nome}"? Esta ação não pode ser desfeita.`, loading: false, item: c };
  }
  confirmOk() {
    const c = this.confirm.item; if (!c?.id) return; this.confirm.loading = true;
    this.service.delete(c.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.confirm = { show: false, title: '', text: '', loading: false, item: null };
        this.sucesso = 'Cliente excluído.';
        this.cdr.detectChanges();
        setTimeout(() => { this.sucesso = ''; this.cdr.detectChanges(); }, 3000); this.listar();
      },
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
      this.resultados = this.ativos.filter(c => String(c.id).includes(val));
      if (this.resultados.length === 0) this.erro = 'Não encontrado.';
    } else {
      this.resultados = this.ativos.filter(c => this.n(String(c[this.campo as keyof Cliente] ?? '')).includes(val));
      if (this.resultados.length === 0) this.erro = 'Não encontrado.';
    }
    this.cdr.detectChanges();
  }
}
