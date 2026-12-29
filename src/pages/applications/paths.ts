import { workspacePath } from '../flags/paths';

export function applicationsPath(workspaceId: string): string {
  return `${workspacePath(workspaceId)}/settings/applications`;
}

export function applicationPath(
  workspaceId: string,
  applicationId: string,
): string {
  return `${applicationsPath(workspaceId)}/${encodeURIComponent(applicationId)}`;
}
