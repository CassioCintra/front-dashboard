import { CheckIcon, CopyIcon } from '../icons';
import { useCopy } from './copy';
import styles from './CopyButton.module.css';

interface Props {
  text: string;
  label: string;
  className?: string;
}

export function CopyIconButton({ text, label, className }: Props) {
  const { copied, status, copy } = useCopy(text);
  return (
    <>
      <button
        type="button"
        className={className}
        aria-label={label}
        title={status || label}
        onClick={() => void copy()}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </button>
      <output
        className={copied === false ? styles.failure : styles.announcement}
      >
        {status}
      </output>
    </>
  );
}
