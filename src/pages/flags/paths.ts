export function workspacePath(workspaceId: string): string {
  return `/workspaces/${encodeURIComponent(workspaceId)}`;
}

export function newFlagPath(workspaceId: string): string {
  return `${workspacePath(workspaceId)}/flags/new`;
}

export function flagPath(workspaceId: string, flagName: string): string {
  return `${workspacePath(workspaceId)}/flags/by-name/${encodeURIComponent(flagName)}`;
}
