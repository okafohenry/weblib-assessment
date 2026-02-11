import { Injectable, signal, computed, WritableSignal } from '@angular/core';
import { MOCK_SERVERS } from '../data/mock-server';
import { TableQuery, FilterState, FilterValue } from './table-query.model';
import { Server } from '../data/mock-server.definition';
import { FilterKey } from './filter.definition.model';
import { applyFilters } from '../utils/filter.utils';
import { sortRows } from '../utils/sort.utils';

const DEFAULT_COLUMNS: Array<keyof Server> = [
  'serial',
  'name',
  'assetName',
  'version',
  'serverType',
  'license',
  'hardware',
  'status',
  'warningsCount',
  'lastCommDate',
];

const DEFAULT_FILTERS: FilterKey[] = [
  'search',
  'status',
  'asset',
  'type',
  'license',
  'hardware',
  'lastUpdated',
];

@Injectable({ providedIn: 'root' })
export class TableState {
  private readonly _data = signal<Server[]>(MOCK_SERVERS);

  // UI state (transient)
  readonly hoverRowId = signal<string | null>(null);
  readonly openFilterKey = signal<FilterKey | null>(null);
  readonly editing = signal<{ rowId: string; columnId: string } | null>(null);

  // Query/state persisted across UI interactions
  readonly query = signal<TableQuery>({
    filters: {},
    sorting: { columnId: null, direction: null },
    pagination: { page: 0, pageSize: 10 },
    columnOrder: DEFAULT_COLUMNS.slice(),
    visibleFilters: new Set(DEFAULT_FILTERS),
  });

  readonly selection = signal<Set<string>>(new Set());

  readonly searchHistory = signal<string[]>([]);

  // number of servers with warningsCount > 1
  readonly warningsCountGtOne = computed(
    () => this._data().filter((r) => r.warningsCount > 1).length,
  );

  // derived: filtered data (with sorting applied)
  readonly filtered = computed(() => {
    const q = this.query();
    const filtered = applyFilters(this._data(), q.filters);
    const column = (q.sorting.columnId as keyof Server) || null;
    const direction = q.sorting.direction as 'asc' | 'desc' | null;
    return sortRows(filtered, column, direction);
  });

  // derived: paged view
  readonly paged = computed(() => {
    const rows = this.filtered();
    const { page, pageSize } = this.query().pagination;
    const start = page * pageSize;
    return rows.slice(start, start + pageSize);
  });

  // actions
  setFilter(key: FilterKey, value: FilterValue) {
    const next: TableQuery = { ...this.query() };
    next.filters = { ...next.filters, [key]: value };
    // reset page
    next.pagination = { ...next.pagination, page: 0 };
    this.query.set(next);
    if (key === 'search' && typeof value === 'string' && value.trim()) {
      this.addSearchHistory(value.trim());
    }
  }

  clearFilters() {
    const next: TableQuery = { ...this.query() };
    next.filters = {} as FilterState;
    this.query.set(next);
  }

  toggleFilterVisibility(key: FilterKey) {
    const next = { ...this.query() };
    const set = new Set(next.visibleFilters);
    if (set.has(key)) set.delete(key);
    else set.add(key);
    next.visibleFilters = set;
    this.query.set(next);
  }

  addSearchHistory(term: string) {
    const current = this.searchHistory();
    const filtered = [term, ...current.filter((t) => t !== term)].slice(0, 3);
    this.searchHistory.set(filtered);
  }

  setSorting(columnId: keyof Server | null, direction: 'asc' | 'desc' | null) {
    const next = { ...this.query() };
    next.sorting = { columnId, direction };
    this.query.set(next);
  }

  setPage(page: number) {
    const next = { ...this.query() };
    next.pagination = { ...next.pagination, page };
    this.query.set(next);
  }

  setPageSize(size: number) {
    const next = { ...this.query() };
    next.pagination = { page: 0, pageSize: size };
    this.query.set(next);
  }

  reorderColumns(fromIndex: number, toIndex: number) {
    const cols = this.query().columnOrder.slice();
    const [moved] = cols.splice(fromIndex, 1);
    cols.splice(toIndex, 0, moved);
    const next = { ...this.query(), columnOrder: cols };
    this.query.set(next);
  }

  // selection helpers
  toggleRowSelection(id: string) {
    const s = new Set(this.selection());
    if (s.has(id)) s.delete(id);
    else s.add(id);
    this.selection.set(s);
  }

  selectAllOnPage() {
    const page = this.paged();
    const s = new Set(this.selection());
    for (const r of page) s.add(r.id);
    this.selection.set(s);
  }

  clearSelection() {
    this.selection.set(new Set());
  }

  startEdit(rowId: string, columnId: string) {
    this.editing.set({ rowId, columnId });
  }

  saveEdit(rowId: string, columnId: keyof Server, value: Server[keyof Server]) {
    const data = this._data().map((r) => (r.id === rowId ? { ...r, [columnId]: value } : r));
    this._data.set(data);
    this.editing.set(null);
  }

  cancelEdit() {
    this.editing.set(null);
  }

  performAction(action: string, targetRowIds: string[]) {
    const targets = this._data().filter((r) => targetRowIds.includes(r.id));
    console.log(
      'TableAction',
      action,
      targets.map((t) => t.serial),
    );
  }

  getOptionCounts(key: FilterKey, options: string[]) {
    const base = { ...(this.query().filters || {}) } as FilterState;
    // remove current key so counts show effect of adding this option
    delete base[key];
    const counts: Record<string, number> = {};
    for (const opt of options) {
      const testFilters: FilterState = { ...base };
      // multi-select filters are represented as arrays
      testFilters[key] = [opt];
      counts[opt] = applyFilters(this._data(), testFilters).length;
    }
    return counts;
  }
}
