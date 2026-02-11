import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableState } from '../state/table-state.store';
import { FilterKey } from '../state/filter.definition.model';
import { FilterState, TableQuery } from '../state/table-query.model';

@Component({
  standalone: true,
  selector: 'app-filter-bar',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="filter-bar">
      <div class="filters">
        <ng-container *ngFor="let key of visibleFilters">
          <div class="filter">
            <button
              (click)="openFilter(key)"
              [class.active]="filterCount(key) > 0"
              [attr.aria-pressed]="filterCount(key) > 0"
            >
              {{ filterLabels[key] || key }}
              <span class="bubble" *ngIf="filterCount(key) > 0">{{ filterCount(key) }}</span>
            </button>

            <!-- dropdown per filter -->
            <div *ngIf="openKey === key" class="dropdown">
              <ng-container [ngSwitch]="key">
                <div *ngSwitchCase="'search'">
                  <input [(ngModel)]="searchTerm" placeholder="Search..." />
                  <div class="history" *ngIf="history.length">
                    <div *ngFor="let h of history" (click)="applyHistory(h)">{{ h }}</div>
                  </div>
                  <div class="actions">
                    <button (click)="applySearch()">Apply</button>
                    <button (click)="clearFilter('search')" *ngIf="filterCount('search') > 0">
                      Clear
                    </button>
                  </div>
                </div>

                <div *ngSwitchCase="'status'">
                  <label *ngFor="let s of statusOptions">
                    <input type="checkbox" [(ngModel)]="statusMap[s]" /> {{ s }}
                    <span class="opt-count">{{ statusCounts[s] || 0 }}</span>
                  </label>
                  <div class="actions">
                    <button (click)="applyStatus()">Apply</button>
                    <button (click)="clearFilter('status')" *ngIf="filterCount('status') > 0">
                      Clear
                    </button>
                  </div>
                </div>

                <div *ngSwitchCase="'asset'">
                  <input placeholder="Search assets" [(ngModel)]="assetSearch" />
                  <div class="options">
                    <label *ngFor="let a of filteredAssetOptions">
                      <input type="checkbox" [(ngModel)]="assetSelected[a]" /> {{ a }}
                      <span class="opt-count">{{ assetCounts[a] || 0 }}</span>
                    </label>
                  </div>
                  <div class="actions">
                    <button (click)="applyMulti('asset', selectedFromMap(assetSelected))">
                      Apply
                    </button>
                    <button (click)="clearFilter('asset')" *ngIf="filterCount('asset') > 0">
                      Clear
                    </button>
                  </div>
                </div>

                <div *ngSwitchCase="'type'">
                  <label *ngFor="let t of typeOptions">
                    <input type="checkbox" [(ngModel)]="typeMap[t]" /> {{ t }}
                    <span class="opt-count">{{ typeCounts[t] || 0 }}</span>
                  </label>
                  <div class="actions">
                    <button (click)="applyMulti('type', selectedFromMap(typeMap))">Apply</button>
                    <button (click)="clearFilter('type')" *ngIf="filterCount('type') > 0">
                      Clear
                    </button>
                  </div>
                </div>

                <div *ngSwitchCase="'license'">
                  <label *ngFor="let l of licenseOptions">
                    <input type="checkbox" [(ngModel)]="licenseMap[l]" /> {{ l }}
                    <span class="opt-count">{{ licenseCounts[l] || 0 }}</span>
                  </label>
                  <div class="actions">
                    <button (click)="applyMulti('license', selectedFromMap(licenseMap))">
                      Apply
                    </button>
                    <button (click)="clearFilter('license')" *ngIf="filterCount('license') > 0">
                      Clear
                    </button>
                  </div>
                </div>

                <div *ngSwitchCase="'hardware'">
                  <label *ngFor="let h of hardwareOptions">
                    <input type="checkbox" [(ngModel)]="hardwareMap[h]" /> {{ h }}
                    <span class="opt-count">{{ hardwareCounts[h] || 0 }}</span>
                  </label>
                  <div class="actions">
                    <button (click)="applyMulti('hardware', selectedFromMap(hardwareMap))">
                      Apply
                    </button>
                    <button (click)="clearFilter('hardware')" *ngIf="filterCount('hardware') > 0">
                      Clear
                    </button>
                  </div>
                </div>

                <div *ngSwitchCase="'lastUpdated'">
                  <label
                    ><input type="radio" name="lr" [(ngModel)]="lastRange" value="24h" /> Last
                    24h</label
                  >
                  <label
                    ><input type="radio" name="lr" [(ngModel)]="lastRange" value="7d" /> Last 7
                    days</label
                  >
                  <label
                    ><input type="radio" name="lr" [(ngModel)]="lastRange" value="custom" />
                    Custom</label
                  >
                  <div *ngIf="lastRange === 'custom'">
                    <input type="date" [(ngModel)]="customFrom" />
                    <input type="date" [(ngModel)]="customTo" />
                  </div>
                  <div class="actions">
                    <button (click)="applyLastUpdated()">Apply</button>
                    <button
                      (click)="clearFilter('lastUpdated')"
                      *ngIf="filterCount('lastUpdated') > 0"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              </ng-container>
            </div>
          </div>
        </ng-container>
        <button class="more-filters" (click)="showMore = !showMore" aria-expanded="{{ showMore }}">
          More filters
        </button>

        <div class="more-panel" *ngIf="showMore">
          <div class="more-row" *ngFor="let k of allFilters">
            <label>
              <input
                type="checkbox"
                [checked]="isVisible(k)"
                (change)="store.toggleFilterVisibility(k)"
              />
              {{ filterLabels[k] || k }}
            </label>
          </div>
        </div>

        <button *ngIf="hasActiveFilters" class="clear-all" (click)="clearAll()">
          Clear filters
        </button>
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
      .more-filters {
        background: #f5f5f5;
        border: 1px solid #ccc;
        padding: 3px 8px;
        display: flex;
        height: fit-content;
      }
      .more-panel {
        position: absolute;
        background: white;
        border: 1px solid #ddd;
        padding: 8px;
        margin-top: 6px;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
        z-index: 10;
      }
      .more-row {
        padding: 4px 0;
      }
      .opt-count {
        display: inline-block;
        background: #f0f0f0;
        color: #333;
        padding: 2px 6px;
        border-radius: 12px;
        margin-left: 8px;
        font-size: 12px;
      }
      .clear-all {
        display: flex;
        height: fit-content;
      }
    `,
  ],
})
export class FilterBarComponent {
  showMore = false;
  allFilters: FilterKey[] = [
    'search',
    'status',
    'asset',
    'type',
    'license',
    'hardware',
    'lastUpdated',
  ];
  openKey: string | null = null;
  searchTerm = '';
  statusMap: { Running: boolean; Stopped: boolean; Warnings: boolean } = {
    Running: false,
    Stopped: false,
    Warnings: false,
  };

  // options
  assetOptions = ['Paris-1', 'Paris-2', 'Berlin-1'];
  typeOptions = ['VM', 'BareMetal', 'Container'];
  licenseOptions = ['GPL', 'Enterprise', 'Trial'];
  hardwareOptions = ['x86', 'ARM'];
  statusOptions = ['Running', 'Stopped', 'Warnings'] as const;

  filterLabels: Record<string, string> = {
    search: 'Search',
    status: 'Status',
    asset: 'Asset',
    type: 'Type',
    license: 'License',
    hardware: 'Hardware',
    lastUpdated: 'Last Updated',
  };

  // multi-select maps and helpers
  assetSearch = '';
  assetSelected: Record<string, boolean> = {};
  typeMap: Record<string, boolean> = {};
  licenseMap: Record<string, boolean> = {};
  hardwareMap: Record<string, boolean> = {};

  // last updated
  lastRange: '24h' | '7d' | 'custom' = '24h';
  customFrom: string | null = null;
  customTo: string | null = null;

  constructor(public store: TableState) {
    for (const a of this.assetOptions) this.assetSelected[a] = false;
    for (const t of this.typeOptions) this.typeMap[t] = false;
    for (const l of this.licenseOptions) this.licenseMap[l] = false;
    for (const h of this.hardwareOptions) this.hardwareMap[h] = false;
  }

  get statusCounts() {
    return this.store.getOptionCounts('status', Array.from(this.statusOptions));
  }

  get assetCounts() {
    return this.store.getOptionCounts('asset', this.filteredAssetOptions as string[]);
  }

  get typeCounts() {
    return this.store.getOptionCounts('type', this.typeOptions);
  }

  get licenseCounts() {
    return this.store.getOptionCounts('license', this.licenseOptions);
  }

  get hardwareCounts() {
    return this.store.getOptionCounts('hardware', this.hardwareOptions);
  }

  get history() {
    return this.store.searchHistory();
  }

  get visibleFilters(): FilterKey[] {
    return Array.from(this.store.query().visibleFilters || []) as FilterKey[];
  }

  isVisible(key: FilterKey) {
    const s = this.store.query().visibleFilters as Set<FilterKey> | undefined;
    return !!s && s.has(key);
  }

  filterCount(key: FilterKey): number {
    const f = (this.store.query().filters || {}) as FilterState;
    const val = f[key];
    if (val == null) return 0;
    if (Array.isArray(val)) return val.length;
    if (typeof val === 'string' && val.trim()) return 1;
    if (typeof val === 'object' && (val.from || val.range)) return 1;
    return 0;
  }

  openFilter(key: FilterKey) {
    if (this.openKey === key) {
      this.openKey = null;
      return;
    }
    this.openKey = key;

    // initialize local maps from current query values
    const f = (this.store.query().filters || {}) as FilterState;
    if (key === 'status') {
      const arr: string[] = Array.isArray(f.status) ? f.status : [];
      this.statusMap.Running = arr.includes('Running');
      this.statusMap.Stopped = arr.includes('Stopped');
      this.statusMap.Warnings = arr.includes('Warnings');
    }
    if (key === 'asset') {
      const arr: string[] = Array.isArray(f.asset) ? f.asset : [];
      for (const a of this.assetOptions) this.assetSelected[a] = arr.includes(a);
    }
    if (key === 'type') {
      const arr: string[] = Array.isArray(f.type) ? f.type : [];
      for (const t of this.typeOptions) this.typeMap[t] = arr.includes(t);
    }
    if (key === 'license') {
      const arr: string[] = Array.isArray(f.license) ? f.license : [];
      for (const l of this.licenseOptions) this.licenseMap[l] = arr.includes(l);
    }
    if (key === 'hardware') {
      const arr: string[] = Array.isArray(f.hardware) ? f.hardware : [];
      for (const h of this.hardwareOptions) this.hardwareMap[h] = arr.includes(h);
    }
    if (key === 'search') {
      this.searchTerm = typeof f.search === 'string' ? f.search : '';
    }
    if (key === 'lastUpdated') {
      const cur = f.lastUpdated || null;
      if (cur && typeof cur !== 'string' && 'range' in cur) {
        this.lastRange = cur.range;
        if (cur.range === 'custom') {
          this.customFrom = cur.from || null;
          this.customTo = cur.to || null;
        }
      } else {
        this.lastRange = '24h';
      }
    }
  }

  applySearch() {
    this.store.setFilter('search' as FilterKey, this.searchTerm);
    this.openKey = null;
  }

  applyHistory(term: string) {
    this.searchTerm = term;
    this.applySearch();
  }

  applyStatus() {
    const arr = Object.entries(this.statusMap)
      .filter(([, v]) => v)
      .map(([k]) => k);
    this.store.setFilter('status' as FilterKey, arr);
    this.openKey = null;
  }

  applyMulti(key: FilterKey, values: string[]) {
    this.store.setFilter(key, values);
    this.openKey = null;
  }

  selectedFromMap(map: Record<string, boolean>) {
    return Object.keys(map).filter((k) => map[k]);
  }

  get filteredAssetOptions() {
    const term = this.assetSearch.trim().toLowerCase();
    if (!term) return this.assetOptions;
    return this.assetOptions.filter((a) => a.toLowerCase().includes(term));
  }

  applyLastUpdated() {
    if (this.lastRange === 'custom' && this.customFrom && this.customTo) {
      this.store.setFilter('lastUpdated' as FilterKey, {
        range: 'custom',
        from: this.customFrom,
        to: this.customTo,
      });
    } else {
      this.store.setFilter('lastUpdated' as FilterKey, { range: this.lastRange });
    }
    this.openKey = null;
  }

  clearFilter(key: FilterKey) {
    const next = { ...this.store.query() } as TableQuery;
    next.filters = { ...(next.filters || {}) };
    delete next.filters[key];
    this.store.query.set(next);
  }

  get hasActiveFilters() {
    return Object.keys(this.store.query().filters || {}).length > 0;
  }

  clearAll() {
    this.store.clearFilters();
  }
}
