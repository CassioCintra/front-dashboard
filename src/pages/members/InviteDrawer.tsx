import { useNavigate } from 'react-router';
import { Drawer } from '../../components/Drawer';
import { SelectField } from '../../components/SelectField';
import { TextField } from '../../components/TextField';
import { AccessForm } from '../../forms/AccessForm';
import { useOpenWorkspace } from '../workspace/workspace.route';
import { membersPath } from './paths';
import { ROLES } from './RolesCard';

export function InviteDrawer() {
  const { workspace } = useOpenWorkspace();
  const navigate = useNavigate();
  return (
    <Drawer
      title="Convidar para o workspace"
      onClose={() => void navigate(membersPath(workspace.id))}
    >
      <p>
        A pessoa recebe um link por e-mail, válido por 3 dias, para entrar em{' '}
        {workspace.name}.
      </p>
      <AccessForm submit="Enviar convite" submitting="Enviando…">
        <TextField
          label="E-mail"
          name="email"
          type="email"
          autoComplete="off"
          maxLength={255}
          required
        />
        <SelectField label="Papel" name="role" defaultValue="EDITOR">
          {ROLES.map(({ role, description }) => (
            <option key={role} value={role}>
              {role} — {description}
            </option>
          ))}
        </SelectField>
      </AccessForm>
    </Drawer>
  );
}
