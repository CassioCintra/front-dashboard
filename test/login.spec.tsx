import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from '../src/routes';
import { bff, CREDENTIALS } from './support/bff';

function open(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return router;
}

async function enter({ username, password } = CREDENTIALS) {
  await userEvent.type(
    await screen.findByLabelText('Nome de usuário'),
    username,
  );
  await userEvent.type(screen.getByLabelText('Senha'), password);
  await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
}

const heading = (name: string) => screen.findByRole('heading', { name });

describe('Login', () => {
  it('should show that the login worked when the credentials are right', async () => {
    const router = open('/login');
    await enter();
    expect(await heading('Login realizado')).toBeVisible();
    expect(screen.getByText('Você entrou como Ana Lima.')).toBeVisible();
    expect(router.state.location.pathname).toBe('/');
  });

  it('should keep the username when the password is wrong', async () => {
    const router = open('/login');
    await enter({ ...CREDENTIALS, password: 'wrong' });
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Nome de usuário ou senha incorretos.',
    );
    expect(screen.getByLabelText('Nome de usuário')).toHaveValue('ana');
    expect(router.state.location.pathname).toBe('/login');
  });

  it('should tell how long to wait when there are too many attempts', async () => {
    bff.refuseLogin(429, { 'Retry-After': '42' });
    open('/login');
    await enter();
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Muitas tentativas. Tente de novo em 42 s.',
    );
  });

  it.each([
    ['the server fails', () => bff.refuseLogin(503)],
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
    expect(screen.getByLabelText('Nome de usuário')).toBeInvalid();
    expect(router.state.navigation.state).toBe('idle');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('Session', () => {
  it.each(['/', '/unknown'])(
    'should ask for the login when %s is opened without a session',
    async (path) => {
      const router = open(path);
      expect(await heading('Entrar no Switchboard')).toBeVisible();
      expect(router.state.location.pathname).toBe('/login');
    },
  );

  it('should skip the login when the session is open', async () => {
    bff.signIn();
    open('/login');
    expect(await heading('Login realizado')).toBeVisible();
  });

  it('should go back to the login when the person leaves', async () => {
    bff.signIn();
    open('/');
    await userEvent.click(await screen.findByRole('button', { name: 'Sair' }));
    expect(await heading('Entrar no Switchboard')).toBeVisible();
  });

  it('should offer to try again when the session cannot be read', async () => {
    bff.breakSession();
    open('/');
    expect(await heading('Algo deu errado')).toBeVisible();
  });
});
