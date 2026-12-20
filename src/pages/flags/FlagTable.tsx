import { Link } from 'react-router';
import type { Flag } from '../../api/flags';
import { ENVIRONMENTS } from '../workspace/environments';
import { useOpenWorkspace } from '../workspace/workspace.route';
import { EnvironmentSwitch } from './EnvironmentSwitch';
import { flagPath } from './paths';
import styles from './FlagTable.module.css';

interface Props {
  flags: Flag[];
  readOnly: boolean;
}

export function FlagTable({ flags, readOnly }: Props) {
  const { workspace } = useOpenWorkspace();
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
              <Link
                to={flagPath(workspace.id, flag.flagName)}
                className={styles.name}
              >
                {flag.flagName}
              </Link>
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
