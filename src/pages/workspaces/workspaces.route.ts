import { type ActionFunctionArgs, redirect } from 'react-router';
import { hasStatus } from '../../api/http';
import { requireSession, type User } from '../../api/session';
import {
  createWorkspace,
  listWorkspaces,
  registerAccess,
  type Workspace,
} from '../../api/workspaces';
import { fieldsOf, type Refusal } from '../../forms/refusal';
import { slugOf } from './slug';

export interface WorkspaceChoice {
  user: User;
  workspaces: Workspace[];
}

const LOST_ACCESS = '/workspaces?lost-access';

export async function homeLoader(): Promise<Response> {
  await requireSession();
  const [last] = await listWorkspaces();
  if (!last) return redirect('/workspaces/new');
  return redirect(
    last.lastAccessedAt ? `/workspaces/${last.id}` : '/workspaces',
  );
}

export async function choiceLoader(): Promise<WorkspaceChoice> {
  const { user } = await requireSession();
  return { user, workspaces: await listWorkspaces() };
}

export async function userLoader(): Promise<User> {
  return (await requireSession()).user;
}

export async function enterAction({
  request,
}: ActionFunctionArgs): Promise<Response> {
  const { workspaceId } = await fieldsOf(request);
  return enter(workspaceId);
}

export async function createAction({
  request,
}: ActionFunctionArgs): Promise<Response | Refusal> {
  const name = (await fieldsOf(request)).name.trim();
  const slug = slugOf(name);
  if (!slug) return { message: 'Use pelo menos uma letra ou um número.' };
  try {
    return await enter(await createWorkspace(name, slug));
  } catch (error) {
    if (error instanceof Response) throw error;
    return {
      message: hasStatus(error, 409)
        ? 'Já existe um workspace com esse nome. Escolha outro.'
        : 'Não foi possível criar o workspace agora. Tente de novo em instantes.',
    };
  }
}

export async function workspaceLoader({
  params,
}: {
  params: { workspaceId?: string };
}): Promise<Response | Workspace> {
  await requireSession();
  const workspaces = await listWorkspaces();
  return (
    workspaces.find(({ id }) => id === params.workspaceId) ??
    redirect(LOST_ACCESS)
  );
}

async function enter(workspaceId: string): Promise<Response> {
  try {
    await registerAccess(workspaceId);
  } catch (error) {
    if (hasStatus(error, 403, 404)) return redirect(LOST_ACCESS);
    throw error;
  }
  return redirect(`/workspaces/${workspaceId}`);
}
