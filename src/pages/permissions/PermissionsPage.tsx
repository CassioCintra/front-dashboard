import { useLoaderData } from 'react-router';
import type { Member } from '../../api/members';
import { ROLES } from '../members/roles';
import styles from '../settings/Card.module.css';

export function PermissionsPage() {
  const members = useLoaderData<Member[]>();
  return (
    <section className={styles.card} aria-labelledby="permissions-title">
      <header className={styles.head}>
        <h2 id="permissions-title">Permissões</h2>
        <p>O que cada papel pode fazer neste workspace.</p>
      </header>
      <ul className={styles.list}>
        {ROLES.map(({ role, description }) => {
          const count = members.filter((member) => member.role === role).length;
          return (
            <li key={role} className={styles.row}>
              <span className={styles.who}>
                <span
                  className={
                    role === 'ADMIN'
                      ? `${styles.label} ${styles.admin}`
                      : styles.label
                  }
                >
                  {role}
                </span>
                <span className={styles.note}>{description}</span>
              </span>
              <span className={styles.count}>
                {count === 1 ? '1 membro' : `${count} membros`}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
