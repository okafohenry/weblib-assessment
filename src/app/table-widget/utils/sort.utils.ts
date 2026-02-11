import { Server } from '../data/mock-server.definition';

export type SortDirection = 'asc' | 'desc';

export function sortRows(
  rows: Server[],
  column: keyof Server | null,
  direction: SortDirection | null,
): Server[] {
  if (!column || !direction) return rows;

  const copy = rows.slice();

  copy.sort((a, b) => {
    const va = a[column];
    const vb = b[column];

    // handle undefined/null
    if (va == null && vb == null) return 0;
    if (va == null) return direction === 'asc' ? -1 : 1;
    if (vb == null) return direction === 'asc' ? 1 : -1;

    // Dates
    if (va instanceof Date || vb instanceof Date) {
      const na = new Date(va as unknown as string | number | Date).getTime();
      const nb = new Date(vb as unknown as string | number | Date).getTime();
      return direction === 'asc' ? na - nb : nb - na;
    }

    // numbers
    if (typeof va === 'number' && typeof vb === 'number') {
      return direction === 'asc' ? va - vb : vb - va;
    }

    // fallback to string comparison
    const sa = String(va).toLowerCase();
    const sb = String(vb).toLowerCase();
    return direction === 'asc' ? sa.localeCompare(sb) : sb.localeCompare(sa);
  });

  return copy;
}
