import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import type { Flag, NewFlag } from '../../src/api/flags';
import type { Registration } from '../../src/api/session';
import type { Workspace } from '../../src/api/workspaces';

export const CREDENTIALS = { username: 'ana', password: 'password-123' };
const CSRF_TOKEN = 'csrf-token';
const FLAG_PATH = '*/api/workspaces/:id/flags/:name';

const state = {
  signedIn: false,
  account: CREDENTIALS,
  workspaces: [] as Workspace[],
  flags: [] as Flag[],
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
  http.get('*/api/workspaces/:id/flags', () =>
    state.signedIn ? HttpResponse.json(state.flags) : empty(401),
  ),
  http.post('*/api/workspaces/:id/flags', async ({ request }) => {
    const refusal = refused(request);
    if (refusal) return refusal;
    const { flagName, ...details } = (await request.json()) as NewFlag;
    if (state.flags.some((flag) => flag.flagName === flagName)) {
      return empty(409);
    }
    const flag = flagNamed(flagName, {
      ...details,
      environments: {},
      enabled: false,
    });
    state.flags.push(flag);
    return HttpResponse.json(flag, { status: 201 });
  }),
  http.patch(FLAG_PATH, async ({ request, params }) => {
    const refusal = refused(request);
    if (refusal) return refusal;
    const flag = state.flags.find(({ flagName }) => flagName === params.name);
    if (!flag) return empty(404);
    return HttpResponse.json(
      Object.assign(flag, (await request.json()) as Partial<Flag>),
    );
  }),
  http.delete(FLAG_PATH, ({ request, params }) => {
    const refusal = refused(request);
    if (refusal) return refusal;
    const kept = state.flags.filter(({ flagName }) => flagName !== params.name);
    const found = kept.length < state.flags.length;
    state.flags = kept;
    return empty(found ? 204 : 404);
  }),
  http.put(
    '*/api/workspaces/:id/flags/:name/environments/:environment',
    async ({ request, params }) => {
      const refusal = refused(request);
      if (refusal) return refusal;
      const flag = state.flags.find(({ flagName }) => flagName === params.name);
      if (!flag) return empty(404);
      const { enabled } = (await request.json()) as { enabled: boolean };
      flag.environments = {
        ...flag.environments,
        [String(params.environment)]: enabled,
      };
      flag.enabled ||= enabled;
      return HttpResponse.json(flag);
    },
  ),
);

function flagNamed(flagName: string, changes: Partial<Flag> = {}): Flag {
  return {
    id: state.flags.length + 1,
    flagName,
    serviceName: 'checkout',
    environments: { prod: false, staging: false, dev: false },
    tags: [],
    owner: null,
    expiresAt: null,
    enabled: true,
    ...changes,
  };
}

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
  flags: () => state.flags,
  addFlag: (name: string, changes?: Partial<Flag>) => {
    state.flags.push(flagNamed(name, changes));
  },
  expireSession: () => {
    state.signedIn = false;
  },
  reset: () => {
    state.signedIn = false;
    state.account = CREDENTIALS;
    state.workspaces = [];
    state.flags = [];
    server.resetHandlers();
  },
  answer: (
    method: 'get' | 'post' | 'put' | 'patch' | 'delete',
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
