import { INVITE_TOKEN } from '../test/support/fake-bff';
import { CREDENTIALS, expect, test } from './support/fixtures';

test('should accept an invite from the e-mail link right after the login', async ({
  page,
  bff,
}) => {
  await bff.receiveInvite();
  const addresses: string[] = [];
  page.on('request', (request) => addresses.push(request.url()));

  await page.goto(`/invites#${INVITE_TOKEN}`);
  await expect(
    page.getByRole('heading', { name: 'Entrar no workspace acme-prod' }),
  ).toBeVisible();
  await expect(page.getByText('Bruno Costa convidou você')).toBeVisible();

  await page.getByRole('button', { name: 'Entrar e aceitar' }).click();
  await page.getByLabel('E-mail ou nome de usuário').fill(CREDENTIALS.username);
  await page.getByLabel('Senha').fill(CREDENTIALS.password);
  await page.getByRole('button', { name: 'Entrar' }).click();

  await expect(page).toHaveURL('/workspaces/id-acme-prod');
  await expect(
    page.getByRole('link', {
      name: /^acme-prod workspace · .+, trocar de workspace$/,
    }),
  ).toBeVisible();
  expect((await bff.state()).workspaces).toMatchObject([
    { name: 'acme-prod', role: 'EDITOR' },
  ]);
  expect(addresses.filter((address) => address.includes(INVITE_TOKEN))).toEqual(
    [],
  );
  expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
});

test('should show an expired invite', async ({ page, bff }) => {
  await bff.receiveInvite({
    status: 'EXPIRED',
    expiresAt: '2026-12-11T15:00:00Z',
  });
  await page.goto(`/invites#${INVITE_TOKEN}`);
  await expect(
    page.getByRole('heading', { name: 'Este convite expirou' }),
  ).toBeVisible();
  await expect(page.getByText('venceu em 11 de dezembro')).toBeVisible();
});
