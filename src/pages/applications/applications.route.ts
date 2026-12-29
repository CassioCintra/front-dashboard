import {
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
  redirect,
  useRouteLoaderData,
} from 'react-router';
import {
  type Application,
  type ApplicationCredentials,
  createApplication,
  listApplications,
  renewSecret,
  revokeApplication,
} from '../../api/applications';
import { hasStatus } from '../../api/http';
import { listMembers } from '../../api/members';
import { fieldsOf, type Refusal, refusalOf } from '../../forms/refusal';
import { applicationsPath } from './paths';

export const APPLICATIONS_ROUTE = 'applications';

const NOT_ADMIN = 'Só quem é ADMIN pode mudar as aplicações.';
const GONE = 'Essa aplicação não existe mais.';

export interface ListedApplication extends Application {
  creator: string | undefined;
}

export type CredentialsResult = ApplicationCredentials | Refusal;

export async function applicationsLoader({
  params,
}: LoaderFunctionArgs): Promise<ListedApplication[] | null> {
  const workspaceId = params.workspaceId!;
  try {
    const [applications, members] = await Promise.all([
      listApplications(workspaceId),
      listMembers(workspaceId),
    ]);
    const names = new Map(members.map(({ userId, name }) => [userId, name]));
    return applications
      .map((application) => ({
        ...application,
        creator: names.get(application.createdBy),
      }))
      .sort((first, second) => first.name.localeCompare(second.name, 'pt-BR'));
  } catch (error) {
    if (hasStatus(error, 403)) return null;
    throw error;
  }
}

export function useApplications(): ListedApplication[] | null {
  return useRouteLoaderData<ListedApplication[] | null>(APPLICATIONS_ROUTE)!;
}

export async function createApplicationAction({
  request,
  params,
}: ActionFunctionArgs): Promise<CredentialsResult> {
  const { name } = await fieldsOf(request);
  return refusalOf(() => createApplication(params.workspaceId!, name.trim()), {
    400: 'Confira o nome.',
    403: NOT_ADMIN,
    409: 'Já existe uma aplicação ativa com esse nome.',
  });
}

export async function renewSecretAction({
  params,
}: ActionFunctionArgs): Promise<CredentialsResult> {
  return refusalOf(
    () => renewSecret(params.workspaceId!, params.applicationId!),
    { 403: NOT_ADMIN, 404: GONE },
  );
}

export async function revokeApplicationAction({
  params,
}: ActionFunctionArgs): Promise<Response | Refusal> {
  const workspaceId = params.workspaceId!;
  return refusalOf(
    async () => {
      await revokeApplication(workspaceId, params.applicationId!);
      return redirect(applicationsPath(workspaceId));
    },
    { 403: NOT_ADMIN, 404: GONE },
  );
}
