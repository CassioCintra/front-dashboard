import { change } from './change';
import { complete, requestAsUser } from './http';
import type { Role } from './workspaces';

export interface Member {
  userId: string;
  email: string;
  name: string;
  role: Role;
  joinedAt: string;
  lastAccessedAt: string | null;
}

export async function listMembers(workspaceId: string): Promise<Member[]> {
  const response = await requestAsUser(membersOf(workspaceId));
  return (await response.json()) as Member[];
}

export async function changeRole(
  workspaceId: string,
  userId: string,
  role: Role,
): Promise<void> {
  await complete(
    change(`${memberOf(workspaceId, userId)}/role`, { role }, 'PATCH'),
  );
}

export async function removeMember(
  workspaceId: string,
  userId: string,
): Promise<void> {
  await complete(change(memberOf(workspaceId, userId), {}, 'DELETE'));
}

function membersOf(workspaceId: string): string {
  return `/api/workspaces/${encodeURIComponent(workspaceId)}/members`;
}

function memberOf(workspaceId: string, userId: string): string {
  return `${membersOf(workspaceId)}/${encodeURIComponent(userId)}`;
}
