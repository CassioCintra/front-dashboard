import styles from './Button.module.css';

export interface ButtonStyle {
  variant?: 'primary' | 'secondary' | 'danger';
  compact?: boolean;
}

export function classOf({ variant = 'primary', compact }: ButtonStyle): string {
  return [styles.button, styles[variant], compact && styles.compact]
    .filter(Boolean)
    .join(' ');
}
