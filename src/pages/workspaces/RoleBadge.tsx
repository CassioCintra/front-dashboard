import type { Role } from '../../api/workspaces';
import styles from './RoleBadge.module.css';

export function RoleBadge({ role }: { role: Role }) {
  return (
    <span
      className={
        role === 'ADMIN' ? `${styles.role} ${styles.admin}` : styles.role
      }
    >
      {role}
    </span>
  );
}
