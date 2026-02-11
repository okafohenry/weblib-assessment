import { FilterKey } from './filter.definition.model';
import { Server } from '../data/mock-server.definition';

// Possible shapes for filter values used in the UI
export type LastUpdatedFilter = { range: '24h' | '7d' | 'custom'; from?: string | null; to?: string | null };
export type FilterValue = string | string[] | LastUpdatedFilter | null;

export type FilterState = Partial<Record<FilterKey, FilterValue>>;

export interface TableQuery {
  filters: FilterState;
  sorting: {
    columnId: string | null;
    direction: 'asc' | 'desc' | null;
  };
  pagination: {
    page: number;
    pageSize: number;
  };
  columnOrder: Array<keyof Server>;
  visibleFilters: Set<FilterKey>;
}
