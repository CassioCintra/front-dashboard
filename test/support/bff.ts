import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

export const CREDENTIALS = { username: 'ana', password: 'password-123' };
const CSRF_TOKEN = 'csrf-token';

const state = { signedIn: false };

const server = setupServer(
  http.get('*/api/session', () =>
    state.signedIn
      ? HttpResponse.json({
          user: { id: 'ana', name: 'Ana Lima', email: 'ana@example.com' },
          csrfToken: CSRF_TOKEN,
        })
      : new HttpResponse(null, { status: 401 }),
  ),
  http.post('*/auth/login', async ({ request }) => {
    const { username, password } = (await request.json()) as typeof CREDENTIALS;
    state.signedIn =
      username === CREDENTIALS.username && password === CREDENTIALS.password;
    return new HttpResponse(null, { status: state.signedIn ? 200 : 401 });
  }),
  http.post('*/auth/logout', ({ request }) => {
    if (request.headers.get('X-CSRF-Token') !== CSRF_TOKEN) {
      return new HttpResponse(null, { status: 403 });
    }
    state.signedIn = false;
    return new HttpResponse(null, { status: 204 });
  }),
);

export const bff = {
  server,
  signIn: () => {
    state.signedIn = true;
  },
  reset: () => {
    state.signedIn = false;
    server.resetHandlers();
  },
  refuseLogin: (status: number, headers?: Record<string, string>) =>
    server.use(
      http.post(
        '*/auth/login',
        () => new HttpResponse(null, { status, headers }),
      ),
    ),
  breakLogin: () =>
    server.use(http.post('*/auth/login', () => HttpResponse.error())),
  breakSession: () =>
    server.use(
      http.get('*/api/session', () => new HttpResponse(null, { status: 503 })),
    ),
};
