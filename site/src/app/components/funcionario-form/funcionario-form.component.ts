import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface FuncionarioFormModel {
  nome?: string;
  cargo?: string;
  telefone?: string;
  email?: string;
  salario?: number;
  senha?: string;
}

export interface FormErrors {
  [key: string]: string;
}

@Component({
  selector: 'app-funcionario-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="form-card">
      <h3>{{ title }}</h3>
      <div class="form-grid">
        <label class="field">
          <span class="field-label">
            Nome<span class="field-required">*</span>
          </span>
          <input
            [(ngModel)]="form.nome"
            placeholder="Nome completo"
            class="input"
            [class.input-error]="errors['nome']"
            (input)="onInputChange()"/>
          @if (errors['nome']) {
            <span class="field-error">{{ errors['nome'] }}</span>
          }
        </label>

        <label class="field">
          <span class="field-label">
            Cargo<span class="field-required">*</span>
          </span>
          <input
            [(ngModel)]="form.cargo"
            placeholder="Cargo/ função"
            class="input"
            [class.input-error]="errors['cargo']"
            (input)="onInputChange()"/>
          @if (errors['cargo']) {
            <span class="field-error">{{ errors['cargo'] }}</span>
          }
        </label>

        <label class="field">
          <span class="field-label">Telefone</span>
          <input
            [(ngModel)]="form.telefone"
            placeholder="(00) 00000-0000"
            class="input"
            type="tel"
            [class.input-error]="errors['telefone']"
            (input)="onInputChange()"/>
          @if (errors['telefone']) {
            <span class="field-error">{{ errors['telefone'] }}</span>
          }
        </label>

        <label class="field">
          <span class="field-label">Email</span>
          <input
            [(ngModel)]="form.email"
            placeholder="email@exemplo.com"
            class="input"
            type="email"
            [class.input-error]="errors['email']"
            (input)="onInputChange()"/>
          @if (errors['email']) {
            <span class="field-error">{{ errors['email'] }}</span>
          }
        </label>

        <label class="field">
          <span class="field-label">Salário</span>
          <input
            [(ngModel)]="form.salario"
            type="number"
            placeholder="R$ 0,00"
            class="input"
            [class.input-error]="errors['salario']"
            (input)="onInputChange()"/>
          @if (errors['salario']) {
            <span class="field-error">{{ errors['salario'] }}</span>
          }
        </label>

        @if (showPassword) {
          <label class="field">
            <span class="field-label">Senha</span>
            <input
              [(ngModel)]="form.senha"
              type="password"
              placeholder="Senha de acesso"
              class="input"/>
          </label>
        }
      </div>

      <div class="form-actions">
        <button
          type="button"
          class="btn btn-primary"
          [disabled]="loading"
          (click)="submit.emit()">
          @if (loading) {
            <span class="spinner"></span> Salvando...
          } @else {
            <span>{{ submitLabel }}</span>
          }
        </button>
        @if (showCancel) {
          <button type="button" class="btn btn-secondary" (click)="cancel.emit()">
           Cancelar
          </button>
        }
      </div>

      @if (errorMessage) {
        <p class="alert-box alert-danger" role="alert">
          {{ errorMessage }}
        </p>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class FuncionarioFormComponent implements OnInit {
  @Input() form!: FuncionarioFormModel;
  @Input() errors: FormErrors = {};
  @Input() loading = false;
  @Input() title = 'Novo Funcionário';
  @Input() submitLabel = 'Salvar';
  @Input() showPassword = false;
  @Input() showCancel = true;
  @Input() errorMessage = '';

  @Output() submit = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
  @Output() formChange = new EventEmitter<FuncionarioFormModel>();

  ngOnInit(): void {
    // Initialize with defaults
    if (!this.form) {
      this.form = {};
    }
  }

  onInputChange(): void {
    this.formChange.emit(this.form);
  }
}