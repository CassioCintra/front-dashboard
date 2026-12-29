import { ConfirmationDrawer } from './ConfirmationDrawer';

export function RevokeApplicationDrawer() {
  return (
    <ConfirmationDrawer
      title={(name) => `Revogar ${name}?`}
      submit="Revogar aplicação"
      submitting="Revogando…"
    >
      A credencial deixa de valer e não pode ser recuperada. Um acesso já aberto
      às flags pode durar até 20 minutos.
    </ConfirmationDrawer>
  );
}
