import type { Member } from '../../api/members';
import type { Role } from '../../api/workspaces';
import styles from './Card.module.css';

export const ROLES: { role: Role; plural: string; description: string }[] = [
  {
    role: 'ADMIN',
    plural: 'admins',
    description:
      'Gerencia membros, convites e aplicações, e altera as flags em todos os ambientes.',
  },
  {
    role: 'EDITOR',
    plural: 'editors',
    description: 'Cria, edita, liga e desliga flags em todos os ambientes.',
  },
  {
    role: 'VIEWER',
    plural: 'viewers',
    description: 'Só consulta as flags e os membros.',
  },
];

export function RolesCard({ members }: { members: Member[] }) {
  return (
    <section className={styles.card} aria-labelledby="roles-title">
      <header className={styles.head}>
        <h2 id="roles-title">Papéis</h2>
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
