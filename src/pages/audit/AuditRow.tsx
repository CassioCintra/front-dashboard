import type { AuditEvent } from '../../api/audit';
import { ENVIRONMENTS } from '../workspace/environments';
import { WorkspaceAvatar } from '../workspaces/WorkspaceAvatar';
import { actionOf } from './actions';
import { targetOf } from './events';
import styles from './AuditPage.module.css';

interface Props {
  event: AuditEvent;
  person: string;
  position: number;
}

export function AuditRow({ event, person, position }: Props) {
  const action = actionOf(event.action);
  const target = targetOf(event);
  const occurredAt = new Date(event.occurredAt);
  return (
    <li className={styles.row}>
      <span className={styles.person}>
        <WorkspaceAvatar name={person} position={position} />
        <span>{person}</span>
      </span>
      <span className={styles.action}>
        <span
          className={`${styles.badge} ${action ? styles[action.tone] : ''}`}
        >
          {action?.verb ?? event.action}
        </span>
      </span>
      <span className={styles.target}>
        <strong>{target.name}</strong>
        <span>{target.detail}</span>
      </span>
      <span className={styles.when}>
        {target.environment && <EnvironmentName id={target.environment} />}
        <time
          dateTime={event.occurredAt}
          title={occurredAt.toLocaleString('pt-BR')}
        >
          {occurredAt.toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </time>
      </span>
    </li>
  );
}

function EnvironmentName({ id }: { id: string }) {
  const environment = ENVIRONMENTS.find((known) => known.id === id);
  return (
    <span style={{ color: environment?.textColor }}>
      {environment?.name ?? id}
    </span>
  );
}
