import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { heading, open } from './support/app';
import { bff, CREDENTIALS, INVITE_TOKEN, workspaceNamed } from './support/bff';

const LINK = `/invites#${INVITE_TOKEN}`;

function openLink(path = LINK) {
  window.history.replaceState(null, '', path);
  return open(path);
}

const opened = (name: string) =>
  screen.findByRole('link', {
    name: new RegExp(`^${name} workspace · .+, trocar de workspace$`),
  });

async function logIn() {
  await userEvent.type(
    await screen.findByLabelText('E-mail ou nome de usuário'),
    CREDENTIALS.username,
  );
  await userEvent.type(screen.getByLabelText('Senha'), CREDENTIALS.password);
  await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
}

describe('Received invite', () => {
  afterEach(() => window.history.replaceState(null, '', '/'));

  it('should show the invite to somebody without a session', async () => {
    const expiresAt = new Date(Date.now() + 3.5 * 24 * 60 * 60 * 1000);
    bff.receiveInvite({ expiresAt: expiresAt.toISOString() });
    openLink();
    expect(await heading('Entrar no workspace acme-prod')).toBeVisible();
    expect(screen.getByText('Bruno Costa convidou você')).toBeVisible();
    expect(screen.getByText('Editor')).toBeVisible();
    expect(screen.getByText('em 3 dias')).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Entrar e aceitar' }),
    ).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Criar conta e aceitar' }),
    ).toBeVisible();
  });

  it('should accept the invite right after the login', async () => {
    bff.receiveInvite();
    const router = openLink();
    await userEvent.click(
      await screen.findByRole('button', { name: 'Entrar e aceitar' }),
    );
    expect(await heading('Entrar no Switchboard')).toBeVisible();
    await logIn();
    expect(await opened('acme-prod')).toBeVisible();
    expect(router.state.location.pathname).toBe('/workspaces/id-acme-prod');
    expect(bff.workspaces()).toMatchObject([
      { name: 'acme-prod', role: 'EDITOR' },
    ]);
    expect(sessionStorage.length).toBe(0);
  });

  it('should create the account with the invited e-mail and accept the invite', async () => {
    bff.receiveInvite({ email: 'bia@example.com' });
    openLink();
    await userEvent.click(
      await screen.findByRole('button', { name: 'Criar conta e aceitar' }),
    );
    expect(await heading('Criar conta')).toBeVisible();
    const email = screen.getByLabelText('E-mail');
    expect(email).toHaveValue('bia@example.com');
    expect(email).toHaveAttribute('readonly');
    await userEvent.type(screen.getByLabelText('Nome completo'), 'Bia Souza');
    await userEvent.type(screen.getByLabelText('Nome de usuário'), 'bia');
    await userEvent.type(screen.getByLabelText('Senha'), 'password-456');
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }));
    expect(await opened('acme-prod')).toBeVisible();
    expect(bff.received()).toBeNull();
  });

  it('should wait for the click to accept when the session already exists', async () => {
    bff.signIn(workspaceNamed('beta'));
    bff.receiveInvite();
    openLink();
    expect(await heading('Entrar no workspace acme-prod')).toBeVisible();
    expect(screen.getByText('Entrando como ana@example.com')).toBeVisible();
    expect(bff.received()).not.toBeNull();
    await userEvent.click(
      screen.getByRole('button', { name: 'Aceitar convite' }),
    );
    expect(await opened('acme-prod')).toBeVisible();
    expect(bff.workspaces().map(({ name }) => name)).toEqual([
      'beta',
      'acme-prod',
    ]);
  });

  it('should not accept the invite of another e-mail', async () => {
    bff.signIn();
    bff.receiveInvite({ email: 'bia@example.com' });
    openLink();
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Este convite é para bia@example.com. Entre com a conta desse e-mail para aceitar.',
    );
    expect(
      screen.queryByRole('button', { name: 'Aceitar convite' }),
    ).not.toBeInTheDocument();
    await userEvent.click(
      screen.getByRole('button', { name: 'Entrar com outra conta' }),
    );
    expect(await heading('Entrar no Switchboard')).toBeVisible();
    expect(bff.received()).not.toBeNull();
  });

  it('should log out and come back to the invite when it is not you', async () => {
    bff.signIn();
    bff.receiveInvite();
    openLink();
    await userEvent.click(
      await screen.findByRole('button', { name: 'Não é você?' }),
    );
    expect(await heading('Entrar no Switchboard')).toBeVisible();
    await logIn();
    expect(await opened('acme-prod')).toBeVisible();
  });

  it('should show when the invite expired', async () => {
    bff.signIn();
    bff.receiveInvite({
      status: 'EXPIRED',
      expiresAt: '2026-12-11T15:00:00Z',
    });
    openLink();
    expect(await heading('Este convite expirou')).toBeVisible();
    expect(
      screen.getByText(
        'O link de convite para acme-prod venceu em 11 de dezembro. Peça a um admin do workspace para reenviar o convite.',
      ),
    ).toBeVisible();
    expect(
      screen.getByRole('link', { name: 'Ir para meus workspaces' }),
    ).toHaveAttribute('href', '/');
    expect(screen.getByRole('button', { name: 'Sair' })).toBeVisible();
  });

  it('should show when the invite expires before the click', async () => {
    bff.signIn();
    bff.receiveInvite();
    openLink();
    await screen.findByRole('button', { name: 'Aceitar convite' });
    bff.answer('post', '/api/invites/accept', 410);
    await userEvent.click(
      screen.getByRole('button', { name: 'Aceitar convite' }),
    );
    expect(await heading('Este convite expirou')).toBeVisible();
  });

  it('should explain when the link was already used or revoked', async () => {
    openLink();
    expect(await heading('Este convite não vale mais')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute(
      'href',
      '/login',
    );
  });

  it('should explain when the link has no token', async () => {
    openLink('/invites');
    expect(await heading('Este convite não vale mais')).toBeVisible();
  });

  it('should say when the invite could not be accepted', async () => {
    bff.signIn();
    bff.receiveInvite();
    openLink();
    await screen.findByRole('button', { name: 'Aceitar convite' });
    bff.answer('post', '/api/invites/accept', 503);
    await userEvent.click(
      screen.getByRole('button', { name: 'Aceitar convite' }),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível aceitar o convite agora. Tente de novo em instantes.',
    );
  });

  it('should keep the usual login when there is no invite', async () => {
    bff.seed({ workspaces: [workspaceNamed('beta')] });
    const router = open('/login');
    await logIn();
    expect(await heading('Escolha um workspace')).toBeVisible();
    expect(router.state.location.pathname).toBe('/workspaces');
  });
});
