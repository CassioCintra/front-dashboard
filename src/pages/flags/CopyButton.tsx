import { useState } from 'react';
import { Button } from '../../components/Button';

export function CopyButton({ text }: { text: string }) {
  const [label, setLabel] = useState('Copiar nome');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setLabel('Copiado');
    } catch {
      setLabel('Não foi possível copiar');
    }
  };

  return (
    <Button
      type="button"
      compact
      variant="secondary"
      aria-live="polite"
      onClick={() => void copy()}
    >
      {label}
    </Button>
  );
}
