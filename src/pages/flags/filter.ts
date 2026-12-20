import { type Flag, isOn } from '../../api/flags';

export interface FlagFilter {
  environment: string;
  service: string;
  search: string;
  order: 'newest' | 'name';
}

export const NO_FILTER: FlagFilter = {
  environment: '',
  service: '',
  search: '',
  order: 'newest',
};

export function filterFlags(flags: Flag[], filter: FlagFilter): Flag[] {
  const search = filter.search.trim().toLowerCase();
  return flags
    .filter(
      (flag) =>
        (!filter.environment || isOn(flag, filter.environment)) &&
        (!filter.service || flag.serviceName === filter.service) &&
        [
          flag.flagName,
          flag.serviceName,
          flag.owner ?? '',
          ...(flag.tags ?? []),
        ]
          .join('\n')
          .toLowerCase()
          .includes(search),
    )
    .sort((one, other) =>
      filter.order === 'name'
        ? one.flagName.localeCompare(other.flagName)
        : other.id - one.id,
    );
}

export function servicesOf(flags: Flag[]): string[] {
  return [...new Set(flags.map(({ serviceName }) => serviceName))].sort();
}
