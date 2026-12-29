import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { empty, fakeBff, handlers } from './fake-bff';

export {
  applicationNamed,
  auditEvent,
  CREDENTIALS,
  INVITE_TOKEN,
  inviteTo,
  memberNamed,
  workspaceNamed,
} from './fake-bff';

const server = setupServer(...handlers);

export const bff = {
  server,
  workspaces: () => fakeBff.state().workspaces,
  signIn: fakeBff.signIn,
  flags: () => fakeBff.state().flags,
  members: () => fakeBff.state().members,
  invites: () => fakeBff.state().invites,
  applications: () => fakeBff.state().applications,
  seed: fakeBff.seed,
  receiveInvite: fakeBff.receiveInvite,
  deliverEmails: fakeBff.deliverEmails,
  received: () => fakeBff.state().received,
  addFlag: fakeBff.addFlag,
  expireSession: fakeBff.expireSession,
  reset: () => {
    fakeBff.reset();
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
