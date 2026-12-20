import { ENVIRONMENTS } from '../workspace/environments';
import { isOn } from '../../api/flags';
import { AccessForm } from '../../forms/AccessForm';
import { FlagDrawer } from './FlagDrawer';

export function DeleteFlagDrawer() {
  return (
    <FlagDrawer step title={(flagName) => `Apagar ${flagName}?`}>
      {(flag) => {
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
            <AccessForm danger submit="Apagar flag" submitting="Apagando…" />
          </>
        );
      }}
    </FlagDrawer>
  );
}
