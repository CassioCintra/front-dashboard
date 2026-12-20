import type { ReactNode } from 'react';
import styles from './AccessLayout.module.css';

interface Props {
  title: string;
  description: string;
  children?: ReactNode;
}

export function AccessLayout({ title, description, children }: Props) {
  return (
    <main className={styles.page}>
      <div className={styles.brand}>
        <span className={styles.mark} aria-hidden="true" />
        Switchboard
      </div>
      <section className={styles.card}>
        <header className={styles.heading}>
          <h1>{title}</h1>
          <p>{description}</p>
        </header>
        {children}
      </section>
      <footer className={styles.footer}>
        Switchboard · feature flags por ambiente
      </footer>
    </main>
  );
}
