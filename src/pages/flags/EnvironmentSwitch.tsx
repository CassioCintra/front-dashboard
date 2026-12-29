import type { CSSProperties } from 'react';
import { useFetcher } from 'react-router';
import { type Flag, isOn } from '../../api/flags';
import type { Refusal } from '../../forms/refusal';
import type { Environment } from '../workspace/environments';
import { useOpenWorkspace } from '../workspace/workspace.route';
import { flagPath } from './paths';
import styles from './EnvironmentSwitch.module.css';

interface Props {
  flag: Flag;
  environment: Environment;
  readOnly: boolean;
  wide?: boolean;
}

export function EnvironmentSwitch({
  flag,
  environment,
  readOnly,
  wide,
}: Props) {
  const { workspace } = useOpenWorkspace();
  const fetcher = useFetcher<Refusal | null>();
  const busy = fetcher.state !== 'idle';
  const requested = fetcher.formData?.get('enabled');
  const on = requested ? requested === 'true' : isOn(flag, environment.id);

  const toggle = () => {
    if (busy) return;
    void fetcher.submit(
      { enabled: String(!on) },
      {
        method: 'post',
        action: `${flagPath(workspace.id, flag.flagName)}/environments/${environment.id}`,
      },
    );
  };

  return (
    <>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-busy={busy}
        aria-label={`${flag.flagName} em ${spoken(environment)}`}
        disabled={readOnly}
        className={wide ? `${styles.switch} ${styles.wide}` : styles.switch}
        style={
          {
            '--environment': environment.color,
            '--environment-text': environment.textColor,
          } as CSSProperties
        }
        onClick={toggle}
      >
        <span className={styles.label}>
          {wide ? environment.name : environment.label}
        </span>
        {wide && (
          <span className={styles.state}>{on ? 'Ligada' : 'Desligada'}</span>
        )}
        <span className={styles.track} />
      </button>
      {!busy && fetcher.data && (
        <p role="alert" className={styles.refusal}>
          {fetcher.data.message}
        </p>
      )}
    </>
  );
}

// O nome lido precisa conter o texto visível: "STG" não aparece em "staging".
function spoken({ name, label }: Environment): string {
  return name.includes(label.toLowerCase()) ? name : `${name} (${label})`;
}
