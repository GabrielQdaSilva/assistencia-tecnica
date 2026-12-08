import { Component, input, output, computed, signal, effect, booleanAttribute } from '@angular/core';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

@Component({
  selector: 'app-modal',
  standalone: true,
  template: `
    @if (open()) {
      <div class="modal-backdrop" (click)="onBackdropClick()"></div>
      <div
        class="modal-wrapper"
        role="dialog"
        aria-modal="true"
        [attr.aria-labelledby]="title() ? modalId + '-title' : null"
      >
        <div class="modal" [class]="modalClass()">
          @if (title()) {
            <header class="modal__header">
              <h2 class="modal__title" [id]="modalId + '-title'">{{ title() }}</h2>
              @if (closable()) {
                <button class="modal__close" type="button" (click)="close.emit()" aria-label="Fechar">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              }
            </header>
          }
          <div class="modal__body" [class]="bodyClass()">
            <ng-content />
          </div>
          @if (showFooter()) {
            <footer class="modal__footer">
              <ng-content select="[modal-footer]" />
            </footer>
          }
        </div>
      </div>
    }
  `,
  host: {
    '(document:keydown.escape)': 'onEscape()'
  },
  styles: [`
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: var(--color-overlay);
      backdrop-filter: blur(4px);
      z-index: var(--z-modal-backdrop);
      animation: fade-in var(--transition-normal) ease-out;
    }

    .modal-wrapper {
      position: fixed;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--space-4);
      z-index: var(--z-modal);
      pointer-events: none;
    }

    .modal {
      display: flex;
      flex-direction: column;
      max-height: 90vh;
      background: var(--color-surface);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-4);
      pointer-events: auto;
      animation: modal-in var(--transition-normal) ease-out;
    }

    /* Sizes */
    .modal--sm { width: min(400px, 100%); }
    .modal--md { width: min(560px, 100%); }
    .modal--lg { width: min(760px, 100%); }
    .modal--xl { width: min(960px, 100%); }
    .modal--full { width: 100%; height: 100%; max-height: 100vh; border-radius: 0; }

    .modal__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-4);
      padding: var(--space-5) var(--space-6);
      border-bottom: 1px solid var(--color-border);
    }

    .modal__title {
      font-size: var(--font-size-lg);
      font-weight: var(--font-weight-semibold);
      color: var(--color-text-primary);
      margin: 0;
    }

    .modal__close {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border: none;
      background: transparent;
      border-radius: var(--radius-md);
      color: var(--color-text-secondary);
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .modal__close:hover {
      background: var(--color-gray-100);
      color: var(--color-text-primary);
    }

    .modal__body {
      flex: 1;
      overflow-y: auto;
      padding: var(--space-6);
    }

    .modal__body--flush { padding: 0; }

    .modal__footer {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: var(--space-3);
      padding: var(--space-4) var(--space-6);
      border-top: 1px solid var(--color-border);
    }

    .modal__footer:empty {
      display: none;
    }

    @keyframes fade-in {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes modal-in {
      from {
        opacity: 0;
        transform: translateY(16px) scale(0.98);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }
  `]
})
export class ModalComponent {
  open = input(false, { transform: booleanAttribute });
  title = input<string>('');
  size = input<ModalSize>('md');
  closable = input(true, { transform: booleanAttribute });
  closeOnBackdrop = input(true, { transform: booleanAttribute });
  showFooter = input(false, { transform: booleanAttribute });
  flush = input(false, { transform: booleanAttribute });

  close = output<void>();

  modalId = `modal-${Math.random().toString(36).slice(2, 11)}`;

  modalClass = computed(() => `modal--${this.size()}`);
  bodyClass = computed(() => this.flush() ? 'modal__body--flush' : '');

  onBackdropClick() {
    if (this.closeOnBackdrop() && this.closable()) {
      this.close.emit();
    }
  }

  onEscape() {
    if (this.open() && this.closable()) {
      this.close.emit();
    }
  }
}