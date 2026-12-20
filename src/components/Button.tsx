import type { ButtonHTMLAttributes } from 'react';
import styles from './Button.module.css';

export function Button(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="submit" {...props} className={styles.button} />;
}
