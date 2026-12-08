import { Component, input, output, computed, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export type InputType = 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search';
export type InputSize = 'sm' | 'md' | 'lg';
export type InputState = 'default' | 'error' | 'success';

@Component({
  selector: 'app-input',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true
    }
  ],
  template: `
    <div class="input-group">
      @if (label()) {
        <label class="input-label" [for]="inputId()">
          {{ label() }}
          @if (required()) {
            <span class="input-required" aria-hidden="true">*</span>
          }
        </label>
      }

      <div class="input-wrapper">
        @if (prefixIcon()) {
          <span class="input-icon input-icon--prefix" aria-hidden="true">
            <ng-content select="[prefixIcon]" />
          </span>
        }
        <input
          [id]="inputId()"
          class="input"
          [class]="inputClass()"
          [type]="type()"
          [value]="value() ?? ''"
          [placeholder]="placeholder()"
          [disabled]="disabled()"
          [readonly]="readonly()"
          [attr.aria-invalid]="state() === 'error'"
          [attr.aria-describedby]="hint() || error() ? hintId() : null"
          (input)="onInput($event)"
          (blur)="onBlur()"
          (focus)="onFocus()"
        />
        @if (suffixIcon()) {
          <span class="input-icon input-icon--suffix" aria-hidden="true">
            <ng-content select="[suffixIcon]" />
          </span>
        }
      </div>

      @if (error()) {
        <span class="input-feedback input-feedback--error" [id]="hintId()" role="alert">
          {{ error() }}
        </span>
      } @else if (hint()) {
        <span class="input-feedback input-feedback--hint" [id]="hintId()">
          {{ hint() }}
        </span>
      }
    </div>
  `,
  styles: [`
    .input-group {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
      width: 100%;
    }

    .input-label {
      font-size: var(--font-size-sm);
      font-weight: var(--font-weight-medium);
      color: var(--color-text-primary);
    }

    .input-required {
      color: var(--color-error);
      margin-left: var(--space-0);
    }

    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }

    .input {
      width: 100%;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      color: var(--color-text-primary);
      font-family: inherit;
      font-size: var(--font-size-base);
      transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
    }

    .input:focus {
      outline: none;
      border-color: var(--color-primary);
      box-shadow: 0 0 0 3px var(--color-primary-light);
    }

    .input::placeholder {
      color: var(--color-text-muted);
    }

    .input:disabled {
      background: var(--color-gray-100);
      cursor: not-allowed;
      opacity: 0.7;
    }

    .input[readonly] {
      background: var(--color-gray-50);
    }

    /* Sizes */
    .input--sm { padding: var(--space-2) var(--space-3); font-size: var(--font-size-sm); }
    .input--md { padding: var(--space-3) var(--space-4); font-size: var(--font-size-base); }
    .input--lg { padding: var(--space-4) var(--space-5); font-size: var(--font-size-lg); }

    /* States */
    .input--error {
      border-color: var(--color-error);
    }
    .input--error:focus {
      box-shadow: 0 0 0 3px var(--color-error-light);
    }

    .input--success {
      border-color: var(--color-success);
    }
    .input--success:focus {
      box-shadow: 0 0 0 3px var(--color-success-light);
    }

    /* Icons */
    .input-wrapper:has(.input-icon--prefix) .input {
      padding-left: var(--space-9);
    }
    .input-wrapper:has(.input-icon--suffix) .input {
      padding-right: var(--space-9);
    }

    .input-icon {
      position: absolute;
      display: flex;
      align-items: center;
      color: var(--color-text-muted);
      pointer-events: none;
    }

    .input-icon--prefix { left: var(--space-3); }
    .input-icon--suffix { right: var(--space-3); }

    /* Feedback */
    .input-feedback {
      font-size: var(--font-size-xs);
      line-height: 1.4;
    }

    .input-feedback--error {
      color: var(--color-error);
      font-weight: var(--font-weight-medium);
    }

    .input-feedback--hint {
      color: var(--color-text-muted);
    }
  `]
})
export class InputComponent implements ControlValueAccessor {
  label = input<string>('');
  type = input<InputType>('text');
  placeholder = input<string>('');
  hint = input<string>('');
  error = input<string>('');
  required = input(false);
  disabled = input(false);
  readonly = input(false);
  size = input<InputSize>('md');
  state = input<InputState>('default');
  prefixIcon = input(false);
  suffixIcon = input(false);
  inputId = input<string>(`input-${Math.random().toString(36).slice(2, 11)}`);

  value = input<string | number | null>(null);
  valueChange = output<string | number>();

  private onChange: (value: string | number) => void = () => {};
  private onTouched: () => void = () => {};

  hintId = computed(() => `${this.inputId()}-feedback`);

  inputClass = computed(() => [
    'input',
    `input--${this.size()}`,
    this.state() === 'error' ? 'input--error' : '',
    this.state() === 'success' ? 'input--success' : '',
    (this.error() && this.state() === 'default') ? 'input--error' : ''
  ].filter(Boolean).join(' '));

  onInput(event: Event) {
    const target = event.target as HTMLInputElement;
    const val = this.type() === 'number' ? Number(target.value) : target.value;
    this.onChange(val);
    this.valueChange.emit(val);
  }

  onBlur() { this.onTouched(); }
  onFocus() {}

  writeValue(value: string | number | null): void {
    // Note: For signal-based inputs, parent should use [value] binding
    this.onChange(value ?? '');
  }

  registerOnChange(fn: (value: string | number) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    // Parent can control disabled via input binding
  }
}