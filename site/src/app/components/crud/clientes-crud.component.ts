import { Component, OnInit, OnDestroy, ChangeDetectorRef, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { ClientesService } from '../../core/services/clientes.service';
import { Cliente, CreateClienteRequest, UpdateClienteRequest } from '../../core/types/api';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';
import { AuthService } from '../../core/services/auth.service';
import { TableComponent, TableColumn } from '../ui/table/table.component';
import { BuscaFiltrosComponent, BuscaConfig } from '../busca-filtros/busca-filtros.component';

@Component({
  selector: 'app-clientes-crud',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ConfirmDialogComponent,
    TableComponent,
    BuscaFiltrosComponent
  ],
  template: `
    <div class="crud-container">
      <div class="crud-bar">
        <button class="btn btn-primary" (click)="toggleForm()">
          {{ showNewForm() ? 'Cancelar' : '+ Novo Cliente' }}
        </button>
      </div>

      @if (showNewForm() || showEditForm()) {
        <div class="form-card">
          <h3>{{ showEditForm() ? 'Editar Cliente' : 'Novo Cliente' }}</h3>

          <div class="form-grid">
            <label class="field">
              <span class="field-label">Nome <span class="field-required">*</span></span>
              <input [(ngModel)]="form.nome" placeholder="Nome" class="inp" [class.inp-error]="fieldError('nome')"/>
              @if (fieldError('nome')) {
                <span class="field-error">{{ fieldError('nome') }}</span>
              }
            </label>

            <label class="field">
              <span class="field-label">Tipo</span>
              <select [(ngModel)]="form.tipo" class="inp" (change)="onTipoChange()">
                <option value="PF">Pessoa Física</option>
                <option value="PJ">Pessoa Jurídica</option>
              </select>
            </label>

            <label class="field">
              <span class="field-label">{{ fieldLabel() }}</span>
              <input [(ngModel)]="form.cpfCnpj" [placeholder]="placeholderCpfCnpj()" class="inp" [class.inp-error]="fieldError('cpfCnpj')"/>
              @if (fieldError('cpfCnpj')) {
                <span class="field-error">{{ fieldError('cpfCnpj') }}</span>
              }
            </label>

            <label class="field">
              <span class="field-label">Telefone</span>
              <input [(ngModel)]="form.telefone" placeholder="Telefone" class="inp"/>
            </label>

            <label class="field">
              <span class="field-label">Email <span class="field-required">*</span></span>
              <input [(ngModel)]="form.email" placeholder="Email" class="inp" [class.inp-error]="fieldError('email')"/>
              @if (fieldError('email')) {
                <span class="field-error">{{ fieldError('email') }}</span>
              }
            </label>

            <label class="field">
              <span class="field-label">Endereço</span>
              <input [(ngModel)]="form.endereco" placeholder="Endereço" class="inp"/>
            </label>
          </div>

          <div class="form-actions">
            <button class="btn btn-primary" [disabled]="loading()" (click)="salvar()">
              @if (loading()) { Salvando... } @else { Salvar }
            </button>
            <button class="btn btn-secondary" (click)="cancelar()">Cancelar</button>
          </div>

          @if (erroGeral()) {
            <p class="alert alert-danger">{{ erroGeral() }}</p>
          }
        </div>
      }

      <app-busca-filtros
        [config]="buscaConfig()"
        [opcoes]="buscaConfig().opcoes"
        [resultados$]="resultados$"
        [erro$]="erroBusca$"
        (search)="onSearch($event)"
      />

      <div class="table-card">
        <app-table
          [data]="ativos()"
          [columns]="columns"
          [loading]="listLoading()"
          emptyMessage="Nenhum cliente ativo encontrado.">
          <ng-template #cellTemplate let-row let-col>
            <ng-container [ngSwitch]="col.key">
              <span *ngSwitchCase="'tipo'">{{ row.tipo === 'PJ' ? 'PJ' : 'PF' }}</span>
              <span *ngSwitchCase="'cpfCnpj'">{{ row.cpfCnpj ?? '—' }}</span>
              <span *ngSwitchDefault>{{ row[col.key] ?? '—' }}</span>
            </ng-container>
          </ng-template>
        </app-table>
      </div>

      <app-confirm-dialog
        [show]="confirmDelete"
        title="Excluir Cliente"
        text="Excluir este cliente? Esta ação não pode ser desfeita."
        [loading]="deleteLoading"
        (confirmar)="excluir()"
        (cancelar)="confirmDelete = false"
      />

      @if (sucesso()) {
        <p class="alert alert-success">{{ sucesso() }}</p>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }

    .crud-container {
      display: flex;
      flex-direction: column;
      gap: var(--space-5);
    }

    .crud-bar {
      display: flex;
      gap: var(--space-2);
    }

    .form-card {
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      padding: var(--space-6);
      border-left: 4px solid var(--color-primary);
      box-shadow: var(--card-shadow);
    }

    .form-card h3 {
      font-size: var(--font-size-sm);
      font-weight: var(--font-weight-semibold);
      margin-bottom: var(--space-4);
      color: var(--color-text-primary);
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: var(--space-3);
      margin-bottom: var(--space-4);
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }

    .field-label {
      font-size: var(--font-size-xs);
      font-weight: var(--font-weight-medium);
      color: var(--color-text-secondary);
    }

    .field-required {
      color: var(--color-error);
      margin-left: var(--space-1);
    }

    .inp {
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      padding: var(--space-2);
      font-size: var(--font-size-sm);
      color: var(--color-text-primary);
      outline: none;
      transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
    }

    .inp:focus {
      border-color: var(--color-primary);
      box-shadow: 0 0 0 3px var(--color-primary-light);
    }

    .inp-error {
      border-color: var(--color-error);
    }

    .inp-error:focus {
      box-shadow: 0 0 0 3px rgba(255, 59, 48, 0.15);
    }

    .field-error {
      font-size: var(--font-size-xs);
      color: var(--color-error);
    }

    .form-actions {
      display: flex;
      gap: var(--space-3);
      margin-top: var(--space-4);
    }

    .table-card {
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      overflow-x: auto;
      box-shadow: var(--card-shadow);
    }

    .actions-bar {
      display: flex;
      gap: var(--space-2);
    }

    .alert {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-3) var(--space-4);
      border-radius: var(--radius-md);
      font-size: var(--font-size-sm);
    }

    .alert-danger {
      background: rgba(255, 59, 48, 0.1);
      border: 1px solid rgba(255, 59, 48, 0.2);
      color: var(--color-error);
    }

    .alert-success {
      background: rgba(52, 199, 89, 0.1);
      border: 1px solid rgba(52, 199, 89, 0.2);
      color: var(--color-success);
    }
  `]
})
export class ClientesCrudComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  showNewForm = signal(false);
  showEditForm = signal(false);
  listLoading = signal(false);
  loading = signal(false);
  deleteLoading = false;
  sucesso = signal('');
  erroGeral = signal('');
  confirmDelete = false;

  todos = signal<Cliente[]>([]);
  form: Partial<Cliente> = { tipo: 'PF', ativo: true };
  editId: number | null = null;
  resultados: Cliente[] = [];

  buscaConfig = signal<BuscaConfig>({
    campo: 'id',
    valor: '',
    opcoes: [
      { valor: 'id', label: 'ID' },
      { valor: 'nome', label: 'Nome' },
      { valor: 'cpfCnpj', label: 'CPF/CNPJ' },
      { valor: 'email', label: 'Email' }
    ]
  });

  readonly columns: TableColumn[] = [
    { key: 'id', label: 'ID', sortable: true, width: '80px' },
    { key: 'nome', label: 'Nome', sortable: true },
    { key: 'tipo', label: 'Tipo', sortable: true },
    { key: 'cpfCnpj', label: 'CPF/CNPJ' },
    { key: 'telefone', label: 'Telefone' },
    { key: 'email', label: 'Email' }
  ];

  constructor(
    private service: ClientesService,
    private cdr: ChangeDetectorRef,
    private auth: AuthService
  ) {}

  ngOnInit() {
    this.listar();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  ativos = computed(() => this.todos().filter(c => c.ativo));

  fieldLabel = () => this.form.tipo === 'PJ' ? 'CNPJ' : 'CPF';
  placeholderCpfCnpj = () => this.form.tipo === 'PJ' ? 'CNPJ' : 'CPF';

  fieldError(field: keyof Cliente): string {
    if (!this.form[field]) {
      return field === 'nome' || field === 'email' ? `${field.charAt(0).toUpperCase() + field.slice(1)} é obrigatório.` : '';
    }

    if (field === 'email' && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(this.form[field] ?? '')) {
      return 'Email inválido.';
    }

    if (field === 'cpfCnpj') {
      const val = (this.form.cpfCnpj ?? '').replace(/\\D/g, '');
      if (this.form.tipo === 'PF' && val.length > 0 && val.length !== 11) {
        return 'CPF deve ter 11 dígitos.';
      }
      if (this.form.tipo === 'PJ' && val.length > 0 && val.length !== 14) {
        return 'CNPJ deve ter 14 dígitos.';
      }
    }

    return '';
  }

  onTipoChange() {
    this.form.cpfCnpj = undefined;
  }

  listar() {
    this.listLoading.set(true);
    this.service.list({ limit: 100 }).pipe(takeUntil(this.destroy$)).subscribe({
      next: response => {
        this.todos.set(response.data || []);
        this.listLoading.set(false);
      },
      error: () => {
        this.erroGeral.set('Erro ao carregar clientes.');
        this.listLoading.set(false);
      }
    });
  }

  salvar() {
    this.erroGeral.set('');
    this.sucesso.set('');

    const errors = {
      nome: this.fieldError('nome'),
      email: this.fieldError('email'),
      cpfCnpj: this.fieldError('cpfCnpj')
    };

    if (Object.values(errors).some(e => e)) {
      return;
    }

    this.loading.set(true);

    const payload = { ...this.form, tipo: this.form.tipo || 'PF' };
    const editando = !!this.editId;

    let op: any;
    if (editando && this.editId) {
      op = this.service.update(this.editId, payload as UpdateClienteRequest);
    } else {
      op = this.service.create(payload as CreateClienteRequest);
    }

    op.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.loading.set(false);
        this.cancelar();
        this.sucesso.set(editando ? 'Cliente atualizado.' : 'Cliente cadastrado.');
        this.listar();
      },
      error: () => {
        this.erroGeral.set('Erro ao salvar.');
        this.loading.set(false);
      }
    });
  }

  toggleForm() {
    this.showNewForm.update(v => !v);
    this.showEditForm.set(false);
    this.editId = null;
    this.form = { tipo: 'PF', ativo: true };
    this.erroGeral.set('');
  }

  cancelar() {
    this.showNewForm.set(false);
    this.showEditForm.set(false);
    this.editId = null;
    this.form = { tipo: 'PF', ativo: true };
    this.erroGeral.set('');
  }

  editar(cliente: Cliente) {
    if (!cliente.id) return;

    this.editId = cliente.id;
    this.form = { ...cliente };
    this.showNewForm.set(false);
    this.showEditForm.set(true);
  }

  excluir() {
    if (!this.editId) return;
    this.deleteLoading = true;
    this.service.delete(this.editId).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.confirmDelete = false;
        this.deleteLoading = false;
        this.sucesso.set('Cliente excluído.');
        this.listar();
      },
      error: () => {
        this.confirmDelete = false;
        this.deleteLoading = false;
        this.erroGeral.set('Erro ao excluir.');
      }
    });
  }

  onSearch(event: { campo: string; valor: string }) {
    this.buscaConfig.update(config => ({ ...config, valor: event.valor, campo: event.campo }));
    const val = event.valor.toLowerCase();
    if (!val) {
      this.resultados = [];
      return;
    }

    if (event.campo === 'id') {
      this.resultados = this.ativos().filter(c => String(c.id).includes(val));
    } else {
      this.resultados = this.ativos().filter(c =>
        String(c[event.campo as keyof Cliente] ?? '').toLowerCase().includes(val)
      );
    }
  }

  resultados$ = () => {
    if (this.resultados.length === 0) return null;
    return new (window as any).Observablesubscriber || null;
  };

  erroBusca$ = () => this.resultados.length === 0 && this.buscaConfig().valor ? 'Não encontrado.' : null;
}
