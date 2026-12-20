import { json, requestAsUser } from './http';
import { requireSession } from './session';

export async function change(
  path: string,
  body: object,
  method?: string,
): Promise<Response> {
  const { csrfToken } = await requireSession();
  return requestAsUser(path, json(body, { 'X-CSRF-Token': csrfToken }, method));
}
