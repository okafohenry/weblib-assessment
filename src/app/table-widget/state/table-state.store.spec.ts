import { TestBed } from '@angular/core/testing';
import { TableState } from './table-state.store';
import { MOCK_SERVERS } from '../data/mock-server';

describe('TableState', () => {
  let store: TableState;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [TableState] });
    store = TestBed.inject(TableState);
  });

  it('keeps last 3 unique search terms', () => {
    store.addSearchHistory('one');
    store.addSearchHistory('two');
    store.addSearchHistory('one');
    store.addSearchHistory('three');
    store.addSearchHistory('four');
    const hist = store.searchHistory();
    expect(hist.length).toBe(3);
    expect(hist).toEqual(['four', 'three', 'one']);
  });

  it('setFilter updates query state and reset page', () => {
    store.setFilter('asset' as any, ['Paris-1']);
    const q = store.query();
    expect(q.filters.asset).toEqual(['Paris-1']);
    expect(q.pagination.page).toBe(0);
  });

  it('clearFilters resets filters', () => {
    store.setFilter('asset' as any, ['Paris-1']);
    store.clearFilters();
    expect(Object.keys(store.query().filters || {}).length).toBe(0);
  });

  it('status warning filtering includes warnings rows', () => {
    // ensure there is at least one warnings row in mocks
    const anyWarnings = MOCK_SERVERS.some((s) => s.warningsCount > 0);
    expect(anyWarnings).toBeTruthy();
    store.setFilter('status' as any, ['Warnings']);
    const filtered = store.filtered();
    expect(filtered.every((f) => f.warningsCount > 0 || f.status === 'Warnings')).toBeTruthy();
  });

  it('reorderColumns changes column order', () => {
    const before = store.query().columnOrder.slice();
    store.reorderColumns(0, 2);
    const after = store.query().columnOrder;
    expect(after[2]).toBe(before[0]);
  });

  it('saveEdit updates data and cancelEdit clears editing', () => {
    const first = store.filtered()[0];
    store.startEdit(first.id, 'name');
    expect(store.editing()).not.toBeNull();
    store.saveEdit(first.id, 'name', 'NewName');
    const updated = store.filtered().find((s) => s.id === first.id)!;
    expect(updated.name).toBe('NewName');
    expect(store.editing()).toBeNull();
  });
});
