import { ButtonLink } from '../../components/Button';
import { ENVIRONMENTS } from '../workspace/environments';
import { CopyButton } from '../../components/CopyButton';
import { EnvironmentSwitch } from './EnvironmentSwitch';
import { FlagDrawer } from './FlagDrawer';
import { flagPath } from './paths';
import styles from './FlagDetailsDrawer.module.css';

export function FlagDetailsDrawer() {
  return (
    <FlagDrawer title={(flagName) => flagName}>
      {(flag, workspace) => {
        const path = flagPath(workspace.id, flag.flagName);
        const readOnly = workspace.role === 'VIEWER';
        return (
          <>
            <div className={styles.actions}>
              <CopyButton text={flag.flagName} label="Copiar nome" />
              {!readOnly && (
                <>
                  <ButtonLink compact variant="secondary" to={`${path}/edit`}>
                    Editar
                  </ButtonLink>
                  <ButtonLink compact variant="danger" to={`${path}/delete`}>
                    Apagar
                  </ButtonLink>
                </>
              )}
            </div>
            <section className={styles.section}>
              <h3>Ambientes</h3>
              {ENVIRONMENTS.map((environment) => (
                <EnvironmentSwitch
                  key={environment.id}
                  wide
                  flag={flag}
                  environment={environment}
                  readOnly={readOnly}
                />
              ))}
            </section>
            <section className={styles.section}>
              <h3>Detalhes</h3>
              <dl className={styles.details}>
                <dt>Serviço</dt>
                <dd>{flag.serviceName}</dd>
                <dt>Responsável</dt>
                <dd>{flag.owner ?? '—'}</dd>
                <dt>Tags</dt>
                <dd>{flag.tags?.join(', ') || '—'}</dd>
                <dt>Expira em</dt>
                <dd>{formatDate(flag.expiresAt)}</dd>
              </dl>
            </section>
            <section className={styles.section}>
              <h3>Integração</h3>
              <pre>
                <code>{`@FeatureFlag("${flag.flagName}")`}</code>
              </pre>
            </section>
          </>
        );
      }}
    </FlagDrawer>
  );
}

function formatDate(date: string | null): string {
  return date ? date.split('-').reverse().join('/') : '—';
}
