import { auditEvent, memberNamed } from '../test/support/fake-bff';
import { expect, logIn, test } from './support/fixtures';

test('should filter the audit, share the address and load more', async ({
  page,
  bff,
}) => {
  const now = Date.now();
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
    auditEvents: [
      auditEvent({
        source: 'USER_INVITED',
        action: 'INVITED',
        resourceId: 'novo@example.com',
        payload: { role: 'VIEWER' },
      }),
      ...Array.from({ length: 60 }, (_, position) =>
        auditEvent({
          resourceId: `flag-${position}`,
          occurredAt: new Date(now - (position + 1) * 60_000).toISOString(),
        }),
      ),
    ],
  });
  await logIn(page);
  await page.getByRole('link', { name: 'Auditoria' }).click();
  await expect(page.getByText('61 eventos.')).toBeVisible();

  await page.getByRole('link', { name: 'Carregar mais' }).click();
  await expect(
    page.getByRole('listitem').filter({ hasText: 'flag-59' }),
  ).toBeVisible();
  await expect(page.getByText('Não há mais eventos.')).toBeFocused();

  await page.getByRole('button', { name: 'Convites' }).click();
  await expect(page.getByText('1 evento.')).toBeVisible();
  await expect(page).toHaveURL(/\/audit\?type=invites$/);
  await page.reload();
  await expect(page.getByText('novo@example.com')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Convites' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );

  await page.goBack();
  await expect(page.getByText('61 eventos.')).toBeVisible();
});
