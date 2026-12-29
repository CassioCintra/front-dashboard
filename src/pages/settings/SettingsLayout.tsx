import { NavLink, Outlet } from 'react-router';
import { applicationsPath } from '../applications/paths';
import { membersPath } from '../members/paths';
import { useOpenWorkspace } from '../workspace/workspace.route';
import styles from './SettingsLayout.module.css';

export function SettingsLayout() {
  const { workspace } = useOpenWorkspace();
  const admin = workspace.role === 'ADMIN';
  return (
    <div className={styles.page}>
      <header>
        <h1 className={styles.title}>Configurações</h1>
        <p className={styles.subtitle}>
          {admin
            ? 'Membros, permissões e aplicações do workspace.'
            : 'Membros e permissões do workspace.'}
        </p>
      </header>
      <div className={styles.grid}>
        <nav aria-label="Configurações" className={styles.nav}>
          <NavLink to={membersPath(workspace.id)}>Membros & permissões</NavLink>
          {admin && (
            <NavLink to={applicationsPath(workspace.id)}>Aplicações</NavLink>
          )}
        </nav>
        <div className={styles.content}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
