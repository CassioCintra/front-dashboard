import { inviteTo, memberNamed } from '../test/support/fake-bff';
import { expect, logIn, test } from './support/fixtures';

test('should invite, change roles and remove members', async ({
  page,
  bff,
}) => {
  await bff.seed({
    workspaces: [
      {
        id: 'id-acme',
        name: 'acme',
        slug: 'acme',
        role: 'ADMIN',
        lastAccessedAt: '2026-12-20T12:00:00Z',
      },
    ],
    members: [
      memberNamed('Ana Lima', { role: 'ADMIN' }),
      memberNamed('Caio Reis'),
    ],
    invites: [inviteTo('velho@example.com', { invitedBy: 'Ana Lima' })],
  });
  await logIn(page);
  await page.getByRole('link', { name: 'Configurações' }).click();
  await expect(
    page.getByRole('heading', { name: 'Membros', exact: true }),
  ).toBeVisible();

  await page.getByRole('link', { name: 'Convidar' }).click();
  const drawer = page.getByRole('dialog', {
    name: 'Convidar para o workspace',
  });
  await drawer.getByLabel('E-mail').fill('dani@example.com');
  await drawer.getByLabel('Papel').selectOption('VIEWER');
  await drawer.getByRole('button', { name: 'Enviar convite' }).click();
  await expect(drawer).toBeHidden();
  const invites = page.getByRole('region', { name: 'Convites' });
  await expect(invites.getByText('dani@example.com')).toBeVisible();
  await expect(invites.getByText('Enviando o e-mail…')).toBeVisible();
  const { invites: sending } = await bff.state();
  await bff.seed({
    invites: sending.map((invite) => ({ ...invite, emailStatus: 'SENT' })),
  });
  await expect(invites.getByText('Enviando o e-mail…')).toBeHidden({
    timeout: 10_000,
  });

  await invites
    .getByRole('button', { name: 'Revogar o convite de velho@example.com' })
    .click();
  await expect(invites.getByText('velho@example.com')).toBeHidden();

  await page.getByRole('link', { name: 'Permissões' }).click();
  await expect(
    page.getByRole('listitem').filter({ hasText: 'EDITOR' }),
  ).toContainText('1 membro');

  await page.getByRole('link', { name: 'Membros' }).click();
  await page.getByLabel('Papel de Caio Reis').selectOption('ADMIN');
  await page.reload();
  await expect(page.getByLabel('Papel de Caio Reis')).toHaveValue('ADMIN');

  await page.getByRole('link', { name: 'Remover Caio Reis' }).click();
  await expect(
    page.getByRole('dialog', { name: 'Remover Caio Reis?' }),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.getByRole('link', { name: 'Remover Caio Reis' }).click();
  await page.getByRole('link', { name: 'Cancelar' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.getByRole('link', { name: 'Remover Caio Reis' }).click();
  await page.getByRole('button', { name: 'Remover membro' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByText('Caio Reis', { exact: true })).toBeHidden();

  const state = await bff.state();
  expect(state.members.map(({ name }) => name)).toEqual(['Ana Lima']);
  expect(state.invites.map(({ email }) => email)).toEqual(['dani@example.com']);
});
