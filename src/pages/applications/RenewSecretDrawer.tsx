import { useActionData } from 'react-router';
import type { CredentialsResult } from './applications.route';
import { ConfirmationDrawer } from './ConfirmationDrawer';
import { CredentialsDrawer } from './CredentialsDrawer';

export function RenewSecretDrawer() {
  const result = useActionData<CredentialsResult>();
  if (result && 'clientSecret' in result) {
    return <CredentialsDrawer credentials={result} />;
  }
  return (
    <ConfirmationDrawer
      title={(name) => `Renovar o secret de ${name}?`}
      submit="Renovar secret"
      submitting="Renovando…"
    >
      O secret atual deixa de valer na hora. O serviço só consegue entrar de
      novo depois de receber o novo secret.
    </ConfirmationDrawer>
  );
}
