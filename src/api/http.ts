export class RequestFailure extends Error {
  readonly status: number;
  readonly retryAfterSeconds: number | undefined;

  constructor(response: Response) {
    super(`The request failed with status ${response.status}`);
    this.status = response.status;
    this.retryAfterSeconds =
      Number(response.headers.get('Retry-After')) || undefined;
  }
}

export async function request(
  path: string,
  init?: RequestInit,
): Promise<Response> {
  const response = await fetch(path, init);
  if (!response.ok) throw new RequestFailure(response);
  return response;
}
