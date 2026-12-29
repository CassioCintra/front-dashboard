import type { LoaderFunctionArgs } from 'react-router';
import { listMembers, type Member } from '../../api/members';

export function permissionsLoader({
  params,
}: LoaderFunctionArgs): Promise<Member[]> {
  return listMembers(params.workspaceId!);
}
