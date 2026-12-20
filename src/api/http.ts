import { redirect } from 'react-router';

export class RequestFailure extends Error {
  readonly status: number;
  readonly detail: string | undefined;
  readonly retryAfterSeconds: number | undefined;

  constructor(response: Response, detail: string | undefined) {
    super(`The request failed with status ${response.status}`);
    this.status = response.status;
    this.detail = detail;
    this.retryAfterSeconds =
      Number(response.headers.get('Retry-After')) || undefined;
  }
}

export async function request(
  path: string,
  init?: RequestInit,
): Promise<Response> {
  const response = await fetch(path, init);
  if (!response.ok)
    throw new RequestFailure(response, await detailOf(response));
  return response;
}

export async function requestAsUser(
  path: string,
  init?: RequestInit,
): Promise<Response> {
  try {
    return await request(path, init);
  } catch (error) {
    if (hasStatus(error, 401)) throw redirect('/login');
    throw error;
  }
}

export async function complete(response: Promise<Response>): Promise<void> {
  await (await response).arrayBuffer();
}

export function json(
  body: object,
  headers: Record<string, string> = {},
  method = 'POST',
): RequestInit {
  return {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  };
}

export function hasStatus(
  error: unknown,
  ...statuses: number[]
): error is RequestFailure {
  return error instanceof RequestFailure && statuses.includes(error.status);
}

async function detailOf(response: Response): Promise<string | undefined> {
  try {
    const { detail } = (await response.json()) as { detail?: string };
    return detail;
  } catch {
    return undefined;
  }
}
