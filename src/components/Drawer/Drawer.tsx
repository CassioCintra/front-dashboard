import { type ReactNode, useEffect, useId, useRef } from 'react';
import { CloseIcon } from '../icons';
import styles from './Drawer.module.css';

interface Props {
  title: string;
  centered?: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function Drawer({ title, centered, onClose, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<Element>(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    opener.current ??= document.activeElement;
    if (element && !element.open) element.showModal();
    return () => returnFocusTo(opener.current);
  }, []);

  return (
    <dialog
      ref={dialog}
      className={
        centered ? `${styles.drawer} ${styles.centered}` : styles.drawer
      }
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

// O React remove o painel sem fechá-lo, então o navegador não devolve o foco sozinho.
function returnFocusTo(opener: Element | null) {
  const target =
    opener?.isConnected && opener !== document.body
      ? opener
      : document.querySelector('main');
  if (target instanceof HTMLElement) target.focus();
}
