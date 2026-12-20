import { type ActionFunctionArgs, redirect } from 'react-router';
import {
  createFlag,
  deleteFlag,
  type FlagDetails,
  switchFlag,
  updateFlag,
} from '../../api/flags';
import { hasStatus } from '../../api/http';
import { fieldsOf, type Refusal } from '../../forms/refusal';
import { flagPath, workspacePath } from './paths';

const EXPIRATION_PASSED = 'The expiration date has already passed.';

export async function switchAction({
  request,
  params,
}: ActionFunctionArgs): Promise<Refusal | null> {
  const { workspaceId, flagName } = targetOf(params);
  const { enabled } = await fieldsOf(request);
  return refusalOf(flagName, async () => {
    await switchFlag(
      workspaceId,
      flagName,
      params.environment!,
      enabled === 'true',
    );
    return null;
  });
}

export async function createFlagAction({
  request,
  params,
}: ActionFunctionArgs): Promise<Response | Refusal> {
  const { workspaceId } = targetOf(params);
  const fields = await fieldsOf(request);
  const flagName = fields.flagName.trim();
  return refusalOf(flagName, async () => {
    await createFlag(workspaceId, {
      flagName,
      serviceName: fields.serviceName.trim(),
      ...detailsOf(fields),
    });
    return redirect(flagPath(workspaceId, flagName));
  });
}

export async function editFlagAction({
  request,
  params,
}: ActionFunctionArgs): Promise<Response | Refusal> {
  const { workspaceId, flagName } = targetOf(params);
  const fields = await fieldsOf(request);
  return refusalOf(flagName, async () => {
    await updateFlag(workspaceId, flagName, detailsOf(fields));
    return redirect(flagPath(workspaceId, flagName));
  });
}

export async function deleteFlagAction({
  params,
}: ActionFunctionArgs): Promise<Response | Refusal> {
  const { workspaceId, flagName } = targetOf(params);
  return refusalOf(flagName, async () => {
    await deleteFlag(workspaceId, flagName);
    return redirect(workspacePath(workspaceId));
  });
}

function targetOf(params: ActionFunctionArgs['params']) {
  return { workspaceId: params.workspaceId!, flagName: params.flagName! };
}

function detailsOf(fields: Record<string, string>): FlagDetails {
  const tags = fields.tags.split(',').map((tag) => tag.trim());
  return {
    tags: [...new Set(tags.filter(Boolean))],
    owner: fields.owner.trim() || undefined,
    expiresAt: fields.expiresAt || undefined,
  };
}

async function refusalOf<Result>(
  flagName: string,
  act: () => Promise<Result>,
): Promise<Result | Refusal> {
  try {
    return await act();
  } catch (error) {
    if (error instanceof Response) throw error;
    return { message: reasonOf(error, flagName) };
  }
}

function reasonOf(error: unknown, flagName: string): string {
  if (hasStatus(error, 400)) {
    return error.detail === EXPIRATION_PASSED
      ? 'A data de expiração já passou.'
      : 'Confira os dados da flag.';
  }
  if (hasStatus(error, 403))
    return 'Você não tem permissão para alterar flags.';
  if (hasStatus(error, 404)) return `A flag ${flagName} não existe mais.`;
  if (hasStatus(error, 409))
    return `Já existe uma flag ${flagName} neste workspace.`;
  return `Não foi possível alterar ${flagName} agora. Tente de novo em instantes.`;
}
