import type { LoaderFunctionArgs } from 'react-router';
import { type AuditEvent, listAuditEvents } from '../../api/audit';
import { listMembers, type Member } from '../../api/members';
import { filterOf, queryOf } from './filter';

export const PAGE_SIZE = 50;
export const MAX_PAGES = 10;

export interface Audit {
  events: AuditEvent[];
  total: number;
  pages: number;
  hasMore: boolean;
  members: Member[];
}

export async function auditLoader({
  request,
  params,
}: LoaderFunctionArgs): Promise<Audit> {
  const workspaceId = params.workspaceId!;
  const { searchParams } = new URL(request.url);
  const query = queryOf(filterOf(searchParams));
  const pages = pagesOf(searchParams);
  const [members, { content, page }] = await Promise.all([
    listMembers(workspaceId),
    listAuditEvents(workspaceId, {
      ...query,
      page: 0,
      size: pages * PAGE_SIZE,
    }),
  ]);
  return {
    events: content,
    total: page.totalElements,
    pages,
    hasMore: page.totalPages > 1,
    members,
  };
}

function pagesOf(search: URLSearchParams): number {
  const pages = Math.trunc(Number(search.get('pages'))) || 1;
  return Math.min(Math.max(pages, 1), MAX_PAGES);
}
