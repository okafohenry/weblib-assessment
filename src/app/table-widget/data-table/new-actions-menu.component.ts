import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableState } from '../state/table-state.store';
import { TableActionEvent } from '../state/table-action.model';

@Component({
  standalone: true,
  selector: 'app-new-actions-menu',
  imports: [CommonModule],
  template: `
    <div class="actions">
      <button (click)="openMenu = !openMenu">More</button>
      <ul *ngIf="openMenu" class="menu">
        <li (click)="do('OPEN_LOCAL_UI')">Open Local Administration UI</li>
        <li (click)="do('MOVE_SERVER')">Move Server</li>
        <li (click)="do('CONNECT_REMOTE')">Connect Remote Services</li>
        <li (click)="do('DEBUG_24H')">24h Advanced Debug Mode</li>
      </ul>
    </div>
  `,
  styles: [
    `
      .menu {
        list-style: none;
        margin: 0;
        padding: 4px;
        border: 1px solid #ccc;
        background: #fff;
      }
    `,
  ],
})
export class NewActionsMenuComponent {
  @Input() rowId!: string;
  @Output() action = new EventEmitter<TableActionEvent>();
  openMenu = false;

  constructor(private store: TableState) {}

  do(action: string) {
    const selected = Array.from(this.store.selection());
    const targets = selected.length ? selected : [this.rowId];
    
    this.store.performAction(action, targets);
    const rows = this.store.filtered().filter((r) => targets.includes(r.id));
    this.action.emit({ action: action as TableActionEvent['action'], targetRows: rows });
    this.openMenu = false;
  }
}
