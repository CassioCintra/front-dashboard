import { type ReactNode, useEffect, useId, useRef } from 'react';
import { CloseIcon } from '../icons';
import styles from './Drawer.module.css';

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function Drawer({ title, onClose, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      className={styles.drawer}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      {children}
      <button
        type="button"
        className={styles.close}
        aria-label="Fechar"
        onClick={onClose}
      >
        <CloseIcon />
      </button>
    </dialog>
  );
}
