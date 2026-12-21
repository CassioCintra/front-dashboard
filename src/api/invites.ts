import { change } from './change';
import { complete, requestAsUser } from './http';
import type { Role } from './workspaces';

export type InviteStatus = 'PENDING' | 'ACCEPTED' | 'EXPIRED' | 'REVOKED';

export interface Invite {
  id: string;
  email: string;
  role: Role;
  status: InviteStatus;
  expiresAt: string;
  createdAt: string;
  invitedBy: string | null;
}

export async function listInvites(workspaceId: string): Promise<Invite[]> {
  const response = await requestAsUser(invitesOf(workspaceId));
  return (await response.json()) as Invite[];
}

export async function invite(
  workspaceId: string,
  email: string,
  role: Role,
): Promise<void> {
  await complete(change(invitesOf(workspaceId), { email, role }));
}

export async function resendInvite(
  workspaceId: string,
  inviteId: string,
): Promise<void> {
  await complete(change(`${inviteOf(workspaceId, inviteId)}/resend`, {}));
}

export async function revokeInvite(
  workspaceId: string,
  inviteId: string,
): Promise<void> {
  await complete(change(inviteOf(workspaceId, inviteId), {}, 'DELETE'));
}

function invitesOf(workspaceId: string): string {
  return `/api/workspaces/${encodeURIComponent(workspaceId)}/invites`;
}

function inviteOf(workspaceId: string, inviteId: string): string {
  return `${invitesOf(workspaceId)}/${encodeURIComponent(inviteId)}`;
}
