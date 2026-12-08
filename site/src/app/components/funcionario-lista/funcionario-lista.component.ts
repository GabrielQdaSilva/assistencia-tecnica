import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface Funcionario {
  id?: number;
  nome: string;
  cargo: string;
  telefone?: string;
  email?: string;
  salario?: number;
  senha?: string;
}

export interface ListaCrudState {
  items: Funcionario[];
  loading: boolean;
  loadingText: string;
  emptyText: string;
  error?: string;
}

@Component({
  selector: 'app-funcionario-lista',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="table-wrapper">
      @if (state.loading) {
        <p class="empty">{{ state.loadingText }}</p>
      } @else if (state.items.length === 0) {
        <p class="empty">{{ state.emptyText }}</p>
      } @else {
        <table class="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nome</th>
              <th>Cargo</th>
              <th>Telefone</th>
              <th>Email</th>
              <th>Salário</th>
              <th class="actions">{{ actionsHeader }}</th>
            </tr>
          </thead>
          <tbody>
            @for (item of state.items; track item.id) {
              <tr>
                <td>{{ item.id }}</td>
                <td>{{ item.nome }}</td>
                <td>{{ item.cargo }}</td>
                <td>{{ item.telefone }}</td>
                <td>{{ item.email }}</td>
                <td>
                  @if (item.salario) {
                    R$ {{ item.salario | number: '1.2-2' }}
                  } @else {
                    -
                  }
                </td>
                <td class="actions">
                  <button
                    class="btn-sm btn-edit"
                    (click)="edit.emit(item)">
                    Editar
                  </button>
                  <button
                    class="btn-sm btn-delete"
                    (click)="delete.emit(item)">
                    Excluir
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }

      @if (state.error) {
        <p class="alert-box alert-danger" role="alert">
          {{ state.error }}
        </p>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class FuncionarioListaComponent implements OnInit {
  @Input() state!: ListaCrudState;
  @Input() actionsHeader = 'Ações';

  @Output() edit = new EventEmitter<Funcionario>();
  @Output() delete = new EventEmitter<Funcionario>();
  @Output() rowClick = new EventEmitter<Funcionario>();

  ngOnInit(): void {
    if (!this.state) {
      this.state = {
        items: [],
        loading: false,
        loadingText: 'Carregando...',
        emptyText: 'Nenhum registro encontrado.'
      };
    }
  }
}