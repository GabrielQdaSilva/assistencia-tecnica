import { Component, OnInit, OnDestroy, ChangeDetectorRef, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { FuncionariosService } from '../../core/services/funcionarios.service';
import { Funcionario as FuncionarioApi } from '../../core/types/api';
import { CreateFuncionarioRequest } from '../../core/types/api';
import { FuncionarioFormModel } from '../funcionario-form/funcionario-form.component';
import { FuncionarioListaComponent, ListaCrudState, Funcionario } from '../funcionario-lista/funcionario-lista.component';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';
import { AuthService } from '../../core/services/auth.service';
import { FuncionarioFormComponent } from '../funcionario-form/funcionario-form.component';

@Component({
  selector: 'app-funcionarios-crud',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    FuncionarioFormComponent,
    FuncionarioListaComponent,
    ConfirmDialogComponent
  ],
  template: `
      <div class="page-card">
        <div class="page-header">
          <h2>Funcionários</h2>
          <button class="btn btn-primary" (click)="toggleNovo()" aria-label="Adicionar funcionário">
            + Novo Funcionário
          </button>
        </div>

        <!-- Formulário para novo funcionário -->
        @if (showNovo) {
          <app-funcionario-form
                      [form]="form"
                      [errors]="errors"
                      [loading]="loading"
                      title="Novo Funcionário"
                      submitLabel="Salvar"
                      [showPassword]="true"
                      [errorMessage]="erroGeral"
                      (submit)="salvar()"
                      (cancel)="toggleNovo()">
                    </app-funcionario-form>
        }

        <!-- Formulário para editar funcionário -->
        @if (showEditar && editandoId) {
          <app-funcionario-form
                      [form]="form"
                      [errors]="errors"
                      [loading]="loading"
                      title="Editar Funcionário"
                      submitLabel="Atualizar"
                      [showPassword]="false"
                      [errorMessage]="erroGeral"
                      (submit)="salvar()"
                      (cancel)="cancelar()">
                    </app-funcionario-form>
        }

        <!-- Consulta rápida -->
        @if (!showNovo && !showEditar) {
          <div class="consult-card">
            <h3>Consultar Funcionários</h3>

            <div class="scope-buttons">
              <button
                type="button"
                class="scope-btn"
                [class.active]="busca.campo === 'id'"
                (click)="busca.campo = 'id'">ID</button>

              <button
                type="button"
                class="scope-btn"
                [class.active]="busca.campo === 'nome'"
                (click)="busca.campo = 'nome'">Nome</button>

              <button
                type="button"
                class="scope-btn"
                [class.active]="busca.campo === 'cargo'"
                (click)="busca.campo = 'cargo'">Cargo</button>
            </div>

            <div class="consult-row">
              <input
                type="text"
                [(ngModel)]="busca.valor"
                [placeholder]="'Buscar por ' + getLabelBusca(busca.campo)"
                class="input inp-sm"
                (input)="realizarBusca()"/>
            </div>

            @if (resultadosBusca.length > 0) {
              <div class="consult-result">
                <p class="consult-count">{{ resultadosBusca.length }} resultado(s)</p>

                @for (r of resultadosBusca; track r.id) {
                  <div class="consult-item">
                    <p><strong>ID:</strong> {{ r.id }}</p>
                    <p><strong>Nome:</strong> {{ r.nome }}</p>
                    <p><strong>Cargo:</strong> {{ r.cargo }}</p>
                  </div>
                }
              </div>
            }

            @if (busca.erro) {
              <p class="alert-box alert-danger" role="alert">
                {{ busca.erro }}
              </p>
            }
          </div>
        }

        <app-funcionario-lista
          [state]="listaState"
          (edit)="editar($event)"
          (delete)="confirmarExclusao($event)">
        </app-funcionario-lista>
      </div>

      <app-confirm-dialog
        [show]="confirm.show"
        [title]="confirm.title"
        [text]="confirm.text"
        [loading]="confirm.loading"
        (confirmar)="excluir()"
        (cancelar)="confirmarCancelar()">
      </app-confirm-dialog>

      @if (sucesso) {
        <p class="alert-box alert-success" role="alert">
          {{ sucesso }}
        </p>
      }
    `,
  styles: [`
    :host { display: flex; flex-direction: column; gap: var(--space-5); }
    .crud-bar { display: flex; gap: var(--space-2); }
    .form-card {
      background: var(--card-bg); border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-xl); padding: var(--space-6);
      border-left: 3px solid var(--color-primary);
      box-shadow: var(--card-shadow);
    }
    .form-card h3 { font-size: var(--font-size-sm); font-weight: var(--font-weight-semibold); margin-bottom: var(--space-3); color: var(--color-text-primary); }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: var(--space-3); margin-bottom: var(--space-3); }
    .consult-card {
      background: var(--card-bg); border: 1px solid var(--color-surface-border);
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
      background: var(--card-bg); border: 1px solid var(--color-surface-border);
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
      background: var(--card-bg); border: 1px solid var(--color-gray-300);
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
    .err::before { content: '⚠'; }
    .success {
      color: var(--color-success); font-size: var(--font-size-sm); padding: var(--space-2) var(--space-4); font-weight: var(--font-weight-medium);
      background: var(--color-success-light); border: 1px solid rgba(52,199,89,0.15);
      border-radius: var(--radius-md); display: flex; align-items: center; gap: var(--space-2);
    }
    .success::before { content: '✓'; font-weight: var(--font-weight-bold); }
    .inp-error { border-color: var(--color-error); }
    .inp-error:focus { box-shadow: 0 0 0 3px rgba(255,59,48,0.1); }
    .field-required { color: var(--color-error); margin-left: var(--space-1); }
    .field-erroror { display: block; color: var(--color-error); font-size: var(--font-size-xs); margin-top: var(--space-1); }
  `]
})
export class FuncionariosCrudComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // Estados de UI
  showNovo = false;
  showEditar = false;
  editandoId: number | null = null;
  sucesso: string | null = null;
  erroGeral: string = '';

  // Formulário
  form: Partial<Funcionario> = {};
  errors: Record<string, string> = {};
  loading = false;

  // Busca rápida
  resultadosBusca: Funcionario[] = [];
  busca = {
    campo: 'id' as 'id' | 'nome' | 'cargo',
    valor: '',
    erro: '',
    carregando: false
  };

  // Estado da lista
    listaState: ListaCrudState = {
      items: [],
      loading: false,
      loadingText: 'Carregando...',
      emptyText: 'Nenhum funcionário cadastrado.'
    };

    // Erro global da lista
    listaErro: string | null = null;

    // Confirmação
      confirm = { show: false, title: '', text: '', loading: false, itemId: null as number | null };

  constructor(
    private service: FuncionariosService,
    private cdr: ChangeDetectorRef,
    public auth: AuthService
  ) {}

  ngOnInit() { this.carregar(); }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  async carregar() {
      this.listaState.loading = true;
      try {
        const data = await this.service.list({ limit: 100 }).toPromise();
        this.listaState.items = data?.data || [];
        this.listaErro = null;
      } catch (e) {
        this.listaErro = 'Erro ao carregar funcionários';
      } finally {
        this.listaState.loading = false;
      }
    }

  toggleNovo() {
      this.showNovo = !this.showNovo;
      if (!this.showNovo) {
        this.showEditar = false;
        this.editandoId = null;
        this.form = {};
        this.errors = {};
        this.erroGeral = '';
      }
    }

  async salvar() {
      this.errors = {};

      if (!this.form.nome) this.errors['nome'] = 'Nome é obrigatório';
      if (!this.form.cargo) this.errors['cargo'] = 'Cargo é obrigatório';
      if (this.form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.form.email)) {
        this.errors['email'] = 'Email inválido';
      }

      if (Object.keys(this.errors).length) return;

      const dup = this.listaState.items.find(f =>
            f.id !== this.editandoId && (
              f.nome.toLowerCase() === this.form.nome?.toLowerCase() ||
              (this.form.email && f.email?.toLowerCase() === this.form.email.toLowerCase()) ||
              (this.form.telefone && f.telefone === this.form.telefone)
            )
          );
      if (dup) {
        this.erroGeral = 'Já existe um funcionário com este nome, email ou telefone';
        return;
      }

      const editando = !!this.editandoId;
          this.loading = true;
          this.erroGeral = '';

          try {
            if (editando && this.editandoId) {
              await this.service.update(this.editandoId, this.form as Funcionario).toPromise();
              this.sucesso = 'Funcionário atualizado.';
            } else {
              await this.service.create(this.form as CreateFuncionarioRequest).toPromise();
              this.sucesso = 'Funcionário cadastrado.';
            }

            this.showNovo = false;
            this.showEditar = false;
            this.editandoId = null;
            this.form = {};
            await this.carregar();
      } catch (e) {
        this.erroGeral = 'Erro ao salvar.';
      } finally {
        this.loading = false;
        setTimeout(() => { this.sucesso = null; this.cdr.detectChanges(); }, 3000);
      }
    }

  editar(funcionario: Funcionario) {
      if (funcionario.id) {
        this.editandoId = funcionario.id;
        this.form = { ...funcionario };
        this.showEditar = true;
        this.showNovo = false;
        this.sucesso = null;
        this.erroGeral = '';
        this.errors = {};
      }
    }

  cancelar() {
      this.showEditar = false;
      this.showNovo = false;
      this.editandoId = null;
      this.form = {};
      this.errors = {};
      this.erroGeral = '';
    }

  async excluir() {
      const id = this.confirm.itemId;
      if (!id) return;
      try {
        await this.service.delete(id).toPromise();
        await this.carregar();
        this.sucesso = 'Funcionário excluído.';
      } catch (e) {
        this.erroGeral = 'Erro ao excluir.';
      } finally {
        this.confirm = { show: false, title: '', text: '', loading: false, itemId: null };
        setTimeout(() => { this.sucesso = null; }, 3000);
      }
    }

  confirmarExclusao(funcionario: Funcionario) {
      if (funcionario.id) {
        this.confirm = {
          show: true,
          title: 'Excluir Funcionário',
          text: `Excluir "${funcionario.nome}"? Esta ação não pode ser desfeita.`,
          loading: false,
          itemId: funcionario.id
        };
      }
    }

    confirmarCancelar() {
      this.confirm = { show: false, title: '', text: '', loading: false, itemId: null };
    }

  getLabelBusca(campo: string): string {
    const labels: Record<string, string> = { id: 'ID', nome: 'Nome', cargo: 'Cargo' };
    return labels[campo] || 'termo';
  }

  async realizarBusca() {
    this.resultadosBusca = [];
    this.busca.erro = '';

    if (!this.busca.valor) return;

    const v = this.busca.valor.toLowerCase();
    const campo = this.busca.campo;

    this.resultadosBusca = this.listaState.items.filter(f => {
      const val = campo === 'id' ? String(f.id) : String(f[campo as keyof Funcionario] || '');
      return val.toLowerCase().includes(v);
    });

    if (this.resultadosBusca.length === 0) {
      this.busca.erro = 'Nenhum resultado encontrado.';
    }
  }
}
