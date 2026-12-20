import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { heading, open } from './support/app';
import { bff } from './support/bff';

const PERSON = {
  'Nome completo': 'Bia Souza',
  'E-mail': 'bia@example.com',
  'Nome de usuário': 'bia.souza',
  Senha: 'password-456',
};

async function register(changes: Partial<typeof PERSON> = {}) {
  await screen.findByLabelText('Nome completo');
  for (const [label, value] of Object.entries({ ...PERSON, ...changes })) {
    await userEvent.type(screen.getByLabelText(label), value);
  }
  await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }));
}

describe('Registration', () => {
  it('should enter with the new account when the registration works', async () => {
    open('/login');
    await userEvent.click(
      await screen.findByRole('link', { name: 'Criar conta' }),
    );
    await register();
    expect(await heading('Escolha um workspace')).toBeVisible();
  });

  it('should lead to the login when the account was created but the login failed', async () => {
    bff.answer('post', '/auth/login', 503);
    open('/register');
    await register();
    expect(await heading('Entrar no Switchboard')).toBeVisible();
  });

  it.each([
    ['The username is already in use.', 'Esse nome de usuário já está em uso.'],
    ['The email is already in use.', 'Esse e-mail já está em uso.'],
    ['Something else.', 'Esse nome de usuário ou e-mail já está em uso.'],
  ])(
    'should explain the conflict when the answer is %s',
    async (detail, message) => {
      bff.answer('post', '/auth/register', 409, { detail });
      open('/register');
      await register();
      expect(await screen.findByRole('alert')).toHaveTextContent(message);
      expect(screen.getByLabelText('E-mail')).toHaveValue('bia@example.com');
    },
  );

  it.each([
    ['Nome de usuário', 'Bia'],
    ['Nome de usuário', 'ab'],
    ['E-mail', 'bia'],
    ['Senha', 'short'],
  ])('should not send the form when %s is %s', async (label, value) => {
    const router = open('/register');
    await register({ [label]: value });
    expect(screen.getByLabelText(label)).toBeInvalid();
    expect(router.state.location.pathname).toBe('/register');
  });
});
