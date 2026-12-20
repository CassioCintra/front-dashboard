import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { heading, open } from './support/app';
import { bff, CREDENTIALS } from './support/bff';

const USERNAME = 'E-mail ou nome de usuário';

async function enter({ username, password } = CREDENTIALS) {
  await userEvent.type(await screen.findByLabelText(USERNAME), username);
  await userEvent.type(screen.getByLabelText('Senha'), password);
  await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
}

describe('Login', () => {
  it('should lead to the workspaces when the credentials are right', async () => {
    const router = open('/login');
    await enter();
    expect(await heading('Escolha um workspace')).toBeVisible();
    expect(router.state.location.pathname).toBe('/workspaces');
  });

  it('should keep the username when the password is wrong', async () => {
    const router = open('/login');
    await enter({ ...CREDENTIALS, password: 'wrong' });
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Usuário ou senha incorretos.',
    );
    expect(screen.getByLabelText(USERNAME)).toHaveValue('ana');
    expect(router.state.location.pathname).toBe('/login');
  });

  it('should tell how long to wait when there are too many attempts', async () => {
    bff.answer('post', '/auth/login', 429, undefined, { 'Retry-After': '42' });
    open('/login');
    await enter();
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Muitas tentativas. Tente de novo em 42 s.',
    );
  });

  it.each([
    ['the server fails', () => bff.answer('post', '/auth/login', 503)],
    ['the server is unreachable', () => bff.breakLogin()],
  ])('should not blame the credentials when %s', async (_, fail) => {
    fail();
    open('/login');
    await enter();
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível entrar agora.',
    );
  });

  it('should not send the form when the fields are empty', async () => {
    const router = open('/login');
    await userEvent.click(await screen.findByRole('button'));
    expect(screen.getByLabelText(USERNAME)).toBeInvalid();
    expect(router.state.navigation.state).toBe('idle');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('Session', () => {
  it.each(['/', '/workspaces', '/workspaces/new', '/workspaces/1', '/unknown'])(
    'should ask for the login when %s is opened without a session',
    async (path) => {
      const router = open(path);
      expect(await heading('Entrar no Switchboard')).toBeVisible();
      expect(router.state.location.pathname).toBe('/login');
    },
  );

  it.each(['/login', '/register'])(
    'should skip %s when the session is open',
    async (path) => {
      bff.signIn();
      open(path);
      expect(await heading('Escolha um workspace')).toBeVisible();
    },
  );

  it('should go back to the login when the person leaves', async () => {
    bff.signIn();
    open('/');
    await userEvent.click(await screen.findByRole('button', { name: 'Sair' }));
    expect(await heading('Entrar no Switchboard')).toBeVisible();
  });

  it('should offer to try again when the session cannot be read', async () => {
    bff.answer('get', '/api/session', 503);
    open('/');
    expect(await heading('Algo deu errado')).toBeVisible();
  });
});
