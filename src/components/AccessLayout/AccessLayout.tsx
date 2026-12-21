import type { ReactNode } from 'react';
import styles from './AccessLayout.module.css';

interface Props {
  title: string;
  description: string;
  footer?: ReactNode;
  badge?: ReactNode;
  wide?: boolean;
  children?: ReactNode;
}

export function AccessLayout({
  title,
  description,
  footer,
  badge,
  wide,
  children,
}: Props) {
  return (
    <main className={styles.page}>
      <div className={styles.brand}>
        <span className={styles.mark} aria-hidden="true" />
        Switchboard
      </div>
      <section className={wide ? `${styles.card} ${styles.wide}` : styles.card}>
        {badge}
        <header className={styles.heading}>
          <h1>{title}</h1>
          <p>{description}</p>
        </header>
        {children}
        {footer && <div className={styles.account}>{footer}</div>}
      </section>
      <footer className={styles.footer}>
        Switchboard · feature flags por ambiente
      </footer>
    </main>
  );
}
