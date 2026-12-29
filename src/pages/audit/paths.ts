import { workspacePath } from '../flags/paths';

export function auditPath(workspaceId: string): string {
  return `${workspacePath(workspaceId)}/audit`;
}
