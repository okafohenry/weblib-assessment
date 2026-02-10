import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableState } from '../state/table-state.store';

@Component({
  standalone: true,
  selector: 'app-filter-bar',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="filter-bar">
      <div class="filters">
        <div class="filter">
          <button (click)="toggleSearch()" [class.active]="openKey === 'search'">Search</button>
          <div *ngIf="openKey === 'search'" class="dropdown">
            <input [(ngModel)]="searchTerm" placeholder="Search..." />
            <button (click)="applySearch()">Apply</button>
            <div class="history" *ngIf="history.length">
              <div *ngFor="let h of history" (click)="applyHistory(h)">{{ h }}</div>
            </div>
          </div>
        </div>

        <div class="filter">
          <button (click)="toggleStatus()" [class.active]="isStatusActive">Status</button>
          <div *ngIf="openKey === 'status'" class="dropdown">
            <label><input type="checkbox" [(ngModel)]="statusMap.Running" /> Running</label>
            <label><input type="checkbox" [(ngModel)]="statusMap.Stopped" /> Stopped</label>
            <label><input type="checkbox" [(ngModel)]="statusMap.Warnings" /> Warnings</label>
            <button (click)="applyStatus()">Apply</button>
          </div>
        </div>

        <button *ngIf="hasActiveFilters" (click)="clearAll()">Clear filters</button>
      </div>
    </div>
  `,
  styles: [
    `
      .filter-bar {
        padding: 8px;
        border-bottom: 1px solid #eee;
      }
      .filters {
        display: flex;
        gap: 8px;
      }
      .dropdown {
        background: white;
        padding: 8px;
        border: 1px solid #ccc;
      }
    `,
  ],
})
export class FilterBarComponent {
  openKey: string | null = null;
  searchTerm = '';
  statusMap: { Running: boolean; Stopped: boolean; Warnings: boolean } = {
    Running: false,
    Stopped: false,
    Warnings: false,
  };

  constructor(private store: TableState) {}

  get history() {
    return this.store.searchHistory();
  }

  toggleSearch() {
    this.openKey = this.openKey === 'search' ? null : 'search';
  }

  applySearch() {
    this.store.setFilter('search' as any, this.searchTerm);
    this.openKey = null;
  }

  applyHistory(term: string) {
    this.searchTerm = term;
    this.applySearch();
  }

  toggleStatus() {
    this.openKey = this.openKey === 'status' ? null : 'status';
  }

  get isStatusActive() {
    const f = this.store.query().filters as any;
    return f.status && f.status.length;
  }

  get hasActiveFilters() {
    return Object.keys(this.store.query().filters || {}).length > 0;
  }

  applyStatus() {
    const arr = Object.entries(this.statusMap)
      .filter(([, v]) => v)
      .map(([k]) => k);
    this.store.setFilter('status' as any, arr);
    this.openKey = null;
  }

  clearAll() {
    this.store.clearFilters();
  }
}
