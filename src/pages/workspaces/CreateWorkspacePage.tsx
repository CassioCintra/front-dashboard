import { Link, useLoaderData } from 'react-router';
import type { User } from '../../api/session';
import { AccessLayout } from '../../components/AccessLayout';
import { LogoutForm } from '../../components/LogoutForm';
import { TextField } from '../../components/TextField';
import { AccessForm } from '../../forms/AccessForm';

export function CreateWorkspacePage() {
  const user = useLoaderData<User>();
  return (
    <AccessLayout
      title="Criar workspace"
      description="Você será ADMIN e poderá convidar outras pessoas. Para entrar em um que já existe, peça um convite."
      footer={
        <>
          <span>Entrando como {user.email}</span>
          <LogoutForm />
        </>
      }
    >
      <AccessForm submit="Criar workspace" submitting="Criando…">
        <TextField
          label="Nome"
          name="name"
          autoComplete="organization"
          maxLength={255}
          required
        />
      </AccessForm>
      <Link to="/workspaces">Voltar</Link>
    </AccessLayout>
  );
}
