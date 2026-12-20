import { ENVIRONMENTS } from '../workspace/environments';
import type { FlagFilter } from './filter';
import styles from './FlagFilters.module.css';

interface Props {
  filter: FlagFilter;
  services: string[];
  onChange: (changes: Partial<FlagFilter>) => void;
}

const CHOICES = [{ id: '', name: 'todas' }, ...ENVIRONMENTS];

export function FlagFilters({ filter, services, onChange }: Props) {
  return (
    <search className={styles.filters}>
      <fieldset className={styles.group} aria-label="Ligadas em">
        <span className={styles.label}>Ligadas em</span>
        {CHOICES.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            className={styles.chip}
            aria-pressed={filter.environment === id}
            onClick={() => onChange({ environment: id })}
          >
            {name}
          </button>
        ))}
      </fieldset>
      <label className={styles.group}>
        <span className={styles.label}>Serviço</span>
        <select
          value={filter.service}
          onChange={({ target }) => onChange({ service: target.value })}
        >
          <option value="">Todos os serviços</option>
          {services.map((service) => (
            <option key={service}>{service}</option>
          ))}
        </select>
      </label>
      <label className={`${styles.group} ${styles.search}`}>
        <span className={styles.label}>Busca</span>
        <input
          type="search"
          value={filter.search}
          placeholder="ex: checkout_v2"
          spellCheck={false}
          onChange={({ target }) => onChange({ search: target.value })}
        />
      </label>
      <label className={styles.group}>
        <span className={styles.label}>Ordenar</span>
        <select
          value={filter.order}
          onChange={({ target }) =>
            onChange({ order: target.value as FlagFilter['order'] })
          }
        >
          <option value="newest">Mais novas</option>
          <option value="name">Nome</option>
        </select>
      </label>
    </search>
  );
}
