import { workspacePath } from '../flags/paths';

export function membersPath(workspaceId: string): string {
  return `${workspacePath(workspaceId)}/settings/members`;
}

export function memberPath(workspaceId: string, userId: string): string {
  return `${membersPath(workspaceId)}/${encodeURIComponent(userId)}`;
}

export function invitePath(workspaceId: string, inviteId: string): string {
  return `${workspacePath(workspaceId)}/settings/invites/${encodeURIComponent(inviteId)}`;
}
