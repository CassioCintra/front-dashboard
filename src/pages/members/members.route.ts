import {
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
  redirect,
  useRouteLoaderData,
} from 'react-router';
import { hasStatus } from '../../api/http';
import {
  invite,
  type Invite,
  listInvites,
  resendInvite,
  revokeInvite,
} from '../../api/invites';
import {
  changeRole,
  listMembers,
  type Member,
  removeMember,
} from '../../api/members';
import { requireSession } from '../../api/session';
import type { Role } from '../../api/workspaces';
import { fieldsOf, type Refusal } from '../../forms/refusal';
import { membersPath } from './paths';

export const MEMBERS_ROUTE = 'members';

const ROLE_ORDER: Role[] = ['ADMIN', 'EDITOR', 'VIEWER'];
const NOT_ADMIN = 'Só quem é ADMIN pode mudar membros e convites.';
const LAST_ADMIN = 'O workspace precisa de pelo menos um ADMIN.';
const TRY_AGAIN =
  'Não foi possível concluir agora. Tente de novo em instantes.';

export interface MembersData {
  members: Member[];
  invites: Invite[] | null;
}

export async function membersLoader({
  params,
}: LoaderFunctionArgs): Promise<MembersData> {
  const workspaceId = params.workspaceId!;
  const [members, invites] = await Promise.all([
    listMembers(workspaceId),
    invitesVisibleIn(workspaceId),
  ]);
  return { members: members.sort(byRoleAndName), invites };
}

export function useMembers(): MembersData {
  return useRouteLoaderData<MembersData>(MEMBERS_ROUTE)!;
}

export async function inviteAction({
  request,
  params,
}: ActionFunctionArgs): Promise<Response | Refusal> {
  const workspaceId = params.workspaceId!;
  const { email, role } = await fieldsOf(request);
  return refusalOf(
    async () => {
      await invite(workspaceId, email.trim(), role as Role);
      return redirect(membersPath(workspaceId));
    },
    {
      400: 'Confira o e-mail.',
      409: 'Já existe um convite pendente para esse e-mail.',
    },
  );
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
    { 404: 'Essa pessoa não está mais no workspace.', 409: LAST_ADMIN },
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
    { 404: 'Essa pessoa não está mais no workspace.', 409: LAST_ADMIN },
  );
}

export async function resendAction({
  params,
}: ActionFunctionArgs): Promise<Refusal | null> {
  return refusalOf(async () => {
    await resendInvite(params.workspaceId!, params.inviteId!);
    return null;
  }, INVITE_GONE);
}

export async function revokeAction({
  params,
}: ActionFunctionArgs): Promise<Refusal | null> {
  return refusalOf(async () => {
    await revokeInvite(params.workspaceId!, params.inviteId!);
    return null;
  }, INVITE_GONE);
}

const INVITE_GONE = {
  404: 'Esse convite não existe mais.',
  409: 'Esse convite já foi aceito ou revogado.',
};

async function invitesVisibleIn(workspaceId: string): Promise<Invite[] | null> {
  try {
    return await listInvites(workspaceId);
  } catch (error) {
    if (hasStatus(error, 403)) return null;
    throw error;
  }
}

function byRoleAndName(first: Member, second: Member): number {
  return (
    ROLE_ORDER.indexOf(first.role) - ROLE_ORDER.indexOf(second.role) ||
    first.name.localeCompare(second.name, 'pt-BR')
  );
}

async function refusalOf<Result>(
  act: () => Promise<Result>,
  reasons: Record<number, string>,
): Promise<Result | Refusal> {
  try {
    return await act();
  } catch (error) {
    if (error instanceof Response) throw error;
    if (hasStatus(error, 403)) return { message: NOT_ADMIN };
    const reason = Object.entries(reasons).find(([status]) =>
      hasStatus(error, Number(status)),
    );
    return { message: reason ? reason[1] : TRY_AGAIN };
  }
}
