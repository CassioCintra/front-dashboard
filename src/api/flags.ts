import { change } from './change';
import { complete, requestAsUser } from './http';

export interface Flag {
  id: number;
  flagName: string;
  serviceName: string;
  environments: Record<string, boolean> | null;
  tags: string[] | null;
  owner: string | null;
  enabled: boolean;
}

export async function listFlags(workspaceId: string): Promise<Flag[]> {
  const response = await requestAsUser(flagsOf(workspaceId));
  return (await response.json()) as Flag[];
}

export async function switchFlag(
  workspaceId: string,
  flagName: string,
  environment: string,
  enabled: boolean,
): Promise<void> {
  const flag = `${flagsOf(workspaceId)}/${encodeURIComponent(flagName)}`;
  await complete(
    change(
      `${flag}/environments/${encodeURIComponent(environment)}`,
      { enabled },
      'PUT',
    ),
  );
}

export function isOn(flag: Flag, environment: string): boolean {
  if (!flag.enabled) return false;
  const environments = flag.environments ?? {};
  return Object.keys(environments).length === 0
    ? true
    : environments[environment] === true;
}

function flagsOf(workspaceId: string): string {
  return `/api/workspaces/${encodeURIComponent(workspaceId)}/flags`;
}
