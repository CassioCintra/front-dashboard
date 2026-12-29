import { NavLink, Outlet } from 'react-router';
import { applicationsPath } from '../applications/paths';
import { invitesPath } from '../invites/paths';
import { membersPath } from '../members/paths';
import { permissionsPath } from '../permissions/paths';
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
            ? 'Membros, convites, permissões e aplicações do workspace.'
            : 'Membros e permissões do workspace.'}
        </p>
      </header>
      <div className={styles.grid}>
        <nav aria-label="Configurações" className={styles.nav}>
          <NavLink to={membersPath(workspace.id)}>Membros</NavLink>
          {admin && <NavLink to={invitesPath(workspace.id)}>Convites</NavLink>}
          <NavLink to={permissionsPath(workspace.id)}>Permissões</NavLink>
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
