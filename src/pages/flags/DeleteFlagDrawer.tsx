import { ENVIRONMENTS } from '../workspace/environments';
import { isOn } from '../../api/flags';
import { AccessForm } from '../../forms/AccessForm';
import { FlagDrawer } from './FlagDrawer';
import { flagPath } from './paths';

export function DeleteFlagDrawer() {
  return (
    <FlagDrawer step centered title={(flagName) => `Apagar ${flagName}?`}>
      {(flag, workspace) => {
        const on = ENVIRONMENTS.filter(({ id }) => isOn(flag, id));
        return (
          <>
            <p>A flag sai de todos os ambientes, e não dá para desfazer.</p>
            {on.length > 0 && (
              <p>
                <strong>
                  Ela está ligada em {on.map(({ name }) => name).join(', ')}.
                </strong>
              </p>
            )}
            <AccessForm
              cancelTo={flagPath(workspace.id, flag.flagName)}
              danger
              submit="Apagar flag"
              submitting="Apagando…"
            />
          </>
        );
      }}
    </FlagDrawer>
  );
}
