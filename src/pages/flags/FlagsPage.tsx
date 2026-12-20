import { useState } from 'react';
import { isOn } from '../../api/flags';
import { useOpenWorkspace } from '../workspace/workspace.route';
import { filterFlags, NO_FILTER, servicesOf } from './filter';
import { FlagFilters } from './FlagFilters';
import { FlagTable } from './FlagTable';
import { NoFlags } from './NoFlags';
import styles from './FlagsPage.module.css';

export function FlagsPage() {
  const { flags, workspace } = useOpenWorkspace();
  const [filter, setFilter] = useState(NO_FILTER);
  const shown = filterFlags(flags, filter);
  const onInProduction = flags.filter((flag) => isOn(flag, 'prod')).length;
  return (
    <div className={styles.page}>
      <header>
        <h1 className={styles.title}>Feature Flags</h1>
        <output className={styles.subtitle}>
          {flags.length === 0
            ? 'Nenhuma flag neste workspace ainda'
            : `Mostrando ${shown.length} de ${flags.length} flags`}
        </output>
      </header>
      {flags.length === 0 ? (
        <NoFlags />
      ) : (
        <>
          <dl className={styles.stats}>
            <Stat label="Total de flags" value={flags.length} />
            <Stat label="Ligadas em prod" value={onInProduction} />
            <Stat
              label="Desligadas em prod"
              value={flags.length - onInProduction}
            />
          </dl>
          <FlagFilters
            filter={filter}
            services={servicesOf(flags)}
            onChange={(changes) => setFilter({ ...filter, ...changes })}
          />
          {shown.length > 0 ? (
            <FlagTable flags={shown} readOnly={workspace.role === 'VIEWER'} />
          ) : (
            <p className={styles.nothing}>
              Nenhuma flag com esses filtros.{' '}
              <button type="button" onClick={() => setFilter(NO_FILTER)}>
                Limpar filtros
              </button>
            </p>
          )}
        </>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className={styles.stat}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
