import type { Flag } from '../../api/flags';
import { ENVIRONMENTS } from '../workspace/environments';
import { EnvironmentSwitch } from './EnvironmentSwitch';
import styles from './FlagTable.module.css';

interface Props {
  flags: Flag[];
  readOnly: boolean;
}

export function FlagTable({ flags, readOnly }: Props) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th scope="col">Flag</th>
          <th scope="col">Serviço</th>
          <th scope="col">Responsável</th>
          <th scope="col">Ambientes</th>
        </tr>
      </thead>
      <tbody>
        {flags.map((flag) => (
          <tr key={flag.id}>
            <th scope="row">
              <span className={styles.name}>{flag.flagName}</span>
              {flag.tags && flag.tags.length > 0 && (
                <span className={styles.tags}>{flag.tags.join(' · ')}</span>
              )}
            </th>
            <td>
              <span className={styles.service}>{flag.serviceName}</span>
            </td>
            <td className={styles.owner}>{flag.owner ?? '—'}</td>
            <td>
              <div className={styles.switches}>
                {ENVIRONMENTS.map((environment) => (
                  <EnvironmentSwitch
                    key={environment.id}
                    flag={flag}
                    environment={environment}
                    readOnly={readOnly}
                  />
                ))}
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
