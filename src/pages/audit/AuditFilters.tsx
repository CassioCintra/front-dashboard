import { ACTIONS, TYPES } from './actions';
import { type AuditFilter, PERIODS } from './filter';
import styles from '../flags/FlagFilters.module.css';
import pageStyles from './AuditPage.module.css';

export interface Choice {
  id: string;
  name: string;
}

interface Props {
  filter: AuditFilter;
  people: Choice[];
  flags: string[];
  seesInvites: boolean;
  onChange: (changes: Partial<AuditFilter>) => void;
}

export function AuditFilters({
  filter,
  people,
  flags,
  seesInvites,
  onChange,
}: Props) {
  const types = TYPES.filter(({ id }) => id !== 'invites' || seesInvites);
  const shown = types.filter(({ id }) => !filter.type || id === filter.type);
  return (
    <search className={styles.filters}>
      <fieldset className={styles.group} aria-label="Tipo">
        <span className={styles.label}>Tipo</span>
        {[{ id: '', name: 'Todos' }, ...types].map(({ id, name }) => (
          <button
            key={id}
            type="button"
            className={styles.chip}
            aria-pressed={filter.type === id}
            onClick={() => onChange({ type: id })}
          >
            {name}
          </button>
        ))}
      </fieldset>
      <div className={`${styles.group} ${styles.search} ${pageStyles.choices}`}>
        <select
          aria-label="Ação"
          value={filter.action}
          onChange={({ target }) => onChange({ action: target.value })}
        >
          <option value="">Todas as ações</option>
          {shown.map(({ id, source, name }) => (
            <optgroup key={id} label={name}>
              {ACTIONS.filter((action) => action.source === source).map(
                (action) => (
                  <option key={action.id} value={action.id}>
                    {action.name}
                  </option>
                ),
              )}
            </optgroup>
          ))}
        </select>
        <select
          aria-label="Pessoa"
          value={filter.person}
          onChange={({ target }) => onChange({ person: target.value })}
        >
          <option value="">Todas as pessoas</option>
          {people.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        <select
          aria-label="Flag"
          value={filter.flag}
          onChange={({ target }) => onChange({ flag: target.value })}
        >
          <option value="">Todas as flags</option>
          {flags.map((flag) => (
            <option key={flag}>{flag}</option>
          ))}
        </select>
        <select
          aria-label="Período"
          value={filter.period}
          onChange={({ target }) => onChange({ period: target.value })}
        >
          <option value="">Todo o período</option>
          {PERIODS.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </div>
    </search>
  );
}
