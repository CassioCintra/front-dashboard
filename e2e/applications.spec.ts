import { applicationNamed, memberNamed } from '../test/support/fake-bff';
import { expect, logIn, test } from './support/fixtures';

test('should create, renew and revoke an application', async ({
  page,
  bff,
}) => {
  // Sem navigator.clipboard, como em prod, que roda em HTTP.
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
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
    members: [memberNamed('Ana Lima', { role: 'ADMIN' })],
    applications: [applicationNamed('web')],
  });
  await logIn(page);
  await page.getByRole('link', { name: 'Configurações' }).click();
  await page.getByRole('link', { name: 'Aplicações' }).click();
  await page.getByRole('link', { name: 'Nova aplicação' }).click();
  await expect(page.getByLabel('Nome')).toBeFocused();
  await page.getByLabel('Nome').fill('checkout');
  await page.keyboard.press('Enter');

  const credentials = page.getByRole('dialog', {
    name: 'Credencial de checkout',
  });
  await expect(credentials.getByText('secret-1')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(credentials.getByRole('alert')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(credentials).toBeVisible();
  await credentials.getByRole('button', { name: 'Voltar' }).click();
  await credentials.getByRole('button', { name: 'Copiar secret' }).click();
  await expect(
    credentials.getByRole('button', { name: 'Copiado' }),
  ).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(credentials).toBeHidden();

  await page.getByRole('link', { name: 'Renovar secret de checkout' }).click();
  await page.getByRole('button', { name: 'Renovar secret' }).click();
  await expect(credentials.getByText('secret-2')).toBeVisible();
  await page.reload();
  await expect(page.getByText('secret-2')).toBeHidden();
  await page.getByRole('link', { name: 'Cancelar' }).click();

  await page.getByRole('link', { name: 'Revogar web' }).click();
  await page.getByRole('button', { name: 'Revogar aplicação' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  const { applications } = await bff.state();
  expect(applications.map(({ name }) => name)).toEqual(['checkout']);
});
