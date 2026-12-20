import { redirect, useRouteLoaderData } from 'react-router';
import { type Flag, listFlags } from '../../api/flags';
import { hasStatus } from '../../api/http';
import { requireSession, type User } from '../../api/session';
import { listWorkspaces, type Workspace } from '../../api/workspaces';
import { LOST_ACCESS } from '../workspaces/workspaces.route';

export const WORKSPACE_ROUTE = 'workspace';

export interface OpenWorkspace {
  user: User;
  workspace: Workspace;
  flags: Flag[];
}

export async function workspaceLoader({
  params,
}: {
  params: { workspaceId?: string };
}): Promise<Response | OpenWorkspace> {
  const { user } = await requireSession();
  const workspace = (await listWorkspaces()).find(
    ({ id }) => id === params.workspaceId,
  );
  if (!workspace) return redirect(LOST_ACCESS);
  try {
    return { user, workspace, flags: await listFlags(workspace.id) };
  } catch (error) {
    if (hasStatus(error, 403)) return redirect(LOST_ACCESS);
    throw error;
  }
}

export function useOpenWorkspace(): OpenWorkspace {
  return useRouteLoaderData<OpenWorkspace>(WORKSPACE_ROUTE)!;
}
