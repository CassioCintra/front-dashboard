import { workspacePath } from '../flags/paths';

export function permissionsPath(workspaceId: string): string {
  return `${workspacePath(workspaceId)}/settings/permissions`;
}
