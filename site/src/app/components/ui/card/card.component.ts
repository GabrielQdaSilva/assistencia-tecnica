import { Component, input, computed, booleanAttribute } from '@angular/core';

export type CardVariant = 'default' | 'elevated' | 'outlined' | 'filled';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg' | 'xl';

@Component({
  selector: 'app-card',
  standalone: true,
  template: `
    <div class="card" [class]="cardClass()">
      @if (title() || subtitle()) {
        <header class="card__header">
          @if (title()) {
            <h3 class="card__title">{{ title() }}</h3>
          }
          @if (subtitle()) {
            <p class="card__subtitle">{{ subtitle() }}</p>
          }
        </header>
      }
      <div class="card__body" [class]="bodyPadding()">
        <ng-content />
      </div>
      <footer class="card__footer">
        <ng-content select="[card-footer]" />
      </footer>
    </div>
  `,
  styles: [`
    .card {
      display: flex;
      flex-direction: column;
      background: var(--color-surface);
      border-radius: var(--radius-lg);
      overflow: hidden;
      transition: box-shadow var(--transition-normal), transform var(--transition-normal);
    }

    /* Variants */
    .card--default {
      border: 1px solid var(--color-border);
    }

    .card--elevated {
      border: none;
      box-shadow: var(--shadow-2);
    }
    .card--elevated:hover {
      box-shadow: var(--shadow-3);
      transform: translateY(-2px);
    }

    .card--outlined {
      background: transparent;
      border: 1px solid var(--color-border);
    }

    .card--filled {
      background: var(--color-gray-50);
      border: none;
    }

    /* Padding */
    .card__body--none { padding: 0; }
    .card__body--sm { padding: var(--space-3); }
    .card__body--md { padding: var(--space-5); }
    .card__body--lg { padding: var(--space-6); }
    .card__body--xl { padding: var(--space-8); }

    /* Header */
    .card__header {
      padding: var(--space-5) var(--space-5) 0;
    }
    .card__title {
      font-size: var(--font-size-lg);
      font-weight: var(--font-weight-semibold);
      color: var(--color-text-primary);
      margin: 0;
    }
    .card__subtitle {
      font-size: var(--font-size-sm);
      color: var(--color-text-secondary);
      margin: var(--space-1) 0 0;
    }

    .card__footer {
      padding: 0 var(--space-5) var(--space-5);
    }
    .card__footer:empty {
      display: none;
    }
  `]
})
export class CardComponent {
  variant = input<CardVariant>('default');
  padding = input<CardPadding>('md');
  title = input<string>('');
  subtitle = input<string>('');
  interactive = input(false, { transform: booleanAttribute });

  cardClass = computed(() => [
    'card',
    `card--${this.variant()}`,
    this.interactive() ? 'card--interactive' : ''
  ].filter(Boolean).join(' '));

  bodyPadding = computed(() => `card__body--${this.padding()}`);
}