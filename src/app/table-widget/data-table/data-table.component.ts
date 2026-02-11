import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableState } from '../state/table-state.store';
import { InlineEditComponent } from './inline-edit.component';
import { NewActionsMenuComponent } from './new-actions-menu.component';
import { TitleFormatterPipe } from '../pipes/title-formatter-pipe';

@Component({
  standalone: true,
  selector: 'app-data-table',
  imports: [CommonModule, InlineEditComponent, NewActionsMenuComponent, TitleFormatterPipe],
  template: `
    <div class="table-wrapper">
      <table class="data-table" role="table">
        <thead>
          <tr>
            <th>
              <input type="checkbox" (change)="selectAll($event)" aria-label="Select all on page" />
            </th>
            <th
              *ngFor="let col of columns; let i = index"
              draggable
              (dragstart)="dragStart($event, i)"
              (dragover)="dragOver($event)"
              (drop)="drop($event, i)"
            >
              <p (click)="sort(col)">{{ col | titleFormatter }}</p>
            </th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr
            *ngFor="let row of paged(); trackBy: trackById"
            (mouseenter)="hover(row.id)"
            (mouseleave)="hover(null)"
            class="row"
            [class.warningLow]="row.warningsCount > 1 && row.warningsCount < 5"
            [class.warningHigh]="row.warningsCount > 4"
            [class.hovered]="store.hoverRowId() === row.id"
          >
            <td>
              <input type="checkbox" [checked]="isSelected(row.id)" (change)="toggle(row.id)" />
            </td>
            <td *ngFor="let col of columns">
              <ng-container [ngSwitch]="col">
                <ng-container *ngSwitchCase="'name'">
                  <app-inline-edit
                    [value]="row.name"
                    (save)="onSave(row, 'name', $event)"
                    (cancel)="onCancel()"
                  ></app-inline-edit>
                </ng-container>

                <ng-container *ngSwitchCase="'status'">
                  <span>{{ row.status }}</span>
                </ng-container>

                <ng-container *ngSwitchCase="'warningsCount'">
                  <span [class.warn]="row.warningsCount > 1">{{ row.warningsCount }}</span>
                </ng-container>

                <ng-container *ngSwitchCase="'lastCommDate'">
                  <span>{{ row.lastCommDate | date: 'short' }}</span>
                </ng-container>

                <ng-container *ngSwitchDefault>
                  {{ row[col] }}
                </ng-container>
              </ng-container>
            </td>
            <td>
              <app-new-actions-menu
                *ngIf="store.hoverRowId() === row.id"
                [rowId]="row.id"
              ></app-new-actions-menu>
            </td>
          </tr>
        </tbody>
      </table>

      <div class="footer">
        <label
          >Rows per page:
          <select (change)="setPageSize($any($event.target).value)">
            <option [value]="5">5</option>
            <option [value]="10" selected>10</option>
            <option [value]="25">25</option>
          </select>
        </label>
        <div class="pager">
          <button (click)="prevPage()">Prev</button>
          <span>Page {{ query().pagination.page + 1 }} / {{ pagesCount() }}</span>
          <button (click)="nextPage()">Next</button>
        </div>
        <div>Total: {{ filtered().length }}</div>
      </div>
    </div>
  `,
  styles: [
    `
      .data-table {
        width: 100%;
        border-collapse: collapse;
      }
      .data-table th,
      .data-table td {
        border: 1px solid #eee;
        padding: 6px;
        text-align: left;
      }
      .row:hover,
      .row.hovered {
        background: #ebebeb67;
      }
      .table-wrapper {
        overflow: auto;
      }
      .warn {
        color: orange;
        font-weight: 600;
      }
      .warningLow {
        background: #ffe4beff;
      }
      .warningHigh {
        background: #ff3838ff;
      }
    `,
  ],
})
export class DataTableComponent {
  dragIndex: number | null = null;

  constructor(public store: TableState) {}

  get columns(): Array<keyof import('../data/mock-server.definition').Server> {
    return this.store.query().columnOrder as Array<
      keyof import('../data/mock-server.definition').Server
    >;
  }

  paged() {
    return this.store.paged();
  }

  filtered() {
    return this.store.filtered();
  }

  query() {
    return this.store.query();
  }

  trackById(_: number, item: import('../data/mock-server.definition').Server) {
    return item.id;
  }

  hover(id: string | null) {
    this.store.hoverRowId.set(id);
  }

  isSelected(id: string) {
    return this.store.selection().has(id);
  }

  toggle(id: string) {
    this.store.toggleRowSelection(id);
  }

  selectAll(e: Event) {
    const checked = (e.target as HTMLInputElement).checked;
    if (checked) this.store.selectAllOnPage();
    else this.store.clearSelection();
  }

  sort(col: keyof import('../data/mock-server.definition').Server) {
    const q = this.store.query();
    const cur = q.sorting;
    const dir = cur.columnId === col ? (cur.direction === 'asc' ? 'desc' : 'asc') : 'asc';
    this.store.setSorting(col, dir as 'asc' | 'desc');
  }

  dragStart(evt: DragEvent, index: number) {
    this.dragIndex = index;
    evt.dataTransfer?.setData('text/plain', String(index));
  }

  dragOver(evt: DragEvent) {
    evt.preventDefault();
  }

  drop(evt: DragEvent, toIndex: number) {
    evt.preventDefault();
    const from = this.dragIndex;
    if (from == null) return;
    this.store.reorderColumns(from, toIndex);
    this.dragIndex = null;
  }

  onSave(
    row: import('../data/mock-server.definition').Server,
    column: keyof import('../data/mock-server.definition').Server,
    value: string,
  ) {
    this.store.saveEdit(row.id, column, value);
  }

  onCancel() {
    this.store.cancelEdit();
  }

  prevPage() {
    const p = this.store.query().pagination.page;
    if (p > 0) this.store.setPage(p - 1);
  }

  nextPage() {
    const p = this.store.query().pagination.page;
    if (p < this.pagesCount() - 1) this.store.setPage(p + 1);
  }

  setPageSize(value: number | string) {
    const n = Number(value);
    if (!isNaN(n) && n > 0) this.store.setPageSize(n);
  }

  pagesCount() {
    const total = this.filtered().length;
    const size = this.store.query().pagination.pageSize;
    return Math.max(1, Math.ceil(total / size));
  }
}
