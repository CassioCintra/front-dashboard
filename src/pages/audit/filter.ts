import type { AuditQuery } from '../../api/audit';
import { actionOf, TYPES } from './actions';

const DAY = 24 * 60 * 60 * 1000;

export const PERIODS = [
  { id: 'today', name: 'Hoje' },
  { id: '7d', name: 'Últimos 7 dias' },
  { id: '30d', name: 'Últimos 30 dias' },
];

export interface AuditFilter {
  type: string;
  action: string;
  person: string;
  flag: string;
  period: string;
}

export const NO_FILTER: AuditFilter = {
  type: '',
  action: '',
  person: '',
  flag: '',
  period: '',
};

export function filterOf(search: URLSearchParams): AuditFilter {
  const known = (name: string, valid: (value: string) => boolean) => {
    const value = search.get(name) ?? '';
    return valid(value) ? value : '';
  };
  return {
    type: known('type', (value) => TYPES.some(({ id }) => id === value)),
    action: known('action', (value) => actionOf(value) !== undefined),
    person: search.get('person') ?? '',
    flag: search.get('flag') ?? '',
    period: known('period', (value) => PERIODS.some(({ id }) => id === value)),
  };
}

export function searchOf(filter: AuditFilter, pages = 1): string {
  const search = new URLSearchParams(
    Object.entries(filter).filter(([, value]) => value),
  );
  if (pages > 1) search.set('pages', String(pages));
  return `?${search}`;
}

export function changeFilter(
  filter: AuditFilter,
  changes: Partial<AuditFilter>,
): AuditFilter {
  const changed = { ...filter, ...changes };
  if (changes.flag) changed.type = 'flags';
  if (changed.type && changed.type !== 'flags') changed.flag = '';
  const source = TYPES.find(({ id }) => id === changed.type)?.source;
  if (source && actionOf(changed.action)?.source !== source) {
    changed.action = '';
  }
  return changed;
}

export function isFiltering(filter: AuditFilter): boolean {
  return Object.values(filter).some(Boolean);
}

export function queryOf(
  filter: AuditFilter,
  now = Date.now(),
): Omit<AuditQuery, 'page' | 'size'> {
  return {
    source: filter.flag
      ? 'FLAG_EVENT'
      : TYPES.find(({ id }) => id === filter.type)?.source,
    action: filter.action || undefined,
    actorId: filter.person || undefined,
    resourceId: filter.flag || undefined,
    from: startOf(filter.period, now),
  };
}

function startOf(period: string, now: number): string | undefined {
  if (period === 'today') {
    return new Date(new Date(now).setHours(0, 0, 0, 0)).toISOString();
  }
  if (period === '7d') return new Date(now - 7 * DAY).toISOString();
  if (period === '30d') return new Date(now - 30 * DAY).toISOString();
  return undefined;
}
