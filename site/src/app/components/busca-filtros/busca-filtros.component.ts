import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';

export interface BuscaConfig {
  campo: string;
  valor: string;
  opcoes: { valor: string; label: string }[];
}

export interface ResultadoBusca {
  id: number | string;
  nome: string;
  cargo: string;
  telefone?: string;
  email?: string;
  salario?: number;
}

@Component({
  selector: 'app-busca-filtros',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="consult-card">
      <h3>Consultar</h3>

      <div class="scope-buttons">
        @for (opcao of config.opcoes; track opcao.valor) {
          <button
            type="button"
            class="scope-btn"
            [class.active]="config.campo === opcao.valor"
            (click)="selectCampo.emit(opcao.valor)">
            {{ opcao.label }}
          </button>
        }
      </div>

      <div class="consult-row">
        <input
          type="text"
          [(ngModel)]="config.valor"
          [placeholder]="'Buscar por ' + getLabelCampo(config.campo)"
          class="input"
          (input)="onSearch()"/>
      </div>

      @if (resultados$()) {
        <div class="consult-result">
          <p class="consult-count">{{ (resultados$() | async)?.length ?? 0 }} resultado(s)</p>

          @let resultados = resultados$() | async;
          @if (resultados) {
            @for (r of resultados; track $index) {
              <div class="consult-item">
                <p><strong>ID:</strong> {{ getProp(r, 'id') }}</p>
                <p><strong>Nome:</strong> {{ getProp(r, 'nome') }}</p>
                <p><strong>Cargo:</strong> {{ getProp(r, 'cargo') }}</p>
                @if (getProp(r, 'telefone')) {
                  <p><strong>Telemóvel:</strong> {{ getProp(r, 'telefone') }}</p>
                }
                @if (getProp(r, 'email')) {
                  <p><strong>Email:</strong> {{ getProp(r, 'email') }}</p>
                }
                @if (getProp(r, 'salario') !== undefined) {
                  <p><strong>Salário:</strong> R$ {{ getProp(r, 'salario') | number: '1.2-2' }}</p>
                }
              </div>
            }
          }
        </div>
      }

      @if (erro$()) {
        <p class="alert-box alert-danger" role="alert">
          {{ erro$() }}
        </p>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class BuscaFiltrosComponent {
  @Input() config!: BuscaConfig;
  @Input() opcoes!: { valor: string; label: string }[];
  @Input() resultados$!: () => Observable<ResultadoBusca[]> | null;
  @Input() erro$!: () => string | null;

  @Output() search = new EventEmitter<{ campo: string; valor: string }>();
  @Output() selectCampo = new EventEmitter<string>();

  getLabelCampo(campo: string): string {
    const labels: { [key: string]: string } = {
      id: 'ID',
      nome: 'nome',
      cargo: 'cargo',
      email: 'email',
      telefone: 'telefone'
    };
    return labels[campo] || campo;
  }

  getProp(obj: any, prop: string): any {
    return obj?.[prop];
  }

  onSearch(): void {
    this.search.emit({ campo: this.config.campo, valor: this.config.valor });
  }
}