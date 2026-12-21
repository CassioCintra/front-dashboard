import { CREDENTIALS, expect, logIn, test } from './support/fixtures';

test('should log in, create the first workspace and log out', async ({
  page,
}) => {
  await logIn(page, { ...CREDENTIALS, password: 'wrong' });
  await expect(page.getByRole('alert')).toHaveText(
    'Usuário ou senha incorretos.',
  );

  await logIn(page);
  await expect(
    page.getByRole('heading', { name: 'Criar workspace' }),
  ).toBeVisible();
  await page.getByLabel('Nome').fill('Ação & Cia');
  await page.getByRole('button', { name: 'Criar workspace' }).click();
  await expect(
    page.getByRole('heading', { name: 'Nenhuma flag ainda' }),
  ).toBeVisible();
  await expect(page).toHaveURL('/workspaces/id-Ação%20&%20Cia');

  await page.getByRole('button', { name: 'Sair' }).click();
  await expect(
    page.getByRole('heading', { name: 'Entrar no Switchboard' }),
  ).toBeVisible();
  await page.goto('/workspaces');
  await expect(page).toHaveURL('/login');
});

test('should register and enter with the new account', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('link', { name: 'Criar conta' }).click();
  await page.getByLabel('Nome completo').fill('Bia Souza');
  await page.getByLabel('E-mail').fill('bia@example.com');
  await page.getByLabel('Nome de usuário').fill('bia.souza');
  await page.getByLabel('Senha').fill('password-456');
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await expect(
    page.getByRole('heading', { name: 'Criar workspace' }),
  ).toBeVisible();
});
