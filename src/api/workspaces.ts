import { json, requestAsUser } from './http';
import { requireSession } from './session';

export type Role = 'ADMIN' | 'EDITOR' | 'VIEWER';

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  role: Role;
  lastAccessedAt: string | null;
}

export async function listWorkspaces(): Promise<Workspace[]> {
  const response = await requestAsUser('/api/workspaces');
  return (await response.json()) as Workspace[];
}

export async function createWorkspace(
  name: string,
  slug: string,
): Promise<string> {
  const response = await change('/api/workspaces', { name, slug });
  const { id } = (await response.json()) as { id: string };
  return id;
}

export async function registerAccess(workspaceId: string): Promise<void> {
  await change(`/api/workspaces/${encodeURIComponent(workspaceId)}/access`, {});
}

async function change(path: string, body: object): Promise<Response> {
  const { csrfToken } = await requireSession();
  return requestAsUser(path, json(body, { 'X-CSRF-Token': csrfToken }));
}
