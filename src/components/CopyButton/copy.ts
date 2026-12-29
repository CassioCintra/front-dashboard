import { useState } from 'react';

export function useCopy(text: string, onCopied?: () => void) {
  const [copied, setCopied] = useState<boolean>();
  const copy = async () => {
    const done = await copyText(text);
    setCopied(done);
    if (done) onCopied?.();
  };
  const status =
    copied === undefined ? '' : copied ? 'Copiado' : 'Não foi possível copiar';
  return { copied, status, copy };
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return copyWithoutClipboard(text);
  }
}

// navigator.clipboard só existe em HTTPS ou localhost, e o dashboard também roda em HTTP.
function copyWithoutClipboard(text: string): boolean {
  const focused = document.activeElement;
  const field = document.createElement('textarea');
  field.value = text;
  field.style.position = 'fixed';
  field.style.opacity = '0';
  // Com um painel aberto, só o que está dentro dele recebe foco.
  (document.querySelector('dialog[open]') ?? document.body).append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
    if (focused instanceof HTMLElement) focused.focus();
  }
}
