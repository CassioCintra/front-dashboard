import { Link, useFetcher } from 'react-router';
import type { Member } from '../../api/members';
import type { Role } from '../../api/workspaces';
import { TrashIcon } from '../../components/icons';
import type { Refusal } from '../../forms/refusal';
import { describeLastAccess } from '../workspaces/last-access';
import { RoleBadge } from '../workspaces/RoleBadge';
import { WorkspaceAvatar } from '../workspaces/WorkspaceAvatar';
import { useOpenWorkspace } from '../workspace/workspace.route';
import { ROLES } from './roles';
import { memberPath } from './paths';
import styles from '../settings/Card.module.css';

interface Props {
  member: Member;
  position: number;
  editable: boolean;
}

export function MemberRow({ member, position, editable }: Props) {
  const { workspace } = useOpenWorkspace();
  const fetcher = useFetcher<Refusal | null>();
  const busy = fetcher.state !== 'idle';
  const role = (fetcher.formData?.get('role') as Role | null) ?? member.role;
  const path = memberPath(workspace.id, member.userId);
  return (
    <li className={styles.row}>
      <WorkspaceAvatar name={member.name} position={position} />
      <span className={styles.who}>
        <strong>{member.name}</strong>
        <span className={styles.meta}>{member.email}</span>
      </span>
      <span className={styles.role}>
        {editable ? (
          <select
            aria-label={`Papel de ${member.name}`}
            value={role}
            disabled={busy}
            onChange={({ target }) =>
              void fetcher.submit(
                { role: target.value },
                { method: 'post', action: `${path}/role` },
              )
            }
          >
            {ROLES.map(({ role: choice }) => (
              <option key={choice}>{choice}</option>
            ))}
          </select>
        ) : (
          <RoleBadge role={member.role} />
        )}
      </span>
      <span className={styles.when}>
        {describeLastAccess(member.lastAccessedAt)}
      </span>
      {editable && (
        <Link
          to={`${path}/remove`}
          className={styles.icon}
          aria-label={`Remover ${member.name}`}
        >
          <TrashIcon />
        </Link>
      )}
      {!busy && fetcher.data && (
        <p role="alert" className={styles.refusal}>
          {fetcher.data.message}
        </p>
      )}
    </li>
  );
}
