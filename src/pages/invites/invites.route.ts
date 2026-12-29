import {
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
  redirect,
} from 'react-router';
import { hasStatus } from '../../api/http';
import {
  invite,
  type Invite,
  listInvites,
  resendInvite,
  revokeInvite,
} from '../../api/invites';
import type { Role } from '../../api/workspaces';
import { fieldsOf, type Refusal, refusalOf } from '../../forms/refusal';
import { invitesPath } from './paths';

const NOT_ADMIN = 'Só quem é ADMIN pode mudar os convites.';
const INVITE_GONE = {
  403: NOT_ADMIN,
  404: 'Esse convite não existe mais.',
  409: 'Esse convite já foi aceito ou revogado.',
};

export async function invitesLoader({
  params,
}: LoaderFunctionArgs): Promise<Invite[] | null> {
  try {
    return await listInvites(params.workspaceId!);
  } catch (error) {
    if (hasStatus(error, 403)) return null;
    throw error;
  }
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
      return redirect(invitesPath(workspaceId));
    },
    {
      400: 'Confira o e-mail.',
      403: NOT_ADMIN,
      409: 'Já existe um convite pendente para esse e-mail.',
    },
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
