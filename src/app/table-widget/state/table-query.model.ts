import { FilterKey } from './filter.definition.model';
import { Server } from '../data/mock-server.definition';

export type FilterState = Partial<Record<FilterKey, any>>;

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
