import type { CSSProperties } from 'react';
import { useFetcher } from 'react-router';
import { type Flag, isOn } from '../../api/flags';
import type { Refusal } from '../../forms/refusal';
import type { Environment } from '../workspace/environments';
import styles from './EnvironmentSwitch.module.css';

interface Props {
  flag: Flag;
  environment: Environment;
  readOnly: boolean;
}

export function EnvironmentSwitch({ flag, environment, readOnly }: Props) {
  const fetcher = useFetcher<Refusal | null>();
  const busy = fetcher.state !== 'idle';
  const requested = fetcher.formData?.get('enabled');
  const on = requested ? requested === 'true' : isOn(flag, environment.id);

  const toggle = () => {
    if (busy) return;
    void fetcher.submit(
      {
        flagName: flag.flagName,
        environment: environment.id,
        enabled: String(!on),
      },
      { method: 'post' },
    );
  };

  return (
    <>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-busy={busy}
        aria-label={`${flag.flagName} em ${environment.name}`}
        disabled={readOnly}
        className={styles.switch}
        style={{ '--environment': environment.color } as CSSProperties}
        onClick={toggle}
      >
        <span className={styles.label}>{environment.label}</span>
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
