import { change } from './change';
import { complete, requestAsUser } from './http';

export interface Application {
  id: string;
  name: string;
  clientId: string;
  createdBy: string;
  createdAt: string;
}

export interface ApplicationCredentials {
  id: string;
  name: string;
  clientId: string;
  clientSecret: string;
}

export async function listApplications(
  workspaceId: string,
): Promise<Application[]> {
  const response = await requestAsUser(applicationsOf(workspaceId));
  return (await response.json()) as Application[];
}

export async function createApplication(
  workspaceId: string,
  name: string,
): Promise<ApplicationCredentials> {
  const response = await change(applicationsOf(workspaceId), { name });
  return (await response.json()) as ApplicationCredentials;
}

export async function renewSecret(
  workspaceId: string,
  applicationId: string,
): Promise<ApplicationCredentials> {
  const response = await change(
    `${applicationOf(workspaceId, applicationId)}/secret`,
    {},
  );
  return (await response.json()) as ApplicationCredentials;
}

export async function revokeApplication(
  workspaceId: string,
  applicationId: string,
): Promise<void> {
  await complete(
    change(applicationOf(workspaceId, applicationId), {}, 'DELETE'),
  );
}

function applicationsOf(workspaceId: string): string {
  return `/api/workspaces/${encodeURIComponent(workspaceId)}/applications`;
}

function applicationOf(workspaceId: string, applicationId: string): string {
  return `${applicationsOf(workspaceId)}/${encodeURIComponent(applicationId)}`;
}
