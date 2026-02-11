import { Server } from '../data/mock-server.definition';
import { FilterState, LastUpdatedFilter } from '../state/table-query.model';

export function applyFilters(rows: Server[], filters: FilterState): Server[] {
  let result = rows;

  if (!filters || Object.keys(filters).length === 0) return result;

  // search: free text across multiple columns
  if (filters.search && typeof filters.search === 'string') {
    const term = filters.search.toLowerCase();
    result = result.filter((r) =>
      [
        r.serial,
        r.name,
        r.assetName,
        r.version,
        r.serverType,
        r.license,
        r.hardware,
        r.status,
      ].some((v) => String(v).toLowerCase().includes(term)),
    );
  }

  // status: array of values or special 'Warnings'
  if (filters.status && Array.isArray(filters.status) && filters.status.length) {
    const statusVals = filters.status as string[];
    result = result.filter((r) => {
      if (statusVals.includes('Warnings')) return r.warningsCount > 0 || r.status === 'Warnings';
      return statusVals.includes(r.status as string);
    });
  }

  // asset multi-select
  if (filters.asset && Array.isArray(filters.asset) && filters.asset.length) {
    const assetVals = filters.asset as string[];
    result = result.filter((r) => assetVals.includes(r.assetName));
  }

  // type -> serverType
  if (filters.type && Array.isArray(filters.type) && filters.type.length) {
    const typeVals = filters.type as string[];
    result = result.filter((r) => typeVals.includes(r.serverType));
  }

  if (filters.license && Array.isArray(filters.license) && filters.license.length) {
    const licVals = filters.license as string[];
    result = result.filter((r) => licVals.includes(r.license));
  }

  if (filters.hardware && Array.isArray(filters.hardware) && filters.hardware.length) {
    const hwVals = filters.hardware as string[];
    result = result.filter((r) => hwVals.includes(r.hardware));
  }

  if (filters.lastUpdated && typeof filters.lastUpdated === 'object') {
    const f = filters.lastUpdated as LastUpdatedFilter;
    const now = Date.now();
    if (f.range === '24h') {
      result = result.filter((r) => now - new Date(r.lastCommDate).getTime() <= 24 * 3600 * 1000);
    } else if (f.range === '7d') {
      result = result.filter(
        (r) => now - new Date(r.lastCommDate).getTime() <= 7 * 24 * 3600 * 1000,
      );
    } else if (f.range === 'custom' && f.from && f.to) {
      const from = new Date(f.from).getTime();
      const to = new Date(f.to).getTime();
      result = result.filter((r) => {
        const t = new Date(r.lastCommDate).getTime();
        return t >= from && t <= to;
      });
    }
  }

  return result;
}
