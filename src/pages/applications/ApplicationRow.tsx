import { ButtonLink } from '../../components/Button';
import { CopyIconButton } from '../../components/CopyButton';
import cardStyles from '../settings/Card.module.css';
import { useOpenWorkspace } from '../workspace/workspace.route';
import type { ListedApplication } from './applications.route';
import { applicationPath } from './paths';
import styles from './ApplicationRow.module.css';

export function ApplicationRow({
  application: { id, name, clientId, creator, createdAt },
}: {
  application: ListedApplication;
}) {
  const { workspace } = useOpenWorkspace();
  const path = applicationPath(workspace.id, id);
  return (
    <li className={cardStyles.row}>
      <span className={cardStyles.who}>
        <strong>{name}</strong>
        <span className={cardStyles.meta}>{clientId}</span>
      </span>
      <span className={styles.created}>
        Criada por {creator ?? 'um ex-membro'} em{' '}
        {new Date(createdAt).toLocaleDateString('pt-BR')}
      </span>
      <CopyIconButton
        text={clientId}
        label={`Copiar o client ID de ${name}`}
        className={styles.copy}
      />
      <ButtonLink
        compact
        variant="secondary"
        to={`${path}/renew`}
        aria-label={`Renovar secret de ${name}`}
      >
        Renovar secret
      </ButtonLink>
      <ButtonLink
        compact
        variant="danger"
        to={`${path}/revoke`}
        aria-label={`Revogar ${name}`}
      >
        Revogar
      </ButtonLink>
    </li>
  );
}
