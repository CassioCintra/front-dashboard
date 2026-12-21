import { expect, test, type Page } from '@playwright/test';

const USERNAME = process.env.PROD_USERNAME ?? '';
const PASSWORD = process.env.PROD_PASSWORD ?? '';
const WORKSPACE = 'playwright';

test.skip(
  !USERNAME || !PASSWORD,
  'Defina PROD_USERNAME e PROD_PASSWORD em .env.prod',
);

async function logIn(page: Page) {
  await page.goto('/login');
  await page.getByLabel('E-mail ou nome de usuário').fill(USERNAME);
  await page.getByLabel('Senha').fill(PASSWORD);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page).not.toHaveURL(/\/login$/);
}

async function openWorkspace(page: Page) {
  await page.goto('/workspaces');
  await expect(
    page.getByRole('heading', { name: 'Escolha um workspace' }),
  ).toBeVisible();
  const existing = page
    .getByRole('listitem')
    .filter({ has: page.getByText(WORKSPACE, { exact: true }) })
    .getByRole('button');
  if (await existing.count()) {
    await existing.click();
  } else {
    await page.goto('/workspaces/new');
    await page.getByLabel('Nome').fill(WORKSPACE);
    await page.getByRole('button', { name: 'Criar workspace' }).click();
  }
  await expect(page).toHaveURL(/\/workspaces\/[0-9a-f-]{36}/);
  return page.url().match(/\/workspaces\/([0-9a-f-]{36})/)![1];
}

test('should log in, change a flag and manage an invite in prod', async ({
  page,
}) => {
  const stamp = Date.now();
  const flag = `smoke-${stamp}`;
  const invited = `smoke-${stamp}@example.com`;

  await logIn(page);
  const workspaceId = await openWorkspace(page);

  await test.step('sobras de execuções que falharam', async () => {
    await page.goto(`/workspaces/${workspaceId}`);
    await expect(page.getByRole('link', { name: 'Nova flag' })).toBeVisible();
    const switches = page.getByRole('switch', {
      name: /^smoke-\d+ em development$/,
    });
    const leftovers = await switches.evaluateAll((elements) =>
      elements.map((element) =>
        element.getAttribute('aria-label')!.replace(' em development', ''),
      ),
    );
    for (const name of leftovers) {
      await page.goto(
        `/workspaces/${workspaceId}/flags/by-name/${name}/delete`,
      );
      await page.getByRole('button', { name: 'Apagar flag' }).click();
      await expect(
        page.getByRole('switch', { name: `${name} em development` }),
      ).toBeHidden();
    }
  });

  await test.step('flag', async () => {
    await page.goto(`/workspaces/${workspaceId}/flags/new`);
    const creation = page.getByRole('dialog', { name: 'Nova flag' });
    await creation.getByLabel('Nome').fill(flag);
    await creation.getByLabel('Serviço').fill('playwright');
    await creation.getByRole('button', { name: 'Criar flag' }).click();
    const details = page.getByRole('dialog', { name: flag });
    await expect(details).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(details).toBeHidden();
    await expect(page).toHaveURL(`/workspaces/${workspaceId}`);

    const development = page.getByRole('switch', {
      name: `${flag} em development`,
    });
    const saved = page.waitForResponse(
      (response) =>
        response.request().method() === 'PUT' &&
        response.url().endsWith(`/flags/${flag}/environments/dev`),
    );
    await development.click();
    expect((await saved).ok()).toBe(true);
    await expect(development).toBeChecked();
    await page.reload();
    await expect(development).toBeChecked();

    await page.goto(`/workspaces/${workspaceId}/flags/by-name/${flag}/delete`);
    await page.getByRole('button', { name: 'Apagar flag' }).click();
    await expect(
      page.getByRole('switch', { name: `${flag} em development` }),
    ).toBeHidden();
  });

  await test.step('convite', async () => {
    await page.goto(`/workspaces/${workspaceId}/settings/members/invite`);
    const drawer = page.getByRole('dialog', {
      name: 'Convidar para o workspace',
    });
    await drawer.getByLabel('E-mail').fill(invited);
    await drawer.getByLabel('Papel').selectOption('VIEWER');
    await drawer.getByRole('button', { name: 'Enviar convite' }).click();
    await expect(drawer).toBeHidden();

    const row = page.getByRole('listitem').filter({ hasText: invited });
    await expect(row).toBeVisible();
    await expect(row.getByText(/E-mail enviado|Falha no envio/)).toBeVisible({
      timeout: 30_000,
    });
    await row
      .getByRole('button', { name: `Revogar o convite de ${invited}` })
      .click();
    await expect(row).toBeHidden();
  });

  await page.getByRole('button', { name: 'Sair' }).click();
  await expect(
    page.getByRole('heading', { name: 'Entrar no Switchboard' }),
  ).toBeVisible();
});
