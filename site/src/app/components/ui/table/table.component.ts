import { Component, input, output, computed, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  width?: string;
}

export type SortDirection = 'asc' | 'desc' | null;

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [NgTemplateOutlet],
  template: `
    <div class="table-container" [class]="containerClass()">
      <table class="table">
        <thead class="table__head">
          <tr>
            @for (col of columns(); track col.key) {
              <th
                class="table__th"
                [class]="thClass(col)"
                [style.width]="col.width || null"
                [attr.aria-sort]="sortKey() === col.key ? (sortDir() === 'asc' ? 'ascending' : 'descending') : null"
                (click)="col.sortable && onSort(col.key)"
                [attr.tabindex]="col.sortable ? 0 : null"
                [attr.role]="col.sortable ? 'button' : null"
                (keydown)="col.sortable && onSortKeydown($event, col.key)"
              >
                <span class="table__th-content">
                  {{ col.label }}
                  @if (col.sortable) {
                    <span class="table__sort" aria-hidden="true">
                      @if (sortKey() === col.key && sortDir() === 'asc') {
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="18 15 12 9 6 15"/></svg>
                      } @else if (sortKey() === col.key && sortDir() === 'desc') {
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
                      } @else {
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" opacity="0.4"><polyline points="8 9 12 5 16 9"/><polyline points="8 15 12 19 16 15"/></svg>
                      }
                    </span>
                  }
                </span>
              </th>
            }
          </tr>
        </thead>
        <tbody class="table__body">
          @if (loading()) {
            @for (i of skeletonRows; track $index) {
              <tr>
                @for (col of columns(); track col.key) {
                  <td class="table__td"><span class="table__skeleton"></span></td>
                }
              </tr>
            }
          } @else if (data().length === 0) {
            <tr>
              <td class="table__td table__td--empty" [attr.colspan]="columns().length">
                <div class="table__empty">
                  @if (emptyIcon()) {
                    <ng-content select="[empty-icon]" />
                  }
                  <p class="table__empty-text">{{ emptyMessage() }}</p>
                </div>
              </td>
            </tr>
          } @else {
            @for (row of sortedData(); track row[rowKey()]) {
              <tr class="table__row" (click)="rowClick.emit(row)">
                @for (col of columns(); track col.key) {
                  <td class="table__td" [class]="'table__td--' + (col.align || 'left')">
                    <ng-container *ngTemplateOutlet="cellTemplate; context: { $implicit: row, col: col }" />
                  </td>
                }
              </tr>
            }
          }
        </tbody>
      </table>
    </div>

    <!-- Template context for cells: consumers use <ng-template #cell let-row let-col="col"> -->
    <ng-template #cellTemplate let-row let-col="col">
      {{ row[col.key] ?? '—' }}
    </ng-template>
  `,
  styles: [`
    .table-container {
      width: 100%;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      overflow-x: auto;
    }

    .table-container--borderless {
      border: none;
    }

    .table {
      width: 100%;
      border-collapse: collapse;
      font-size: var(--font-size-sm);
    }

    .table__head {
      border-bottom: 1px solid var(--color-border);
    }

    .table__th {
      padding: var(--space-3) var(--space-4);
      text-align: left;
      font-weight: var(--font-weight-semibold);
      font-size: var(--font-size-xs);
      color: var(--color-text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.04em;
      background: var(--color-gray-50);
      white-space: nowrap;
      user-select: none;
    }

    .table__th--sortable {
      cursor: pointer;
      transition: color var(--transition-fast);
    }
    .table__th--sortable:hover {
      color: var(--color-primary);
    }

    .table__th-content {
      display: inline-flex;
      align-items: center;
      gap: var(--space-1);
    }

    .table__sort {
      display: inline-flex;
      color: var(--color-primary);
    }

    .table__th--right .table__th-content { justify-content: flex-end; }
    .table__th--center .table__th-content { justify-content: center; }

    .table__body {
      background: var(--color-surface);
    }

    .table__row {
      border-bottom: 1px solid var(--color-border-light);
      transition: background-color var(--transition-fast);
    }
    .table__row:last-child {
      border-bottom: none;
    }
    .table__row:hover {
      background: var(--color-gray-50);
    }

    .table__td {
      padding: var(--space-3) var(--space-4);
      color: var(--color-text-primary);
      vertical-align: middle;
    }

    .table__td--left { text-align: left; }
    .table__td--center { text-align: center; }
    .table__td--right { text-align: right; }

    .table__td--empty {
      padding: var(--space-12) var(--space-4);
      text-align: center;
    }

    /* Empty state */
    .table__empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-2);
      color: var(--color-text-muted);
    }

    .table__empty-text {
      font-size: var(--font-size-sm);
      margin: 0;
    }

    /* Skeleton */
    .table__skeleton {
      display: block;
      height: 14px;
      width: 80%;
      border-radius: var(--radius-sm);
      background: linear-gradient(90deg, var(--color-gray-100) 25%, var(--color-gray-200) 50%, var(--color-gray-100) 75%);
      background-size: 200% 100%;
      animation: shimmer 1.4s ease-in-out infinite;
    }

    @keyframes shimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
  `]
})
export class TableComponent {
  columns = input<TableColumn[]>([]);
  data = input<any[]>([]);
  loading = input(false);
  emptyMessage = input<string>('Nenhum registro encontrado.');
  emptyIcon = input(false);
  bordered = input(true);
  rowKey = input<string>('id');
  initialSort = input<{ key: string; dir: SortDirection }>({ key: '', dir: null });

  sortChange = output<{ key: string; dir: SortDirection }>();
  rowClick = output<any>();

  sortKey = signal<string>(this.initialSort().key);
  sortDir = signal<SortDirection>(this.initialSort().dir);
  skeletonRows = Array.from({ length: 5 }, (_, i) => i);

  containerClass = computed(() =>
    this.bordered() ? '' : 'table-container--borderless'
  );

  thClass(col: TableColumn) {
    return [
      'table__th',
      col.sortable ? 'table__th--sortable' : '',
      col.align === 'right' ? 'table__th--right' : '',
      col.align === 'center' ? 'table__th--center' : ''
    ].filter(Boolean).join(' ');
  }

  sortedData = computed(() => {
    const data = this.data();
    const key = this.sortKey();
    const dir = this.sortDir();

    if (!key || !dir) return data;

    return [...data].sort((a, b) => {
      const aVal = a[key];
      const bVal = b[key];

      if (aVal === bVal) return 0;

      let comparison = 0;
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        comparison = aVal - bVal;
      } else if (aVal instanceof Date && bVal instanceof Date) {
        comparison = aVal.getTime() - bVal.getTime();
      } else {
        comparison = String(aVal ?? '').localeCompare(String(bVal ?? ''), 'pt-BR', { numeric: true });
      }

      return dir === 'asc' ? comparison : -comparison;
    });
  });

  getRowKeyValue(row: any): string {
    const key = this.rowKey();
    return String(row[key] ?? JSON.stringify(row));
  }

  onSort(key: string) {
    const currentKey = this.sortKey();
    const currentDir = this.sortDir();

    let newDir: SortDirection;
    if (currentKey !== key) {
      newDir = 'asc';
    } else if (currentDir === 'asc') {
      newDir = 'desc';
    } else {
      newDir = null;
    }

    this.sortKey.set(newDir ? key : '');
    this.sortDir.set(newDir);
    this.sortChange.emit({ key: newDir ? key : '', dir: newDir });
  }

  onSortKeydown(event: KeyboardEvent, key: string) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.onSort(key);
    }
  }
}