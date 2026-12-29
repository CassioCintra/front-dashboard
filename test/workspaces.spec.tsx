import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describeLastAccess } from '../src/pages/workspaces/last-access';
import { slugOf } from '../src/pages/workspaces/slug';
import { heading, open } from './support/app';
import { bff, workspaceNamed } from './support/bff';

const opened = (name: string) =>
  screen.findByRole('link', {
    name: new RegExp(`^${name} workspace · .+, trocar de workspace$`),
  });

describe('Workspaces', () => {
  it('should open the last used workspace when there is one', async () => {
    bff.signIn(
      workspaceNamed('acme', { lastAccessedAt: '2026-12-18T10:00:00Z' }),
      workspaceNamed('beta'),
    );
    const router = open('/');
    expect(await opened('acme')).toBeVisible();
    expect(router.state.location.pathname).toBe('/workspaces/id-acme');
  });

  it('should enter the chosen workspace and remember it', async () => {
    bff.signIn(
      workspaceNamed('acme', { role: 'ADMIN' }),
      workspaceNamed('beta'),
    );
    open('/');
    expect(await heading('Escolha um workspace')).toBeVisible();
    expect(screen.getByText('Entrando como ana@example.com')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: /beta.*VIEWER/ }));
    expect(await opened('beta')).toBeVisible();
    expect(bff.workspaces()[1].lastAccessedAt).not.toBeNull();
  });

  it.each([
    ['opening', async () => open('/workspaces/id-lost')],
    [
      'entering',
      async () => {
        open('/workspaces');
        bff.answer('post', '/api/workspaces/:id/access', 403);
        await userEvent.click(
          await screen.findByRole('button', { name: /acme/ }),
        );
      },
    ],
  ])('should offer the others when %s one without access', async (_, act) => {
    bff.signIn(workspaceNamed('acme'));
    await act();
    expect(
      await screen.findByText(/Você não tem acesso a esse workspace/),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: /acme/ })).toBeVisible();
  });

  it('should ask for the login when the session ends before entering', async () => {
    bff.signIn(workspaceNamed('acme'));
    open('/workspaces');
    const acme = await screen.findByRole('button', { name: /acme/ });
    bff.expireSession();
    await userEvent.click(acme);
    expect(await heading('Entrar no Switchboard')).toBeVisible();
  });

  it('should create the first workspace and enter it', async () => {
    bff.signIn();
    open('/');
    await userEvent.type(await screen.findByLabelText('Nome'), 'Ação & Cia');
    await userEvent.click(
      screen.getByRole('button', { name: 'Criar workspace' }),
    );
    expect(await opened('Ação & Cia')).toBeVisible();
    expect(bff.workspaces()[0].slug).toBe('acao-cia');
  });

  it.each([
    ['acme', 'Já existe um workspace com esse nome.'],
    ['!!!', 'Use pelo menos uma letra ou um número.'],
  ])('should refuse a new workspace named %s', async (name, message) => {
    bff.signIn(workspaceNamed('acme'));
    open('/workspaces/new');
    await userEvent.type(await screen.findByLabelText('Nome'), name);
    await userEvent.click(
      screen.getByRole('button', { name: 'Criar workspace' }),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
  });
});

describe('Last access', () => {
  const now = Date.parse('2026-12-20T12:00:00Z');

  it.each([
    [null, 'nunca acessado'],
    ['2026-12-20T11:59:30Z', 'último acesso agora há pouco'],
    ['2026-12-20T09:00:00Z', 'último acesso há 3 horas'],
    ['2026-12-18T12:00:00Z', 'último acesso há 2 dias'],
    ['2026-11-29T12:00:00Z', 'último acesso há 3 semanas'],
  ])('should describe %s', (accessedAt, description) => {
    expect(describeLastAccess(accessedAt, now)).toBe(description);
  });
});

describe('Slug', () => {
  it.each([
    ['Acme Prod', 'acme-prod'],
    ['  Café!  ', 'cafe'],
    ['!!!', ''],
  ])('should turn %j into %j', (name, slug) => {
    expect(slugOf(name)).toBe(slug);
  });
});
