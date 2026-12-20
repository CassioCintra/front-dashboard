import { Link, useLoaderData } from 'react-router';
import type { Workspace } from '../../api/workspaces';
import { AccessLayout } from '../../components/AccessLayout';
import { LogoutForm } from '../../components/LogoutForm';

export function WorkspacePage() {
  const { name, role } = useLoaderData<Workspace>();
  return (
    <AccessLayout
      title={name}
      description={`Você entrou neste workspace como ${role}. As flags vão aparecer aqui.`}
      footer={
        <>
          <Link to="/workspaces">Trocar de workspace</Link>
          <LogoutForm />
        </>
      }
    />
  );
}
