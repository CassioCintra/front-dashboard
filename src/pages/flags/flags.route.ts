import type { ActionFunctionArgs } from 'react-router';
import { switchFlag } from '../../api/flags';
import { hasStatus } from '../../api/http';
import { fieldsOf, type Refusal } from '../../forms/refusal';

export async function switchAction({
  request,
  params,
}: ActionFunctionArgs): Promise<Refusal | null> {
  const { flagName, environment, enabled } = await fieldsOf(request);
  try {
    await switchFlag(
      params.workspaceId!,
      flagName,
      environment,
      enabled === 'true',
    );
    return null;
  } catch (error) {
    if (error instanceof Response) throw error;
    return { message: reasonOf(error, flagName) };
  }
}

function reasonOf(error: unknown, flagName: string): string {
  if (hasStatus(error, 403))
    return 'Você não tem permissão para alterar flags.';
  if (hasStatus(error, 404)) return `A flag ${flagName} não existe mais.`;
  return `Não foi possível alterar ${flagName} agora. Tente de novo em instantes.`;
}
