import type { Flag } from '../src/api/flags';
import { expect, logIn, test } from './support/fixtures';

const ACME = {
  id: 'id-acme',
  name: 'acme',
  slug: 'acme',
  role: 'EDITOR' as const,
  lastAccessedAt: '2026-12-20T12:00:00Z',
};

const PIX: Flag = {
  id: 1,
  flagName: 'pix',
  serviceName: 'checkout',
  environments: { prod: true, staging: false, dev: false },
  tags: [],
  owner: null,
  expiresAt: null,
  enabled: true,
};

test.beforeEach(async ({ bff }) => {
  await bff.seed({ workspaces: [ACME] });
});

test('should create a flag and keep its environments after a reload', async ({
  page,
  bff,
}) => {
  await logIn(page);
  await expect(page).toHaveURL('/workspaces/id-acme');
  await page.getByRole('link', { name: 'Nova flag' }).click();
  const creation = page.getByRole('dialog', { name: 'Nova flag' });
  await creation.getByLabel('Nome').fill('checkout.v2');
  await creation.getByLabel('Serviço').fill('checkout-api');
  await creation.getByLabel('Expira em').fill('2099-03-31');
  await creation.getByRole('button', { name: 'Criar flag' }).click();

  const details = page.getByRole('dialog', { name: 'checkout.v2' });
  await expect(details.getByText('31/03/2099')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(details).toBeHidden();
  await expect(page).toHaveURL('/workspaces/id-acme');

  await page
    .getByRole('switch', { name: 'checkout.v2 em development' })
    .click();
  await expect(
    page.getByRole('switch', { name: 'checkout.v2 em development' }),
  ).toBeChecked();
  await page.reload();
  await expect(
    page.getByRole('switch', { name: 'checkout.v2 em development' }),
  ).toBeChecked();
  await expect(
    page.getByRole('switch', { name: 'checkout.v2 em production' }),
  ).not.toBeChecked();
  expect((await bff.state()).flags[0].environments).toEqual({ dev: true });
});

test('should open a flag from its address and go back with the browser', async ({
  page,
  bff,
}) => {
  await bff.seed({ flags: [PIX] });
  await logIn(page);
  await page.goto('/workspaces/id-acme/flags/by-name/pix');
  await page.getByRole('link', { name: 'Apagar' }).click();
  await expect(page.getByRole('dialog', { name: 'Apagar pix?' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('dialog', { name: 'pix' })).toBeVisible();

  await page.getByRole('link', { name: 'Apagar' }).click();
  await page.getByRole('link', { name: 'Cancelar' }).click();
  await expect(
    page.getByRole('dialog', { name: 'pix', exact: true }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Apagar' }).click();
  await page.getByRole('button', { name: 'Apagar flag' }).click();
  await expect(
    page.getByRole('heading', { name: 'Nenhuma flag ainda' }),
  ).toBeVisible();
  expect((await bff.state()).flags).toEqual([]);
});

test('should lead to the login when the session ends', async ({
  page,
  bff,
}) => {
  await bff.seed({ flags: [PIX] });
  await logIn(page);
  await expect(
    page.getByRole('switch', { name: 'pix em production' }),
  ).toBeChecked();
  await bff.expireSession();
  await page.getByRole('switch', { name: 'pix em production' }).click();
  await expect(
    page.getByRole('heading', { name: 'Entrar no Switchboard' }),
  ).toBeVisible();
});
