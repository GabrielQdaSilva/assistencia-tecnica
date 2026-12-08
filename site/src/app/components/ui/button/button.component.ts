import { Component, input, output, computed, booleanAttribute } from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg';
export type IconPosition = 'left' | 'right';

@Component({
  selector: 'app-button',
  standalone: true,
  template: `
    <button
      class="btn"
      [class]="btnClass()"
      [disabled]="disabled()"
      [attr.type]="type()"
      [attr.aria-label]="ariaLabel() || null"
    >
      @if (loading()) {
        <span class="btn__spinner" aria-hidden="true"></span>
      } @else if (icon() && iconPosition() === 'left') {
        <ng-content select="[icon]" />
      }
      <ng-content />
      @if (!loading() && icon() && iconPosition() === 'right') {
        <ng-content select="[icon]" />
      }
    </button>
  `,
  styles: [`
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--space-2);
      font-family: inherit;
      font-weight: var(--font-weight-semibold);
      border: 1px solid transparent;
      border-radius: var(--radius-md);
      cursor: pointer;
      transition: all var(--transition-fast);
      white-space: nowrap;
      line-height: 1;
    }

    .btn:focus-visible {
      outline: 2px solid var(--color-primary);
      outline-offset: 2px;
    }

    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    /* Sizes */
    .btn--sm { padding: var(--space-2) var(--space-3); font-size: var(--font-size-sm); }
    .btn--md { padding: var(--space-3) var(--space-6); font-size: var(--font-size-base); }
    .btn--lg { padding: var(--space-4) var(--space-8); font-size: var(--font-size-lg); }

    /* Variants */
    .btn--primary {
      background: var(--color-primary);
      color: var(--color-white);
    }
    .btn--primary:hover:not(:disabled) {
      background: var(--color-primary-hover);
      box-shadow: var(--shadow-2);
      transform: translateY(-1px);
    }
    .btn--primary:active {
      transform: translateY(0);
    }

    .btn--secondary {
      background: var(--color-gray-100);
      color: var(--color-text-primary);
      border-color: var(--color-border);
    }
    .btn--secondary:hover:not(:disabled) {
      background: var(--color-gray-200);
      border-color: var(--color-gray-300);
    }

    .btn--danger {
      background: var(--color-error);
      color: var(--color-white);
    }
    .btn--danger:hover:not(:disabled) {
      background: var(--color-error-hover);
      box-shadow: var(--shadow-2);
      transform: translateY(-1px);
    }

    .btn--ghost {
      background: transparent;
      color: var(--color-primary);
    }
    .btn--ghost:hover:not(:disabled) {
      background: var(--color-primary-light);
    }

    .btn--outline {
      background: transparent;
      color: var(--color-primary);
      border-color: var(--color-primary);
    }
    .btn--outline:hover:not(:disabled) {
      background: var(--color-primary-light);
    }

    /* Full width */
    .btn--block {
      width: 100%;
    }

    /* Spinner */
    .btn__spinner {
      width: 16px;
      height: 16px;
      border: 2px solid currentColor;
      border-top-color: transparent;
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `]
})
export class ButtonComponent {
  variant = input<ButtonVariant>('primary');
  size = input<ButtonSize>('md');
  type = input<'button' | 'submit' | 'reset'>('button');
  disabled = input(false, { transform: booleanAttribute });
  loading = input(false, { transform: booleanAttribute });
  block = input(false, { transform: booleanAttribute });
  icon = input(false, { transform: booleanAttribute });
  iconPosition = input<IconPosition>('left');
  ariaLabel = input<string>('');

  btnClick = output<Event>();

  btnClass = computed(() => [
    'btn',
    `btn--${this.variant()}`,
    `btn--${this.size()}`,
    this.block() ? 'btn--block' : ''
  ].filter(Boolean).join(' '));
}