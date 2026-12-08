import { Component, input, computed } from '@angular/core';

export type BadgeVariant = 'neutral' | 'primary' | 'success' | 'warning' | 'error' | 'info' | 'secondary';
export type BadgeSize = 'sm' | 'md' | 'lg';
export type BadgeShape = 'pill' | 'rounded' | 'square';

@Component({
  selector: 'app-badge',
  standalone: true,
  template: `
    <span class="badge" [class]="badgeClass()" role="status">
      @if (dot()) {
        <span class="badge__dot" aria-hidden="true"></span>
      }
      @if (icon()) {
        <ng-content select="[icon]" />
      }
      <ng-content />
    </span>
  `,
  styles: [`
    .badge {
      display: inline-flex;
      align-items: center;
      gap: var(--space-1);
      font-weight: var(--font-weight-medium);
      white-space: nowrap;
      line-height: 1;
    }

    /* Sizes */
    .badge--sm { padding: 2px var(--space-2); font-size: var(--font-size-xs); }
    .badge--md { padding: var(--space-1) var(--space-3); font-size: var(--font-size-sm); }
    .badge--lg { padding: var(--space-2) var(--space-4); font-size: var(--font-size-base); }

    /* Shapes */
    .badge--pill { border-radius: var(--radius-full); }
    .badge--rounded { border-radius: var(--radius-md); }
    .badge--square { border-radius: 0; }

    /* Variants */
    .badge--neutral {
      background: var(--color-gray-100);
      color: var(--color-gray-700);
    }

    .badge--primary {
      background: var(--color-primary-light);
      color: var(--color-primary);
    }

    .badge--success {
      background: var(--color-success-light);
      color: var(--color-success);
    }

    .badge--warning {
      background: var(--color-warning-light);
      color: var(--color-warning);
    }

    .badge--error {
      background: var(--color-error-light);
      color: var(--color-error);
    }

    .badge--info {
      background: var(--color-info-light);
      color: var(--color-info);
    }

    .badge--secondary {
      background: var(--color-secondary-light);
      color: var(--color-secondary);
    }

    /* Dot indicator */
    .badge__dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
      flex-shrink: 0;
    }
  `]
})
export class BadgeComponent {
  variant = input<BadgeVariant>('neutral');
  size = input<BadgeSize>('md');
  shape = input<BadgeShape>('pill');
  dot = input(false);
  icon = input(false);

  badgeClass = computed(() => [
    'badge',
    `badge--${this.variant()}`,
    `badge--${this.size()}`,
    `badge--${this.shape()}`
  ].join(' '));
}