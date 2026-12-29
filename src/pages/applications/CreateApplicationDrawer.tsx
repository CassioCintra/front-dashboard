import { useActionData, useNavigate } from 'react-router';
import { ButtonLink } from '../../components/Button';
import { Drawer } from '../../components/Drawer';
import { TextField } from '../../components/TextField';
import { AccessForm } from '../../forms/AccessForm';
import { useOpenWorkspace } from '../workspace/workspace.route';
import type { CredentialsResult } from './applications.route';
import { CredentialsDrawer } from './CredentialsDrawer';
import { applicationsPath } from './paths';

export function CreateApplicationDrawer() {
  const { workspace } = useOpenWorkspace();
  const result = useActionData<CredentialsResult>();
  const navigate = useNavigate();
  const list = applicationsPath(workspace.id);
  if (result && 'clientSecret' in result) {
    return <CredentialsDrawer credentials={result} />;
  }
  return (
    <Drawer title="Nova aplicação" onClose={() => void navigate(list)}>
      <p>
        Crie uma para cada serviço que vai ler as flags de {workspace.name}. O
        secret aparece no próximo passo.
      </p>
      <AccessForm submit="Criar aplicação" submitting="Criando…">
        <TextField
          label="Nome"
          name="name"
          hint="Precisa ser único entre as aplicações ativas do workspace."
          autoComplete="off"
          maxLength={100}
          required
        />
      </AccessForm>
      <ButtonLink variant="secondary" to={list}>
        Cancelar
      </ButtonLink>
    </Drawer>
  );
}
