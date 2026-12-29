import { workspacePath } from '../flags/paths';

export function invitesPath(workspaceId: string): string {
  return `${workspacePath(workspaceId)}/settings/invites`;
}

export function invitePath(workspaceId: string, inviteId: string): string {
  return `${invitesPath(workspaceId)}/${encodeURIComponent(inviteId)}`;
}
