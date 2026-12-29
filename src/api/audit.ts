import { requestAsUser } from './http';

export type AuditSource =
  'FLAG_EVENT' | 'USER_INVITED' | 'WORKSPACE_EVENT' | 'TOKEN_REVOKED';

export interface AuditEvent {
  id: string;
  source: AuditSource;
  action: string;
  actorId: string | null;
  actorName: string | null;
  resourceId: string | null;
  payload: Record<string, unknown>;
  occurredAt: string;
}

export interface AuditEventPage {
  content: AuditEvent[];
  page: { totalElements: number; totalPages: number };
}

export interface AuditQuery {
  source?: AuditSource;
  action?: string;
  actorId?: string;
  resourceId?: string;
  from?: string;
  page: number;
  size: number;
}

export async function listAuditEvents(
  workspaceId: string,
  query: AuditQuery,
): Promise<AuditEventPage> {
  const search = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    if (value !== undefined) search.set(name, String(value));
  }
  const response = await requestAsUser(
    `/api/workspaces/${encodeURIComponent(workspaceId)}/audit-events?${search}`,
  );
  return (await response.json()) as AuditEventPage;
}
