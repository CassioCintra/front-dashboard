import { change } from './change';
import { complete, requestAsUser } from './http';

export interface Flag {
  id: number;
  flagName: string;
  serviceName: string;
  environments: Record<string, boolean> | null;
  tags: string[] | null;
  owner: string | null;
  expiresAt: string | null;
  enabled: boolean;
}

export interface FlagDetails {
  tags: string[];
  owner?: string;
  expiresAt?: string;
}

export interface NewFlag extends FlagDetails {
  flagName: string;
  serviceName: string;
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
  await complete(
    change(
      `${flagOf(workspaceId, flagName)}/environments/${encodeURIComponent(environment)}`,
      { enabled },
      'PUT',
    ),
  );
}

export async function createFlag(
  workspaceId: string,
  flag: NewFlag,
): Promise<void> {
  await complete(change(flagsOf(workspaceId), flag));
}

export async function updateFlag(
  workspaceId: string,
  flagName: string,
  details: FlagDetails,
): Promise<void> {
  await complete(change(flagOf(workspaceId, flagName), details, 'PATCH'));
}

export async function deleteFlag(
  workspaceId: string,
  flagName: string,
): Promise<void> {
  await complete(change(flagOf(workspaceId, flagName), {}, 'DELETE'));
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

function flagOf(workspaceId: string, flagName: string): string {
  return `${flagsOf(workspaceId)}/${encodeURIComponent(flagName)}`;
}
