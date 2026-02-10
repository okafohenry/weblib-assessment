import { Signal } from "@angular/core";
import { Server } from "../data/mock-server.definition";

export type FilterKey =
  | 'search'
  | 'status'
  | 'asset'
  | 'type'
  | 'license'
  | 'hardware'
  | 'lastUpdated';

export interface FilterDefinition<TValue> {
  key: FilterKey;
  label: string;
  type: 'search' | 'multi' | 'radio' | 'date-range';
  disabled: Signal<boolean>;
  options?: Signal<IIRFilterOptions[]>;
  apply: (row: Server, value: TValue) => boolean;
}
