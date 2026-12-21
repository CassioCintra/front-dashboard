import { type ActionFunctionArgs, redirect } from 'react-router';
import { hasStatus } from '../../api/http';
import {
  acceptInvite,
  findInvite,
  type ReceivedInvite,
} from '../../api/invites';
import { currentSession, logout, type User } from '../../api/session';
import { fieldsOf } from '../../forms/refusal';
import { enter } from '../workspaces/workspaces.route';
import { forgetInvite, keepInvite, pendingInvite } from './pending-invite';

export type InviteView =
  | {
      kind: 'open';
      invite: ReceivedInvite;
      user: User | null;
      refusal?: string;
    }
  | { kind: 'expired'; invite: ReceivedInvite; user: User | null }
  | { kind: 'gone'; user: User | null };

export async function receivedInviteLoader(): Promise<InviteView | Response> {
  const fromLink = window.location.hash.slice(1);
  const kept = pendingInvite();
  const pending =
    fromLink && fromLink !== kept?.token ? { token: fromLink } : kept;
  const [invite, session] = await Promise.all([
    pending ? findInvite(pending.token) : null,
    currentSession(),
  ]);
  const user = session?.user ?? null;
  if (
    !pending ||
    !invite ||
    invite.status === 'ACCEPTED' ||
    invite.status === 'REVOKED'
  ) {
    forgetInvite();
    return { kind: 'gone', user };
  }
  if (invite.status === 'EXPIRED') {
    forgetInvite();
    return { kind: 'expired', invite, user };
  }
  keepInvite({ token: pending.token, email: invite.email });
  if (pending.acceptAfterLogin && user && sameEmail(user, invite)) {
    return accept(pending.token, invite, user);
  }
  return { kind: 'open', invite, user };
}

export async function receivedInviteAction({
  request,
}: ActionFunctionArgs): Promise<InviteView | Response> {
  const { intent } = await fieldsOf(request);
  const pending = pendingInvite();
  if (!pending) return redirect('/invites');
  if (intent === 'accept') {
    const [invite, session] = await Promise.all([
      findInvite(pending.token),
      currentSession(),
    ]);
    if (!session) return redirect('/login');
    if (!invite) {
      forgetInvite();
      return { kind: 'gone', user: session.user };
    }
    return accept(pending.token, invite, session.user);
  }
  const session = await currentSession();
  if (session) await logout(session.csrfToken);
  keepInvite({ ...pending, acceptAfterLogin: true });
  return redirect(intent === 'register' ? '/register' : '/login');
}

async function accept(
  token: string,
  invite: ReceivedInvite,
  user: User,
): Promise<InviteView | Response> {
  keepInvite({ token, email: invite.email });
  try {
    const workspaceId = await acceptInvite(token);
    forgetInvite();
    return await enter(workspaceId);
  } catch (error) {
    if (error instanceof Response) throw error;
    if (hasStatus(error, 410)) {
      forgetInvite();
      return { kind: 'expired', invite, user };
    }
    if (hasStatus(error, 404)) {
      forgetInvite();
      return { kind: 'gone', user };
    }
    return { kind: 'open', invite, user, refusal: refusalOf(error) };
  }
}

export function sameEmail(user: User, invite: ReceivedInvite): boolean {
  return user.email.toLowerCase() === invite.email.toLowerCase();
}

function refusalOf(error: unknown): string {
  if (hasStatus(error, 403)) {
    return 'Este convite é para outro e-mail. Entre com a conta desse e-mail para aceitar.';
  }
  if (hasStatus(error, 409)) {
    return 'Não foi possível aceitar: o workspace precisa de pelo menos um ADMIN.';
  }
  return 'Não foi possível aceitar o convite agora. Tente de novo em instantes.';
}
