import { Component, OnInit, OnDestroy, ChangeDetectorRef, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { EstoqueService } from '../../core/services/estoque.service';
import { EstoqueItem, CreateEstoqueRequest, UpdateEstoqueRequest } from '../../core/types/api';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-estoque-crud',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmDialogComponent],
  template: `
    <div class="crud-bar">
      <button class="btn-primary" (click)="toggleForm()">
        {{ showNewForm ? 'Cancelar' : '+ Nova Peça' }}
      </button>
    </div>

    @if (showNewForm) {
      <div class="form-card">
        <h3>Nova Peça</h3>
        <div class="form-grid">
          <label class="field">
            <span class="field-label">Peça <span class="field-required">*</span></span>
            <input [(ngModel)]="form.nome" placeholder="Nome da peça" class="inp" [class.inp-error]="formErrors['nome']"/>
            @if (formErrors['nome']) { <span class="field-error">{{ formErrors['nome'] }}</span> }
          </label>
          <label class="field">
            <span class="field-label">Categoria <span class="field-required">*</span></span>
            <select [(ngModel)]="form.categoria" class="inp" [class.inp-error]="formErrors['categoria']">
              <option value="">Categoria</option>
              <option value="Tela">Tela</option>
              <option value="Bateria">Bateria</option>
              <option value="Fonte">Fonte</option>
              <option value="Armazenamento">Armazenamento</option>
              <option value="Memória">Memória</option>
              <option value="Consumível">Consumível</option>
              <option value="Outro">Outro</option>
            </select>
            @if (formErrors['categoria']) { <span class="field-error">{{ formErrors['categoria'] }}</span> }
          </label>
          <label class="field">
            <span class="field-label">Quantidade <span class="field-required">*</span></span>
            <input [(ngModel)]="form.quantidade" type="number" placeholder="Quantidade" class="inp" [class.inp-error]="formErrors['quantidade']"/>
            @if (formErrors['quantidade']) { <span class="field-error">{{ formErrors['quantidade'] }}</span> }
          </label>
          <label class="field">
            <span class="field-label">Estoque Mínimo</span>
            <input [(ngModel)]="form.estoqueMinimo" type="number" placeholder="Estoque mínimo" class="inp" [class.inp-error]="formErrors['estoqueMinimo']"/>
          </label>
          <label class="field">
            <span class="field-label">Custo (R$)</span>
            <input [(ngModel)]="form.valorCusto" type="number" placeholder="Custo (R$)" class="inp"/>
          </label>
          <label class="field">
            <span class="field-label">Venda (R$)</span>
            <input [(ngModel)]="form.valorVenda" type="number" placeholder="Venda (R$)" class="inp"/>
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

    @if (baixoEstoque.length > 0) {
      <div class="alert-card">
        <strong>⚠ Estoque baixo:</strong>
        @for (p of baixoEstoque; track p.id) {
          <span class="alert-item">{{ p.nome }} ({{ p.quantidade }}/{{ p.estoqueMinimo }})</span>
        }
      </div>
    }

    <div class="consult-card">
      <h3>Consultar</h3>
      <div class="scope-buttons">
        <button class="scope-btn" [class.active]="campo === 'id'" (click)="campo='id'">ID</button>
        <button class="scope-btn" [class.active]="campo === 'nome'" (click)="campo='nome'">Nome</button>
        <button class="scope-btn" [class.active]="campo === 'categoria'" (click)="campo='categoria'">Categoria</button>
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
              <p><strong>Categoria:</strong> {{ r.categoria }}</p>
              <p><strong>Quantidade:</strong> {{ r.quantidade }}</p>
              <p><strong>Estoque Mínimo:</strong> {{ r.estoqueMinimo }}</p>
              <p><strong>Custo:</strong> R$ {{ r.valorCusto.toFixed(2) }}</p>
              <p><strong>Venda:</strong> R$ {{ r.valorVenda.toFixed(2) }}</p>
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
        <p class="empty">Nenhuma peça cadastrada.</p>
      } @else {
        <table>
          <thead>
            <tr><th>ID</th><th>Nome</th><th>Cat.</th><th>Qtd</th><th>Mínimo</th><th>Custo</th><th>Venda</th><th>Margem</th><th>Ações</th></tr>
          </thead>
          <tbody>
            @for (p of itens; track p.id) {
              <tr [class.low-stock]="p.quantidade <= p.estoqueMinimo">
                <td>{{ p.id }}</td>
                <td>{{ p.nome }}</td>
                <td>{{ p.categoria }}</td>
                <td [class.text-danger]="p.quantidade <= p.estoqueMinimo">{{ p.quantidade }}</td>
                <td>{{ p.estoqueMinimo }}</td>
                <td>R$ {{ p.valorCusto.toFixed(2) }}</td>
                <td>R$ {{ p.valorVenda.toFixed(2) }}</td>
                <td [class.text-success]="margem(p) >= 40">{{ margem(p) }}%</td>
                <td class="actions">
                  <button class="btn-sm btn-blue" (click)="editar(p)">Editar</button>
                  <button class="btn-sm btn-red" (click)="confirmExcluir(p)">Excluir</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>

    @if (showEditForm) {
      <div class="form-card">
        <h3>Editar Peça</h3>
        <div class="form-grid">
          <label class="field">
            <span class="field-label">Peça <span class="field-required">*</span></span>
            <input [(ngModel)]="form.nome" placeholder="Nome da peça" class="inp" [class.inp-error]="formErrors['nome']"/>
            @if (formErrors['nome']) { <span class="field-error">{{ formErrors['nome'] }}</span> }
          </label>
          <label class="field">
            <span class="field-label">Categoria <span class="field-required">*</span></span>
            <select [(ngModel)]="form.categoria" class="inp" [class.inp-error]="formErrors['categoria']">
              <option value="">Categoria</option>
              <option value="Tela">Tela</option>
              <option value="Bateria">Bateria</option>
              <option value="Fonte">Fonte</option>
              <option value="Armazenamento">Armazenamento</option>
              <option value="Memória">Memória</option>
              <option value="Consumível">Consumível</option>
              <option value="Outro">Outro</option>
            </select>
            @if (formErrors['categoria']) { <span class="field-error">{{ formErrors['categoria'] }}</span> }
          </label>
          <label class="field">
            <span class="field-label">Quantidade <span class="field-required">*</span></span>
            <input [(ngModel)]="form.quantidade" type="number" placeholder="Quantidade" class="inp" [class.inp-error]="formErrors['quantidade']"/>
            @if (formErrors['quantidade']) { <span class="field-error">{{ formErrors['quantidade'] }}</span> }
          </label>
          <label class="field">
            <span class="field-label">Estoque Mínimo</span>
            <input [(ngModel)]="form.estoqueMinimo" type="number" placeholder="Estoque mínimo" class="inp" [class.inp-error]="formErrors['estoqueMinimo']"/>
          </label>
          <label class="field">
            <span class="field-label">Custo (R$)</span>
            <input [(ngModel)]="form.valorCusto" type="number" placeholder="Custo (R$)" class="inp"/>
          </label>
          <label class="field">
            <span class="field-label">Venda (R$)</span>
            <input [(ngModel)]="form.valorVenda" type="number" placeholder="Venda (R$)" class="inp"/>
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
    .alert-card {
      background: var(--color-warning-light); border: 1px solid rgba(255,159,10,0.2);
      border-radius: var(--radius-md); padding: var(--space-3) var(--space-4);
      display: flex; align-items: center; gap: var(--space-3); flex-wrap: wrap;
      font-size: var(--font-size-sm); color: var(--color-warning);
    }
    .alert-item {
      background: var(--color-warning-light); padding: var(--space-1) var(--space-3);
      border-radius: var(--radius-sm); font-size: var(--font-size-xs); font-weight: var(--font-weight-medium);
    }
    .form-card {
      background: var(--color-white); border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-xl); padding: var(--space-6);
      border-left: 3px solid var(--color-primary);
      box-shadow: var(--card-shadow);
    }
    .form-card h3 { font-size: var(--font-size-sm); font-weight: var(--font-weight-semibold); margin-bottom: var(--space-3); color: var(--color-text-primary); }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: var(--space-3); margin-bottom: var(--space-3); }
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
    .table-wrapper {
      background: var(--color-white); border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-lg); overflow-x: auto;
      box-shadow: var(--card-shadow);
    }
    table { width: 100%; border-collapse: collapse; min-width: 700px; }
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
    .low-stock td { background: rgba(255,159,10,0.04) !important; }
    .text-danger { color: var(--color-error); font-weight: var(--font-weight-bold); }
    .text-success { color: var(--color-success); font-weight: var(--font-weight-semibold); }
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
    .inp-error { border-color: var(--color-error); }
    .inp-error:focus { border-color: var(--color-error); box-shadow: 0 0 0 3px rgba(255,59,48,0.1); }
    .field-required { color: var(--color-error); margin-left: var(--space-1); }
    .field-error { color: var(--color-error); font-size: var(--font-size-xs); margin-top: var(--space-1); display: block; }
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
    .consult-count { font-size: var(--font-size-xs); color: var(--color-text-tertiary); margin-bottom: var(--space-2); }
    .consult-item {
      padding: var(--space-2) 0; border-top: 1px solid var(--color-surface-border);
    }
    .consult-item:first-child { border-top: none; }
    .err { color: var(--color-error); font-size: var(--font-size-sm); padding: var(--space-2) 0; display: flex; align-items: center; gap: var(--space-2); }
    .err::before { content: '\u26A0'; }
    .success {
      color: var(--color-success); font-size: var(--font-size-sm); padding: var(--space-2) var(--space-4); font-weight: var(--font-weight-medium);
      background: var(--color-success-light); border: 1px solid rgba(52,199,89,0.15);
      border-radius: var(--radius-md); display: flex; align-items: center; gap: var(--space-2);
    }
    .success::before { content: '\u2713'; font-weight: var(--font-weight-bold); }
  `]
})
export class EstoqueCrudComponent implements OnInit, OnDestroy {
  constructor(private service: EstoqueService, private cdr: ChangeDetectorRef, private el: ElementRef) {}

  itens: EstoqueItem[] = [];
  showNewForm = false;
  showEditForm = false;
  editId: number | null = null;
  form: Partial<EstoqueItem> = {};
  loading = false;
  listLoading = false;
  campo = 'id';
  valor = '';
  resultados: EstoqueItem[] = [];
  erro = '';
  sucesso = '';
  erroGeral = '';
  formErrors: Record<string, string> = {};
  confirm = { show: false, title: '', text: '', loading: false, item: null as EstoqueItem | null };

  get baixoEstoque() { return this.itens.filter(p => p.quantidade <= p.estoqueMinimo); }

  margem(p: EstoqueItem) {
    if (!p.valorVenda) return 0;
    return Math.round((1 - p.valorCusto / p.valorVenda) * 100);
  }

  private destroy$ = new Subject<void>();

  ngOnInit() { this.listar(); }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  listar() {
    this.listLoading = true;
    this.service.list({ limit: 100 }).pipe(takeUntil(this.destroy$)).subscribe({
      next: d => { this.itens = d.data || []; this.listLoading = false; this.cdr.detectChanges(); },
      error: () => { this.erroGeral = 'Erro ao carregar.'; this.listLoading = false; this.cdr.detectChanges(); }
    });
  }

  cancelar() {
    this.showNewForm = false;
    this.showEditForm = false;
    this.editId = null;
    this.form = {};
    this.formErrors = {};
  }

  salvar() {
    this.formErrors = {};
    if (!this.form.nome) { this.formErrors['nome'] = 'Nome é obrigatório.'; }
    if (!this.form.categoria) { this.formErrors['categoria'] = 'Categoria é obrigatória.'; }
    if (this.form.quantidade == null) { this.formErrors['quantidade'] = 'Quantidade é obrigatória.'; }
    if (Number(this.form.quantidade) < 0) { this.formErrors['quantidade'] = 'Quantidade não pode ser negativa.'; }
    if (Object.keys(this.formErrors).length) return;
    const dup = this.itens.find(p => p.id !== this.editId && p.nome.toLowerCase() === this.form.nome?.toLowerCase());
    if (dup) {
      this.erroGeral = 'Já existe uma peça com este nome.';
      return;
    }
    this.loading = true;
    this.erroGeral = '';
    const payload = {
      nome: this.form.nome!,
      quantidade: Number(this.form.quantidade),
      estoqueMinimo: Number(this.form.estoqueMinimo) || 1,
      valorCusto: Number(this.form.valorCusto) || 0,
      valorVenda: Number(this.form.valorVenda) || 0,
      categoria: this.form.categoria!
    } as CreateEstoqueRequest;
    const op = this.editId
      ? this.service.update(this.editId!, { ...payload })
      : this.service.create(payload);

    op.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.loading = false;
        this.cancelar();
        this.sucesso = 'Peça salva.';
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

  editar(p: EstoqueItem) {
    this.editId = p.id ?? null;
    this.form = { ...p };
    this.showNewForm = false;
    this.showEditForm = true;
    this.sucesso = '';
    this.erroGeral = '';
    this.formErrors = {};
    this.scrollToForm();
  }

  confirmExcluir(p: EstoqueItem) {
    this.confirm = { show: true, title: 'Excluir Peça', text: `Excluir "${p.nome}"? Esta ação não pode ser desfeita.`, loading: false, item: p };
  }
  confirmOk() {
    const p = this.confirm.item; if (!p?.id) return; this.confirm.loading = true;
    this.service.delete(p.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => { this.confirm = { show: false, title: '', text: '', loading: false, item: null }; this.sucesso = 'Peça excluída.'; this.cdr.detectChanges(); setTimeout(() => { this.sucesso = ''; this.cdr.detectChanges(); }, 3000); this.listar(); },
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
      this.resultados = this.itens.filter(p => String(p.id).includes(val));
      if (this.resultados.length === 0) this.erro = 'Não encontrado.';
    } else {
      this.resultados = this.itens.filter(p => this.n(String(p[this.campo as keyof EstoqueItem] ?? '')).includes(val));
      if (this.resultados.length === 0) this.erro = 'Não encontrado.';
    }
    this.cdr.detectChanges();
  }
}
