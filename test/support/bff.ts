import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import type { Registration } from '../../src/api/session';
import type { Workspace } from '../../src/api/workspaces';

export const CREDENTIALS = { username: 'ana', password: 'password-123' };
const CSRF_TOKEN = 'csrf-token';

const state = {
  signedIn: false,
  account: CREDENTIALS,
  workspaces: [] as Workspace[],
};

const empty = (status: number, headers?: Record<string, string>) =>
  new HttpResponse(null, { status, headers });
const refused = (request: Request) =>
  !state.signedIn
    ? empty(401)
    : request.headers.get('X-CSRF-Token') !== CSRF_TOKEN
      ? empty(403)
      : undefined;

const server = setupServer(
  http.get('*/api/session', () =>
    state.signedIn
      ? HttpResponse.json({
          user: { id: 'ana', name: 'Ana Lima', email: 'ana@example.com' },
          csrfToken: CSRF_TOKEN,
        })
      : empty(401),
  ),
  http.post('*/auth/login', async ({ request }) => {
    const { username, password } = (await request.json()) as typeof CREDENTIALS;
    state.signedIn =
      username === state.account.username &&
      password === state.account.password;
    return empty(state.signedIn ? 200 : 401);
  }),
  http.post('*/auth/register', async ({ request }) => {
    const { username, password } = (await request.json()) as Registration;
    state.account = { username, password };
    return empty(201);
  }),
  http.post('*/auth/logout', ({ request }) => {
    const refusal = refused(request);
    if (refusal) return refusal;
    state.signedIn = false;
    return empty(204);
  }),
  http.get('*/api/workspaces', () =>
    state.signedIn ? HttpResponse.json(state.workspaces) : empty(401),
  ),
  http.post('*/api/workspaces', async ({ request }) => {
    const refusal = refused(request);
    if (refusal) return refusal;
    const { name, slug } = (await request.json()) as Workspace;
    if (state.workspaces.some((workspace) => workspace.slug === slug)) {
      return empty(409);
    }
    const workspace = workspaceNamed(name, { slug, role: 'ADMIN' });
    state.workspaces.push(workspace);
    return HttpResponse.json(workspace, { status: 201 });
  }),
  http.post('*/api/workspaces/:id/access', ({ request, params }) => {
    const refusal = refused(request);
    if (refusal) return refusal;
    const workspace = state.workspaces.find(({ id }) => id === params.id);
    if (!workspace) return empty(403);
    workspace.lastAccessedAt = new Date().toISOString();
    return empty(204);
  }),
);

export function workspaceNamed(
  name: string,
  changes: Partial<Workspace> = {},
): Workspace {
  return {
    id: `id-${name}`,
    name,
    slug: name,
    role: 'VIEWER',
    lastAccessedAt: null,
    ...changes,
  };
}

export const bff = {
  server,
  workspaces: () => state.workspaces,
  signIn: (...workspaces: Workspace[]) => {
    state.signedIn = true;
    state.workspaces = workspaces;
  },
  expireSession: () => {
    state.signedIn = false;
  },
  reset: () => {
    state.signedIn = false;
    state.account = CREDENTIALS;
    state.workspaces = [];
    server.resetHandlers();
  },
  answer: (
    method: 'get' | 'post',
    path: string,
    status: number,
    body?: object,
    headers?: Record<string, string>,
  ) =>
    server.use(
      http[method](`*${path}`, () =>
        body
          ? HttpResponse.json(body, { status, headers })
          : empty(status, headers),
      ),
    ),
  breakLogin: () =>
    server.use(http.post('*/auth/login', () => HttpResponse.error())),
};
