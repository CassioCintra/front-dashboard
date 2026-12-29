import { useState } from 'react';
import { useNavigate } from 'react-router';
import type { ApplicationCredentials } from '../../api/applications';
import { Button } from '../../components/Button';
import { CopyButton } from '../../components/CopyButton';
import { Drawer } from '../../components/Drawer';
import { useOpenWorkspace } from '../workspace/workspace.route';
import { configurationOf } from './configuration';
import { applicationsPath } from './paths';
import styles from './CredentialsDrawer.module.css';

export function CredentialsDrawer({
  credentials: { name, clientId, clientSecret },
}: {
  credentials: ApplicationCredentials;
}) {
  const { workspace } = useOpenWorkspace();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const configuration = configurationOf(clientId);
  const leave = () => void navigate(applicationsPath(workspace.id));
  const secretCopied = () => {
    setCopied(true);
    setLeaving(false);
  };
  return (
    <Drawer
      title={`Credencial de ${name}`}
      onClose={() => (copied ? leave() : setLeaving(true))}
    >
      <p className={styles.notice}>
        Copie o secret agora: ele não será mostrado de novo. Se perder, renove
        para gerar outro.
      </p>
      <section className={styles.section}>
        <h3>Credencial</h3>
        <div className={styles.value}>
          <span>
            Client ID
            <code>{clientId}</code>
          </span>
          <CopyButton text={clientId} label="Copiar client ID" />
        </div>
        <div className={styles.value}>
          <span>
            Secret
            <code>{clientSecret}</code>
          </span>
          <CopyButton
            text={clientSecret}
            label="Copiar secret"
            onCopied={secretCopied}
          />
        </div>
      </section>
      <section className={styles.section}>
        <header>
          <h3>application.yaml</h3>
          <CopyButton text={configuration} label="Copiar configuração" />
        </header>
        <pre>
          <code>{configuration}</code>
        </pre>
        <p className={styles.hint}>
          Guarde o secret na variável FEATURE_FLAG_CLIENT_SECRET, fora do
          repositório.
        </p>
      </section>
      {leaving ? (
        <>
          <p role="alert" className={styles.warning}>
            O secret ainda não foi copiado. Se sair agora, só renovando para
            conseguir outro.
          </p>
          <Button type="button" onClick={() => setLeaving(false)}>
            Voltar
          </Button>
          <Button type="button" variant="danger" onClick={leave}>
            Sair sem copiar
          </Button>
        </>
      ) : (
        <Button type="button" onClick={leave}>
          Já guardei o secret
        </Button>
      )}
    </Drawer>
  );
}
