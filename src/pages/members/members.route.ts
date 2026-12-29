import {
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
  redirect,
  useRouteLoaderData,
} from 'react-router';
import {
  changeRole,
  listMembers,
  type Member,
  removeMember,
} from '../../api/members';
import { requireSession } from '../../api/session';
import type { Role } from '../../api/workspaces';
import { fieldsOf, type Refusal, refusalOf } from '../../forms/refusal';
import { membersPath } from './paths';

export const MEMBERS_ROUTE = 'members';

const ROLE_ORDER: Role[] = ['ADMIN', 'EDITOR', 'VIEWER'];
const NOT_ADMIN = 'Só quem é ADMIN pode mudar os membros.';
const LAST_ADMIN = 'O workspace precisa de pelo menos um ADMIN.';

export async function membersLoader({
  params,
}: LoaderFunctionArgs): Promise<Member[]> {
  const members = await listMembers(params.workspaceId!);
  return members.sort(byRoleAndName);
}

export function useMembers(): Member[] {
  return useRouteLoaderData<Member[]>(MEMBERS_ROUTE)!;
}

export async function roleAction({
  request,
  params,
}: ActionFunctionArgs): Promise<Refusal | null> {
  const { role } = await fieldsOf(request);
  return refusalOf(
    async () => {
      await changeRole(params.workspaceId!, params.userId!, role as Role);
      return null;
    },
    {
      403: NOT_ADMIN,
      404: 'Essa pessoa não está mais no workspace.',
      409: LAST_ADMIN,
    },
  );
}

export async function removeMemberAction({
  params,
}: ActionFunctionArgs): Promise<Response | Refusal> {
  const workspaceId = params.workspaceId!;
  const userId = params.userId!;
  const { user } = await requireSession();
  return refusalOf(
    async () => {
      await removeMember(workspaceId, userId);
      return redirect(user.id === userId ? '/' : membersPath(workspaceId));
    },
    {
      403: NOT_ADMIN,
      404: 'Essa pessoa não está mais no workspace.',
      409: LAST_ADMIN,
    },
  );
}

function byRoleAndName(first: Member, second: Member): number {
  return (
    ROLE_ORDER.indexOf(first.role) - ROLE_ORDER.indexOf(second.role) ||
    first.name.localeCompare(second.name, 'pt-BR')
  );
}
