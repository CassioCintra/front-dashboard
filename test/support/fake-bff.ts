import { http, HttpResponse } from 'msw';
import type {
  Application,
  ApplicationCredentials,
} from '../../src/api/applications';
import type { AuditEvent } from '../../src/api/audit';
import type { Flag, NewFlag } from '../../src/api/flags';
import type { Invite, ReceivedInvite } from '../../src/api/invites';
import type { Member } from '../../src/api/members';
import type { Registration, User } from '../../src/api/session';
import type { Role, Workspace } from '../../src/api/workspaces';

export const CREDENTIALS = { username: 'ana', password: 'password-123' };
export const INVITE_TOKEN = '6f1b7c1e-52a5-4b8e-9d0b-0f5a3f0f1a03';
const ANA: User = { id: 'ana', name: 'Ana Lima', email: 'ana@example.com' };

interface Received {
  token: string;
  invite: ReceivedInvite;
  workspace: Workspace;
}
const CSRF_TOKEN = 'csrf-token';
const FLAG_PATH = '*/api/workspaces/:id/flags/:name';
const MEMBER_PATH = '*/api/workspaces/:id/members/:userId';
const INVITES_PATH = '*/api/workspaces/:id/invites';
const APPLICATIONS_PATH = '*/api/workspaces/:id/applications';
const INVITE_VALIDITY = 72 * 60 * 60 * 1000;

const state = {
  signedIn: false,
  account: CREDENTIALS,
  user: ANA,
  received: null as Received | null,
  workspaces: [] as Workspace[],
  flags: [] as Flag[],
  members: [] as Member[],
  invites: [] as Invite[],
  applications: [] as Application[],
  auditEvents: [] as AuditEvent[],
};

export const empty = (status: number, headers?: Record<string, string>) =>
  new HttpResponse(null, { status, headers });
const refused = (request: Request) =>
  !state.signedIn
    ? empty(401)
    : request.headers.get('X-CSRF-Token') !== CSRF_TOKEN
      ? empty(403)
      : undefined;
const roleIn = (workspaceId: unknown) =>
  state.workspaces.find(({ id }) => id === workspaceId)?.role;
const adminRefusal = (request: Request, workspaceId: unknown) =>
  refused(request) ??
  (roleIn(workspaceId) === 'ADMIN' ? undefined : empty(403));
const lastAdmin = (userId: unknown) =>
  state.members.filter(({ role }) => role === 'ADMIN').length === 1 &&
  state.members.find((member) => member.userId === userId)?.role === 'ADMIN';
const inviteValidUntil = () =>
  new Date(Date.now() + INVITE_VALIDITY).toISOString();

export const handlers = [
  http.get('*/api/session', () =>
    state.signedIn
      ? HttpResponse.json({
          user: state.user,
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
    const { username, password, fullName, email } =
      (await request.json()) as Registration;
    state.account = { username, password };
    state.user = { id: username, name: fullName, email };
    return empty(201);
  }),
  http.post('*/auth/logout', ({ request }) => {
    const refusal = refused(request);
    if (refusal) return refusal;
    state.signedIn = false;
    return empty(204);
  }),
  http.post('*/api/invites/info', async ({ request }) => {
    const { token } = (await request.json()) as { token: string };
    const received = state.received;
    return received?.token === token
      ? HttpResponse.json(received.invite)
      : empty(404);
  }),
  http.post('*/api/invites/accept', async ({ request }) => {
    const refusal = refused(request);
    if (refusal) return refusal;
    const { token } = (await request.json()) as { token: string };
    const received = state.received;
    if (received?.token !== token) return empty(404);
    if (received.invite.status === 'EXPIRED') return empty(410);
    if (received.invite.email !== state.user.email) return empty(403);
    state.workspaces.push({
      ...received.workspace,
      role: received.invite.role,
    });
    state.received = null;
    return HttpResponse.json({ workspaceId: received.workspace.id });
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
  http.get('*/api/workspaces/:id/members', () =>
    state.signedIn ? HttpResponse.json(state.members) : empty(401),
  ),
  http.patch(`${MEMBER_PATH}/role`, async ({ request, params }) => {
    const refusal = adminRefusal(request, params.id);
    if (refusal) return refusal;
    const member = state.members.find(({ userId }) => userId === params.userId);
    if (!member) return empty(404);
    const { role } = (await request.json()) as { role: Role };
    if (role !== 'ADMIN' && lastAdmin(member.userId)) return empty(409);
    member.role = role;
    return empty(204);
  }),
  http.delete(MEMBER_PATH, ({ request, params }) => {
    const refusal = adminRefusal(request, params.id);
    if (refusal) return refusal;
    if (!state.members.some(({ userId }) => userId === params.userId)) {
      return empty(404);
    }
    if (lastAdmin(params.userId)) return empty(409);
    state.members = state.members.filter(
      ({ userId }) => userId !== params.userId,
    );
    return empty(204);
  }),
  http.get(INVITES_PATH, ({ params }) =>
    !state.signedIn
      ? empty(401)
      : roleIn(params.id) === 'ADMIN'
        ? HttpResponse.json(state.invites)
        : empty(403),
  ),
  http.post(INVITES_PATH, async ({ request, params }) => {
    const refusal = adminRefusal(request, params.id);
    if (refusal) return refusal;
    const { email, role } = (await request.json()) as Invite;
    if (state.invites.some((invite) => invite.email === email)) {
      return empty(409);
    }
    const invite = inviteTo(email, {
      role,
      invitedBy: 'Ana Lima',
      emailStatus: 'SENDING',
    });
    state.invites.push(invite);
    return HttpResponse.json(invite, { status: 201 });
  }),
  http.post(`${INVITES_PATH}/:inviteId/resend`, ({ request, params }) => {
    const refusal = adminRefusal(request, params.id);
    if (refusal) return refusal;
    const invite = state.invites.find(({ id }) => id === params.inviteId);
    if (!invite) return empty(404);
    invite.expiresAt = inviteValidUntil();
    invite.status = 'PENDING';
    invite.emailStatus = 'SENDING';
    invite.emailFailure = null;
    return HttpResponse.json(invite);
  }),
  http.delete(`${INVITES_PATH}/:inviteId`, ({ request, params }) => {
    const refusal = adminRefusal(request, params.id);
    if (refusal) return refusal;
    const kept = state.invites.filter(({ id }) => id !== params.inviteId);
    const found = kept.length < state.invites.length;
    state.invites = kept;
    return empty(found ? 204 : 404);
  }),
  http.get('*/api/workspaces/:id/audit-events', ({ request, params }) => {
    if (!state.signedIn) return empty(401);
    return HttpResponse.json(
      auditPageOf(new URL(request.url).searchParams, roleIn(params.id)),
    );
  }),
  http.get(APPLICATIONS_PATH, ({ params }) =>
    !state.signedIn
      ? empty(401)
      : roleIn(params.id) === 'ADMIN'
        ? HttpResponse.json(state.applications)
        : empty(403),
  ),
  http.post(APPLICATIONS_PATH, async ({ request, params }) => {
    const refusal = adminRefusal(request, params.id);
    if (refusal) return refusal;
    const { name } = (await request.json()) as { name: string };
    if (state.applications.some((application) => application.name === name)) {
      return empty(409);
    }
    const application = applicationNamed(name, { createdBy: state.user.id });
    state.applications.push(application);
    return HttpResponse.json(credentialsOf(application, 'secret-1'), {
      status: 201,
    });
  }),
  http.post(
    `${APPLICATIONS_PATH}/:applicationId/secret`,
    ({ request, params }) => {
      const refusal = adminRefusal(request, params.id);
      if (refusal) return refusal;
      const application = state.applications.find(
        ({ id }) => id === params.applicationId,
      );
      return application
        ? HttpResponse.json(credentialsOf(application, 'secret-2'))
        : empty(404);
    },
  ),
  http.delete(`${APPLICATIONS_PATH}/:applicationId`, ({ request, params }) => {
    const refusal = adminRefusal(request, params.id);
    if (refusal) return refusal;
    const kept = state.applications.filter(
      ({ id }) => id !== params.applicationId,
    );
    const found = kept.length < state.applications.length;
    state.applications = kept;
    return empty(found ? 204 : 404);
  }),
];

function credentialsOf(
  { id, name, clientId }: Application,
  clientSecret: string,
): ApplicationCredentials {
  return { id, name, clientId, clientSecret };
}

function auditPageOf(search: URLSearchParams, role?: Role) {
  const wanted = (name: string, value: string | null) =>
    !search.has(name) || search.get(name) === value;
  const found = state.auditEvents
    .filter(
      (event) =>
        (role === 'ADMIN' || event.source !== 'USER_INVITED') &&
        wanted('source', event.source) &&
        wanted('action', event.action) &&
        wanted('actorId', event.actorId) &&
        wanted('resourceId', event.resourceId) &&
        event.occurredAt >= (search.get('from') ?? ''),
    )
    .sort((one, other) => other.occurredAt.localeCompare(one.occurredAt));
  const size = Number(search.get('size'));
  const start = Number(search.get('page')) * size;
  return {
    content: found.slice(start, start + size),
    page: {
      totalElements: found.length,
      totalPages: Math.ceil(found.length / size),
    },
  };
}

export function auditEvent(changes: Partial<AuditEvent> = {}): AuditEvent {
  return {
    id: crypto.randomUUID(),
    source: 'FLAG_EVENT',
    action: 'ENABLED',
    actorId: 'ana',
    actorName: 'Ana Lima',
    resourceId: 'checkout_v2',
    payload: { serviceName: 'checkout', environment: 'prod' },
    occurredAt: new Date().toISOString(),
    ...changes,
  };
}

export function applicationNamed(
  name: string,
  changes: Partial<Application> = {},
): Application {
  return {
    id: `id-${name}`,
    name,
    clientId: `app-${name}`,
    createdBy: 'ana',
    createdAt: '2026-12-12T12:00:00Z',
    ...changes,
  };
}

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

export function memberNamed(
  name: string,
  changes: Partial<Member> = {},
): Member {
  const userId = name.toLowerCase().split(' ')[0];
  return {
    userId,
    email: `${userId}@example.com`,
    name,
    role: 'EDITOR',
    joinedAt: '2026-12-01T12:00:00Z',
    lastAccessedAt: null,
    ...changes,
  };
}

export function inviteTo(email: string, changes: Partial<Invite> = {}): Invite {
  return {
    id: `invite-${email}`,
    email,
    role: 'EDITOR',
    status: 'PENDING',
    expiresAt: inviteValidUntil(),
    createdAt: new Date().toISOString(),
    invitedBy: null,
    emailStatus: 'SENT',
    emailFailure: null,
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

export const fakeBff = {
  state: () => state,
  seed: (changes: Partial<typeof state>) => {
    Object.assign(state, changes);
  },
  signIn: (...workspaces: Workspace[]) => {
    state.signedIn = true;
    state.workspaces = workspaces;
  },
  addFlag: (name: string, changes?: Partial<Flag>) => {
    state.flags.push(flagNamed(name, changes));
  },
  receiveInvite: (changes: Partial<ReceivedInvite> = {}) => {
    state.received = {
      token: INVITE_TOKEN,
      workspace: workspaceNamed('acme-prod'),
      invite: {
        email: 'ana@example.com',
        workspaceName: 'acme-prod',
        role: 'EDITOR',
        expiresAt: inviteValidUntil(),
        status: 'PENDING',
        invitedBy: 'Bruno Costa',
        ...changes,
      },
    };
  },
  deliverEmails: (changes: Pick<Invite, 'emailStatus' | 'emailFailure'>) => {
    for (const invite of state.invites) {
      if (invite.emailStatus === 'SENDING') Object.assign(invite, changes);
    }
  },
  expireSession: () => {
    state.signedIn = false;
  },
  reset: () => {
    state.signedIn = false;
    state.account = CREDENTIALS;
    state.user = ANA;
    state.received = null;
    state.workspaces = [];
    state.flags = [];
    state.members = [];
    state.invites = [];
    state.applications = [];
    state.auditEvents = [];
  },
};
