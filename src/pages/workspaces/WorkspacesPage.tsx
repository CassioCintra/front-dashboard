import {
  Form,
  Link,
  useLoaderData,
  useNavigation,
  useSearchParams,
} from 'react-router';
import { AccessLayout } from '../../components/AccessLayout';
import { ChevronIcon } from '../../components/icons';
import { LogoutForm } from '../../components/LogoutForm';
import { describeLastAccess } from './last-access';
import { RoleBadge } from './RoleBadge';
import { WorkspaceAvatar } from './WorkspaceAvatar';
import type { WorkspaceChoice } from './workspaces.route';
import styles from './WorkspacesPage.module.css';

export function WorkspacesPage() {
  const { user, workspaces } = useLoaderData<WorkspaceChoice>();
  const lostAccess = useSearchParams()[0].has('lost-access');
  const busy = useNavigation().state !== 'idle';
  return (
    <AccessLayout
      wide
      title="Escolha um workspace"
      description={descriptionOf(workspaces.length, lostAccess)}
      footer={
        <>
          <span>Entrando como {user.email}</span>
          <LogoutForm />
        </>
      }
    >
      {workspaces.length > 0 && (
        <Form method="post">
          <ul className={styles.list}>
            {workspaces.map((workspace, position) => (
              <li key={workspace.id}>
                <button
                  name="workspaceId"
                  value={workspace.id}
                  className={styles.workspace}
                  disabled={busy}
                >
                  <WorkspaceAvatar name={workspace.name} position={position} />
                  <span className={styles.text}>
                    <span className={styles.name}>{workspace.name}</span>
                    <span className={styles.meta}>
                      {describeLastAccess(workspace.lastAccessedAt)}
                    </span>
                  </span>
                  <RoleBadge role={workspace.role} />
                  <ChevronIcon />
                </button>
              </li>
            ))}
          </ul>
        </Form>
      )}
      <Link to="/workspaces/new">Criar workspace</Link>
    </AccessLayout>
  );
}

function descriptionOf(count: number, lostAccess: boolean): string {
  if (count === 0) {
    return 'Você ainda não participa de nenhum. Crie o primeiro ou peça um convite.';
  }
  return lostAccess
    ? 'Você não tem acesso a esse workspace. Escolha outro para continuar.'
    : 'Cada workspace tem as próprias flags, membros e ambientes.';
}
