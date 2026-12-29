import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { AuditEvent } from '../src/api/audit';
import type { Role } from '../src/api/workspaces';
import { targetOf } from '../src/pages/audit/events';
import { heading, open } from './support/app';
import { auditEvent, bff, memberNamed, workspaceNamed } from './support/bff';

const AUDIT = '/workspaces/id-acme/audit';
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

const noonDaysAgo = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(12, 0, 0, 0);
  return date.toISOString();
};

const FLAG = auditEvent({ occurredAt: noonDaysAgo(1) });
const INVITE = auditEvent({
  source: 'USER_INVITED',
  action: 'INVITED',
  resourceId: 'novo@example.com',
  payload: { role: 'VIEWER' },
  occurredAt: noonDaysAgo(2),
});
const ROLE_CHANGE = auditEvent({
  source: 'WORKSPACE_EVENT',
  action: 'MEMBER_ROLE_CHANGED',
  actorId: 'caio',
  actorName: 'Caio Reis',
  resourceId: 'bia',
  payload: {
    details: {
      memberName: 'Bia Souza',
      previousRole: 'VIEWER',
      role: 'EDITOR',
    },
  },
  occurredAt: noonDaysAgo(40),
});

function openAudit(
  events: AuditEvent[] = [FLAG, INVITE, ROLE_CHANGE],
  { role = 'ADMIN', search = '' }: { role?: Role; search?: string } = {},
) {
  bff.signIn(workspaceNamed('acme', { role }));
  bff.seed({
    auditEvents: events,
    members: [memberNamed('Ana Lima', { role: 'ADMIN' })],
  });
  bff.addFlag('checkout_v2');
  return open(`${AUDIT}${search}`);
}

const rows = () =>
  screen
    .queryAllByRole('listitem')
    .filter((item) => item.querySelector('time'))
    .map((item) => item.querySelector('strong')?.textContent);
const choose = (name: string, option: string) =>
  userEvent.selectOptions(screen.getByRole('combobox', { name }), option);
const many = (count: number) =>
  Array.from({ length: count }, (_, position) =>
    auditEvent({
      resourceId: `flag-${position}`,
      occurredAt: new Date(
        Date.now() - 2 * DAY - position * 1000,
      ).toISOString(),
    }),
  );

describe('Audit', () => {
  it('should group the events by day, newest first', async () => {
    openAudit();
    await heading('Auditoria');
    expect(rows()).toEqual(['checkout_v2', 'novo@example.com', 'Bia Souza']);
    expect(screen.getByText(/3 eventos\./)).toBeVisible();
    const yesterday = within(screen.getByRole('region', { name: 'Ontem' }));
    expect(yesterday.getByText('Ligou')).toBeVisible();
    expect(yesterday.getByText('Flag · checkout')).toBeVisible();
    expect(yesterday.getByText('production')).toBeVisible();
    expect(yesterday.getByText('12:00')).toBeVisible();
    expect(
      screen.getByText('Membro · papel de VIEWER para EDITOR'),
    ).toBeVisible();
  });

  it('should be reached from the sidebar', async () => {
    openAudit();
    await userEvent.click(
      await screen.findByRole('link', { name: /Feature Flags/ }),
    );
    await heading('Feature Flags');
    await userEvent.click(
      await screen.findByRole('link', { name: 'Auditoria' }),
    );
    await heading('Auditoria');
    expect(screen.getByRole('link', { name: 'Auditoria' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(document.title).toBe('Auditoria · Switchboard');
  });

  it('should keep the filters in the address', async () => {
    const router = openAudit();
    await heading('Auditoria');
    await userEvent.click(screen.getByRole('button', { name: 'Convites' }));
    await waitFor(() => expect(rows()).toEqual(['novo@example.com']));
    expect(router.state.location.search).toBe('?type=invites');
  });

  it('should open with the filters of the address', async () => {
    openAudit(undefined, { search: '?action=MEMBER_ROLE_CHANGED&person=caio' });
    await heading('Auditoria');
    expect(rows()).toEqual(['Bia Souza']);
    expect(screen.getByRole('combobox', { name: 'Pessoa' })).toHaveDisplayValue(
      'Caio Reis',
    );
  });

  it('should ignore unknown filters in the address', async () => {
    openAudit(undefined, { search: '?type=x&action=y&period=z&pages=-3' });
    await heading('Auditoria');
    expect(rows()).toHaveLength(3);
  });

  it('should filter by period', async () => {
    openAudit();
    await heading('Auditoria');
    await choose('Período', 'Últimos 30 dias');
    await waitFor(() => expect(rows()).toHaveLength(2));
    await choose('Período', 'Hoje');
    await waitFor(() => expect(rows()).toHaveLength(0));
  });

  it('should drop the filters that no longer fit', async () => {
    const router = openAudit();
    await heading('Auditoria');
    await choose('Ação', 'Enviou convite');
    await waitFor(() => expect(rows()).toEqual(['novo@example.com']));
    await choose('Flag', 'checkout_v2');
    await waitFor(() => expect(rows()).toEqual(['checkout_v2']));
    expect(router.state.location.search).toBe('?type=flags&flag=checkout_v2');
    await userEvent.click(screen.getByRole('button', { name: 'Convites' }));
    await waitFor(() => expect(rows()).toEqual(['novo@example.com']));
    expect(router.state.location.search).toBe('?type=invites');
  });

  it('should offer to clear the filters when nothing matches', async () => {
    openAudit(undefined, { search: '?flag=apagada' });
    expect(
      await screen.findByText(/Nenhum evento com esses filtros/),
    ).toBeVisible();
    await userEvent.click(
      screen.getByRole('button', { name: 'Limpar filtros' }),
    );
    await waitFor(() => expect(rows()).toHaveLength(3));
  });

  it('should tell when nothing happened yet', async () => {
    openAudit([]);
    await heading('Nada aconteceu por aqui ainda');
    expect(screen.queryByRole('search')).toBeNull();
  });

  it.each<Role>(['EDITOR', 'VIEWER'])(
    'should not offer the invites to a %s',
    async (role) => {
      openAudit(undefined, { role });
      await heading('Auditoria');
      expect(rows()).toEqual(['checkout_v2', 'Bia Souza']);
      expect(screen.queryByRole('button', { name: 'Convites' })).toBeNull();
      expect(
        screen.queryByRole('option', { name: 'Enviou convite' }),
      ).toBeNull();
    },
  );

  it('should load more until the end and keep the focus', async () => {
    const router = openAudit(many(60));
    await heading('Auditoria');
    expect(rows()).toHaveLength(50);
    await userEvent.click(screen.getByRole('link', { name: 'Carregar mais' }));
    await waitFor(() => expect(rows()).toHaveLength(60));
    expect(router.state.location.search).toBe('?pages=2');
    expect(screen.queryByRole('link', { name: 'Carregar mais' })).toBeNull();
    expect(screen.getByText('Não há mais eventos.')).toHaveFocus();
  });

  it('should stop at the limit and point to the filters', async () => {
    openAudit(many(510), { search: '?pages=99' });
    expect(
      await screen.findByText(/os 500 eventos mais recentes/, undefined, {
        timeout: 5000,
      }),
    ).toBeVisible();
    expect(rows()).toHaveLength(500);
  });

  it('should show events with missing details', async () => {
    openAudit([
      auditEvent({
        action: 'SOMETHING_NEW',
        actorId: null,
        actorName: null,
        resourceId: null,
        payload: {},
      }),
    ]);
    await heading('Auditoria');
    expect(screen.getByText('SOMETHING_NEW')).toBeVisible();
    expect(screen.getByText('Pessoa desconhecida')).toBeVisible();
    expect(rows()).toEqual(['—']);
  });

  it.each([
    ['APPLICATION_CREATED', { name: 'worker' }, 'worker', 'Aplicação'],
    [
      'APPLICATION_SECRET_RENEWED',
      { name: 'worker' },
      'worker',
      'Secret da aplicação',
    ],
    [
      'MEMBER_REMOVED',
      { memberName: 'Bia', role: 'VIEWER' },
      'Bia',
      'Membro · papel VIEWER',
    ],
    ['MEMBER_ROLE_CHANGED', {}, 'id', 'Membro · papel alterado'],
    ['WORKSPACE_CREATED', { name: 'acme' }, 'acme', 'Workspace'],
  ])('should describe %s', (action, details, name, detail) => {
    const event = auditEvent({
      source: 'WORKSPACE_EVENT',
      action,
      resourceId: 'id',
      payload: { details },
    });
    expect(targetOf(event)).toEqual({ name, detail });
  });
});
