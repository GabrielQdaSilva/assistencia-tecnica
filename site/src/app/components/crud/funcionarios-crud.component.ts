import { Component, OnInit, OnDestroy, ChangeDetectorRef, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { FuncionariosService } from '../../core/services/funcionarios.service';
import { Funcionario, HistoricoFuncionario } from '../../core/types/types';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-funcionarios-crud',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmDialogComponent],
  template: `
    <div class="crud-bar">
      <button class="btn-primary" (click)="toggleForm()">
        {{ showNewForm ? 'Cancelar' : '+ Novo Funcionário' }}
      </button>
    </div>

    @if (showNewForm) {
      <div class="form-card">
        <h3>Novo Funcionário</h3>
        <div class="form-grid">
          <label class="field">
            <span class="field-label">Nome<span class="field-required">*</span></span>
            <input [(ngModel)]="form.nome" placeholder="Nome" class="inp" [class.inp-error]="formErrors['nome']"/>
            @if (formErrors['nome']) { <span class="field-error">{{ formErrors['nome'] }}</span> }
          </label>
          <label class="field">
            <span class="field-label">Cargo<span class="field-required">*</span></span>
            <input [(ngModel)]="form.cargo" placeholder="Cargo" class="inp" [class.inp-error]="formErrors['cargo']"/>
            @if (formErrors['cargo']) { <span class="field-error">{{ formErrors['cargo'] }}</span> }
          </label>
          <label class="field">
            <span class="field-label">Telefone</span>
            <input [(ngModel)]="form.telefone" placeholder="Telefone" class="inp" [class.inp-error]="formErrors['telefone']"/>
            @if (formErrors['telefone']) { <span class="field-error">{{ formErrors['telefone'] }}</span> }
          </label>
          <label class="field">
            <span class="field-label">Email</span>
            <input [(ngModel)]="form.email" placeholder="Email" class="inp" [class.inp-error]="formErrors['email']"/>
            @if (formErrors['email']) { <span class="field-error">{{ formErrors['email'] }}</span> }
          </label>
          <label class="field">
            <span class="field-label">Salário</span>
            <input [(ngModel)]="form.salario" type="number" placeholder="Salário (R$)" class="inp" [class.inp-error]="formErrors['salario']"/>
            @if (formErrors['salario']) { <span class="field-error">{{ formErrors['salario'] }}</span> }
          </label>
          <label class="field">
            <span class="field-label">Senha</span>
            <input [(ngModel)]="form.senha" type="password" placeholder="Senha (admin)" class="inp"/>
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
        <button class="scope-btn" [class.active]="campo === 'cargo'" (click)="campo='cargo'">Cargo</button>
        <button class="scope-btn" [class.active]="campo === 'email'" (click)="campo='email'">Email</button>
        <button class="scope-btn" [class.active]="campo === 'telefone'" (click)="campo='telefone'">Telefone</button>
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
              <p><strong>Cargo:</strong> {{ r.cargo }}</p>
              <p><strong>Telefone:</strong> {{ r.telefone }}</p>
              <p><strong>Email:</strong> {{ r.email }}</p>
              <p><strong>Salário:</strong> {{ r.salario ? 'R$ ' + r.salario.toFixed(2) : '-' }}</p>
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
        <p class="empty">Nenhum funcionário cadastrado.</p>
      } @else {
        <table>
          <thead>
            <tr><th>ID</th><th>Nome</th><th>Cargo</th><th>Telefone</th><th>Email</th><th>Salário</th><th>Ações</th></tr>
          </thead>
          <tbody>
            @for (f of itens; track f.id) {
              <tr>
                <td>{{ f.id }}</td>
                <td>{{ f.nome }}</td>
                <td>{{ f.cargo }}</td>
                <td>{{ f.telefone }}</td>
                <td>{{ f.email }}</td>
                <td>{{ f.salario ? 'R$ ' + f.salario.toFixed(2) : '-' }}</td>
                <td class="actions">
                  <button class="btn-sm btn-blue" (click)="editar(f)">Editar</button>
                  <button class="btn-sm btn-red" (click)="confirmExcluir(f)">Excluir</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>

    @if (showEditForm) {
      <div class="form-card">
        <h3>Editar Funcionário</h3>
        <div class="form-grid">
          <label class="field">
            <span class="field-label">Nome<span class="field-required">*</span></span>
            <input [(ngModel)]="form.nome" placeholder="Nome" class="inp" [class.inp-error]="formErrors['nome']"/>
            @if (formErrors['nome']) { <span class="field-error">{{ formErrors['nome'] }}</span> }
          </label>
          <label class="field">
            <span class="field-label">Cargo<span class="field-required">*</span></span>
            <input [(ngModel)]="form.cargo" placeholder="Cargo" class="inp" [class.inp-error]="formErrors['cargo']"/>
            @if (formErrors['cargo']) { <span class="field-error">{{ formErrors['cargo'] }}</span> }
          </label>
          <label class="field">
            <span class="field-label">Telefone</span>
            <input [(ngModel)]="form.telefone" placeholder="Telefone" class="inp" [class.inp-error]="formErrors['telefone']"/>
            @if (formErrors['telefone']) { <span class="field-error">{{ formErrors['telefone'] }}</span> }
          </label>
          <label class="field">
            <span class="field-label">Email</span>
            <input [(ngModel)]="form.email" placeholder="Email" class="inp" [class.inp-error]="formErrors['email']"/>
            @if (formErrors['email']) { <span class="field-error">{{ formErrors['email'] }}</span> }
          </label>
          <label class="field">
            <span class="field-label">Salário</span>
            <input [(ngModel)]="form.salario" type="number" placeholder="Salário (R$)" class="inp" [class.inp-error]="formErrors['salario']"/>
            @if (formErrors['salario']) { <span class="field-error">{{ formErrors['salario'] }}</span> }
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
    :host { display: flex; flex-direction: column; gap: 24px; }
    .crud-bar { display: flex; gap: 8px; }
    .form-card {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 12px; padding: 24px;
      border-left: 3px solid var(--primary);
    }
    .form-card h3 { font-size: 1rem; font-weight: 600; margin-bottom: 16px; color: var(--text); }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 14px; margin-bottom: 16px; }
    .consult-card {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 12px; padding: 24px;
      border-left: 3px solid rgba(59,130,246,.4);
    }
    .consult-card h3 { font-size: 1rem; font-weight: 600; margin-bottom: 16px; color: var(--text); }
    .scope-buttons { display: flex; gap: 8px; margin-bottom: 14px; flex-wrap: wrap; }
    .scope-btn {
      padding: 7px 18px; font-size: .8rem; font-weight: 600;
      background: var(--surface-hover); color: var(--text-muted);
      border: 1px solid var(--border); border-radius: 20px;
      cursor: pointer; transition: all .2s;
    }
    .scope-btn:hover { color: var(--text); border-color: var(--text-muted); }
    .scope-btn.active { background: var(--primary); color: #fff; border-color: var(--primary); }
    .consult-row { display: flex; gap: 10px; align-items: center; }
    .consult-result {
      margin-top: 14px; background: var(--surface-hover);
      border-radius: 8px; padding: 16px 20px;
      border: 1px solid var(--border);
    }
    .consult-result p { margin-bottom: 6px; font-size: .9rem; }
    .consult-count { font-size: .8rem !important; color: var(--text-muted); margin-bottom: 12px !important; }
    .consult-item {
      padding: 12px 0; border-top: 1px solid var(--border);
    }
    .consult-item:first-child { border-top: none; }
    .table-wrapper {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 12px; overflow-x: auto;
    }
    table { width: 100%; border-collapse: collapse; min-width: 600px; }
    th, td { padding: 12px 16px; text-align: left; font-size: .85rem; }
    th {
      background: var(--surface-hover); font-weight: 600;
      color: var(--text-muted); text-transform: uppercase;
      font-size: .7rem; letter-spacing: .6px;
      border-bottom: 1px solid var(--border); white-space: nowrap;
    }
    td { color: var(--text); border-bottom: 1px solid var(--border); }
    tbody tr:last-child td { border-bottom: none; }
    tbody tr:hover td { background: rgba(59,130,246,.03); }
    td.actions { white-space: nowrap; }
    td.actions .btn-sm + .btn-sm { margin-left: 6px; }
    .empty { padding: 48px; text-align: center; color: var(--text-muted); }
    .inp {
      background: var(--bg); border: 1px solid var(--border);
      border-radius: 8px; padding: 11px 16px;
      color: var(--text); font-size: .9rem;
      outline: none; transition: all .2s; width: 100%;
    }
    .inp:focus { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(59,130,246,.1); }
    .btn-primary {
      display: inline-flex; align-items: center; gap: 8px;
      padding: 11px 24px; background: var(--primary); color: #fff;
      border: none; border-radius: 8px; font-size: .9rem; font-weight: 600;
      cursor: pointer; transition: all .2s; white-space: nowrap;
    }
    .btn-primary:hover { background: var(--primary-hover); transform: translateY(-1px); }
    .btn-primary:disabled { opacity: .5; cursor: not-allowed; transform: none; }
    .btn-sec {
      padding: 11px 24px; background: var(--surface-hover); color: var(--text);
      border: 1px solid var(--border); border-radius: 8px; font-size: .9rem; font-weight: 600;
      cursor: pointer; transition: all .2s;
    }
    .btn-sec:hover { background: var(--border); }
    .form-actions { display: flex; gap: 10px; margin-top: 16px; }
    .btn-sm { padding: 7px 16px; font-size: .8rem; font-weight: 600; border: none; border-radius: 6px; cursor: pointer; transition: all .2s; }
    .btn-blue { background: var(--primary); color: #fff; }
    .btn-blue:hover { background: var(--primary-hover); transform: translateY(-1px); }
    .btn-red { background: var(--danger); color: #fff; }
    .btn-red:hover { background: var(--danger-hover); transform: translateY(-1px); }
    .err { color: var(--danger); font-size: .9rem; padding: 10px 0; display: flex; align-items: center; gap: 6px; }
    .err::before { content: '⚠'; }
    .success {
      color: var(--success); font-size: .9rem; padding: 10px 16px; font-weight: 500;
      background: rgba(34,197,94,.08); border: 1px solid rgba(34,197,94,.15);
      border-radius: 8px; display: flex; align-items: center; gap: 6px;
    }
    .success::before { content: '✓'; font-weight: 700; }
    .inp-error { border-color: var(--danger); }
    .inp-error:focus { box-shadow: 0 0 0 3px rgba(239,68,68,.1); }
    .field-required { color: var(--danger); margin-left: 2px; }
    .field-erroror { display: block; color: var(--danger); font-size: .75rem; margin-top: 4px; }
  `]
})
export class FuncionariosCrudComponent implements OnInit, OnDestroy {
  constructor(private service: FuncionariosService, private cdr: ChangeDetectorRef, private el: ElementRef, public auth: AuthService) {}

  itens: Funcionario[] = [];
  showNewForm = false;
  showEditForm = false;
  editId: number | null = null;
  form: Partial<Funcionario> = {};
  loading = false;
  listLoading = false;
  campo = 'id';
  valor = '';
  resultados: Funcionario[] = [];
  erro = '';
  sucesso = '';
  erroGeral = '';
  formErrors: Record<string, string> = {};

  private destroy$ = new Subject<void>();
  confirm = { show: false, title: '', text: '', loading: false, item: null as Funcionario | null };

  ngOnInit() { this.listar(); }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private maskTel(v: string): string {
    const d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return `(${d}`;
    if (d.length <= 6) return `(${d.slice(0,2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`;
    return `(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`;
  }

  listar() {
    this.listLoading = true;
    this.service.list({ limit: 100 }).pipe(takeUntil(this.destroy$)).subscribe({
      next: d => { this.itens = d; this.listLoading = false; this.cdr.detectChanges(); },
      error: () => { this.erroGeral = 'Erro ao carregar.'; this.listLoading = false; this.cdr.detectChanges(); }
    });
  }

  salvar() {
    this.formErrors = {};
    if (!this.form.nome) { this.formErrors['nome'] = 'Nome é obrigatório.'; }
    if (!this.form.cargo) { this.formErrors['cargo'] = 'Cargo é obrigatório.'; }
    if (this.form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.form.email)) {
      this.formErrors['email'] = 'Email inválido.';
    }
    if (this.form.salario && this.form.salario < 0) {
      this.formErrors['salario'] = 'Salário não pode ser negativo.';
    }
    if (Object.keys(this.formErrors).length) return;
    const dup = this.itens.find(f =>
      f.id !== this.editId && (
        f.nome.toLowerCase() === this.form.nome?.toLowerCase() ||
        (this.form.email && f.email.toLowerCase() === this.form.email.toLowerCase()) ||
        (this.form.telefone && f.telefone === this.form.telefone)
      )
    );
    if (dup) {
      this.erroGeral = 'Já existe um funcionário com este nome, email ou telefone.';
      return;
    }

    this.loading = true;
    this.erroGeral = '';
    const editando = !!this.editId;
    const user = this.auth.getUser();
    const responsavel = user?.nome ?? 'Sistema';

    let op: any;
    if (editando) {
      const original = this.itens.find(f => f.id === this.editId);
      const historico: HistoricoFuncionario[] = [];
      const campos: (keyof Funcionario)[] = ['nome', 'cargo', 'telefone', 'email', 'salario'];
      for (const campo of campos) {
        const ant = String(original?.[campo] ?? '');
        const novo = String(this.form[campo] ?? '');
        if (ant !== novo) {
          historico.push({ campo, valorAnterior: ant, valorNovo: novo, data: new Date().toISOString(), responsavel });
        }
      }
      op = this.service.update({ ...this.form as Funcionario, id: this.editId!, historico: [...(original?.historico ?? []), ...historico] });
    } else {
      op = this.service.create(this.form as Funcionario);
    }

    op.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.loading = false;
        this.showNewForm = false;
        this.showEditForm = false;
        this.editId = null;
        this.form = {};
        this.sucesso = editando ? 'Funcionário atualizado.' : 'Funcionário cadastrado.';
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
    this.form = {};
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

  editar(f: Funcionario) {
    this.editId = f.id ?? null;
    this.form = { ...f, senha: undefined };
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
    this.form = {};
    this.erroGeral = '';
    this.formErrors = {};
  }

  confirmExcluir(f: Funcionario) {
    this.confirm = { show: true, title: 'Excluir Funcionário', text: `Excluir "${f.nome}"? Esta ação não pode ser desfeita.`, loading: false, item: f };
  }
  confirmOk() {
    const f = this.confirm.item; if (!f?.id) return; this.confirm.loading = true;
    this.service.delete(f.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => { this.confirm = { show: false, title: '', text: '', loading: false, item: null }; this.sucesso = 'Funcionário excluído.'; this.cdr.detectChanges(); setTimeout(() => { this.sucesso = ''; this.cdr.detectChanges(); }, 3000); this.listar(); },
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
      this.resultados = this.itens.filter(f => String(f.id).includes(val));
      if (this.resultados.length === 0) this.erro = 'Não encontrado.';
    } else {
      this.resultados = this.itens.filter(f => this.n(String(f[this.campo as keyof Funcionario] ?? '')).includes(val));
      if (this.resultados.length === 0) this.erro = 'Não encontrado.';
    }
    this.cdr.detectChanges();
  }
}
