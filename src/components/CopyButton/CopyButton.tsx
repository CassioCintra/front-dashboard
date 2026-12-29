import { Button } from '../Button';
import { useCopy } from './copy';
import styles from './CopyButton.module.css';

interface Props {
  text: string;
  label: string;
  onCopied?: () => void;
}

export function CopyButton({ text, label, onCopied }: Props) {
  const { status, copy } = useCopy(text, onCopied);
  return (
    <>
      <Button
        type="button"
        compact
        variant="secondary"
        onClick={() => void copy()}
      >
        {status || label}
      </Button>
      <output className={styles.announcement}>{status}</output>
    </>
  );
}
