import { Link, Outlet, useMatch } from 'react-router';
import { isOn } from '../../api/flags';
import {
  AuditIcon,
  ChevronIcon,
  FlagIcon,
  SettingsIcon,
} from '../../components/icons';
import { LogoutForm } from '../../components/LogoutForm';
import { initialsOf } from '../../text/initials';
import { auditPath } from '../audit/paths';
import { membersPath } from '../members/paths';
import { ENVIRONMENTS } from './environments';
import { useOpenWorkspace } from './workspace.route';
import styles from './WorkspaceLayout.module.css';

export function WorkspaceLayout() {
  const { user, workspace, flags } = useOpenWorkspace();
  const inSettings = useMatch('/workspaces/:workspaceId/settings/*');
  const inAudit = useMatch('/workspaces/:workspaceId/audit');
  const inFlags = !inSettings && !inAudit;
  return (
    <div className={styles.page}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <span className={styles.mark} aria-hidden="true" />
          Switchboard
        </div>
        <Link
          to="/workspaces"
          className={styles.workspace}
          aria-label={`${workspace.name} workspace · ${workspace.role.toLowerCase()}, trocar de workspace`}
        >
          <span className={styles.initials} aria-hidden="true">
            {initialsOf(workspace.name)}
          </span>
          <span className={styles.text}>
            <span className={styles.name}>{workspace.name}</span>{' '}
            <span className={styles.detail}>
              workspace · {workspace.role.toLowerCase()}
            </span>
          </span>
          <ChevronIcon />
        </Link>
        <nav aria-label="Workspace" className={styles.section}>
          <h2>Workspace</h2>
          <Link
            to={`/workspaces/${workspace.id}`}
            className={inFlags ? `${styles.item} active` : styles.item}
            aria-current={inFlags ? 'page' : undefined}
          >
            <FlagIcon />
            <span>Feature Flags</span>
            <span className={styles.count}>{flags.length}</span>
          </Link>
          <Link
            to={auditPath(workspace.id)}
            className={inAudit ? `${styles.item} active` : styles.item}
            aria-current={inAudit ? 'page' : undefined}
          >
            <AuditIcon />
            <span>Auditoria</span>
          </Link>
          <Link
            to={membersPath(workspace.id)}
            className={inSettings ? `${styles.item} active` : styles.item}
            aria-current={inSettings ? 'page' : undefined}
          >
            <SettingsIcon />
            <span>Configurações</span>
          </Link>
        </nav>
        <section className={`${styles.section} ${styles.environments}`}>
          <h2>Ambientes</h2>
          <ul>
            {ENVIRONMENTS.map(({ id, name, color }) => (
              <li key={id}>
                <span
                  className={styles.dot}
                  style={{ color }}
                  aria-hidden="true"
                />
                <span>{name}</span>
                <span className={styles.count}>
                  {describeActive(
                    flags.filter((flag) => isOn(flag, id)).length,
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>
        <div className={styles.person}>
          <span className={styles.avatar} aria-hidden="true">
            {initialsOf(user.name)}
          </span>
          <span className={styles.text}>
            <span className={styles.name}>{user.name}</span>
            <span className={styles.detail}>{user.email}</span>
          </span>
          <LogoutForm />
        </div>
      </aside>
      <main className={styles.main} tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
}

function describeActive(count: number): string {
  return count === 1 ? '1 ativa' : `${count} ativas`;
}
