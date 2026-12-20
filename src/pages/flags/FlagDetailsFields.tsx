import type { Flag } from '../../api/flags';
import { TextField } from '../../components/TextField';
import { earliestExpiration } from './expiration';

const NOT_REMOVABLE = 'Dá para trocar, mas ainda não para remover.';

export function FlagDetailsFields({ flag }: { flag?: Flag }) {
  return (
    <>
      <TextField
        label="Tags"
        name="tags"
        hint="Separadas por vírgula."
        defaultValue={flag?.tags?.join(', ')}
        autoComplete="off"
      />
      <TextField
        label="Responsável"
        name="owner"
        hint={flag?.owner ? NOT_REMOVABLE : 'Pessoa ou time.'}
        defaultValue={flag?.owner ?? ''}
        required={Boolean(flag?.owner)}
        autoComplete="off"
        maxLength={255}
      />
      <TextField
        label="Expira em"
        name="expiresAt"
        type="date"
        min={earliestExpiration(flag?.expiresAt)}
        max="9999-12-31"
        hint={
          flag?.expiresAt
            ? NOT_REMOVABLE
            : 'Lembrete de quando remover a flag do código.'
        }
        defaultValue={flag?.expiresAt ?? ''}
        required={Boolean(flag?.expiresAt)}
      />
    </>
  );
}
