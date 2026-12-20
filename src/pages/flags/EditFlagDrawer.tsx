import { AccessForm } from '../../forms/AccessForm';
import { FlagDetailsFields } from './FlagDetailsFields';
import { FlagDrawer } from './FlagDrawer';

export function EditFlagDrawer() {
  return (
    <FlagDrawer step title={(flagName) => `Editar ${flagName}`}>
      {(flag) => (
        <AccessForm submit="Salvar" submitting="Salvando…">
          <FlagDetailsFields flag={flag} />
        </AccessForm>
      )}
    </FlagDrawer>
  );
}
