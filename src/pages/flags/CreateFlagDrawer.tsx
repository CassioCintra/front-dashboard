import { useNavigate } from 'react-router';
import { Drawer } from '../../components/Drawer';
import { TextField } from '../../components/TextField';
import { AccessForm } from '../../forms/AccessForm';
import { useOpenWorkspace } from '../workspace/workspace.route';
import { servicesOf } from './filter';
import { FlagDetailsFields } from './FlagDetailsFields';
import { workspacePath } from './paths';

const NAME_PATTERN = '[A-Za-z0-9][A-Za-z0-9._\\-]*';
const NAME_HINT = 'Letras sem acento, números, ponto, _ ou -.';

export function CreateFlagDrawer() {
  const { workspace, flags } = useOpenWorkspace();
  const navigate = useNavigate();
  return (
    <Drawer
      title="Nova flag"
      onClose={() => void navigate(workspacePath(workspace.id))}
    >
      <p>A flag nasce desligada em todos os ambientes.</p>
      <AccessForm submit="Criar flag" submitting="Criando…">
        <TextField
          label="Nome"
          name="flagName"
          hint={NAME_HINT}
          pattern={NAME_PATTERN}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={255}
          required
        />
        <TextField
          label="Serviço"
          name="serviceName"
          hint={NAME_HINT}
          pattern={NAME_PATTERN}
          list="services"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={255}
          required
        />
        <datalist id="services">
          {servicesOf(flags).map((service) => (
            <option key={service}>{service}</option>
          ))}
        </datalist>
        <FlagDetailsFields />
      </AccessForm>
    </Drawer>
  );
}
