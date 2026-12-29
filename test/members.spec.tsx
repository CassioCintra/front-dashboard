import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Role } from '../src/api/workspaces';
import { describeExpiration } from '../src/pages/members/expiration';
import { SENDING_REFRESH_MS } from '../src/pages/members/InvitesCard';
import { heading, open } from './support/app';
import { bff, inviteTo, memberNamed, workspaceNamed } from './support/bff';

const MEMBERS = '/workspaces/id-acme/settings/members';
const HOUR = 60 * 60 * 1000;

function openMembers(role: Role = 'ADMIN', path = '') {
  bff.signIn(workspaceNamed('acme', { role }));
  bff.seed({
    members: [
      memberNamed('Bia Souza', { role: 'VIEWER' }),
      memberNamed('Ana Lima', {
        role: 'ADMIN',
        lastAccessedAt: new Date(Date.now() - 3 * HOUR).toISOString(),
      }),
      memberNamed('Caio Reis'),
    ],
    invites: [
      inviteTo('novo@example.com', { invitedBy: 'Ana Lima' }),
      inviteTo('velho@example.com', {
        role: 'VIEWER',
        expiresAt: new Date(Date.now() - 25 * HOUR).toISOString(),
        emailStatus: 'FAILED',
        emailFailure: 'REJECTED',
      }),
    ],
  });
  return open(`${MEMBERS}${path}`);
}

const card = async (name: string) =>
  within(await screen.findByRole('region', { name }));
const rowOf = (text: string) =>
  within(screen.getByText(text, { selector: 'strong' }).closest('li')!);
const roleOf = (name: string) =>
  screen.getByRole<HTMLSelectElement>('combobox', { name: `Papel de ${name}` });

describe('Members', () => {
  it('should list the members by role with their last access', async () => {
    openMembers();
    const members = await card('Membros & permissões');
    expect(
      members.getByText('3 membros · 1 admin · 1 editor · 1 viewer.'),
    ).toBeVisible();
    const names = members
      .getAllByRole('listitem')
      .map((item) => item.querySelector('strong')?.textContent);
    expect(names).toEqual(['Ana Lima', 'Caio Reis', 'Bia Souza']);
    expect(
      rowOf('Ana Lima').getByText('último acesso há 3 horas'),
    ).toBeVisible();
    expect(rowOf('Caio Reis').getByText('nunca acessado')).toBeVisible();
  });

  it('should filter by name or e-mail', async () => {
    openMembers();
    await userEvent.type(
      await screen.findByLabelText('Filtrar membros'),
      'BIA@',
    );
    const members = await card('Membros & permissões');
    expect(members.getAllByRole('listitem')).toHaveLength(1);
    expect(members.getByText('Bia Souza')).toBeVisible();
  });

  it('should change the role of a member', async () => {
    openMembers();
    await screen.findByText('Caio Reis');
    await userEvent.selectOptions(roleOf('Caio Reis'), 'ADMIN');
    await waitFor(() =>
      expect(bff.members().find(({ userId }) => userId === 'caio')?.role).toBe(
        'ADMIN',
      ),
    );
    await waitFor(() => expect(roleOf('Caio Reis')).toHaveValue('ADMIN'));
  });

  it('should keep the last ADMIN', async () => {
    openMembers();
    await screen.findByRole('combobox', { name: 'Papel de Ana Lima' });
    await userEvent.selectOptions(roleOf('Ana Lima'), 'VIEWER');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'O workspace precisa de pelo menos um ADMIN.',
    );
    expect(roleOf('Ana Lima')).toHaveValue('ADMIN');
  });

  it('should remove a member after the confirmation', async () => {
    const router = openMembers();
    await userEvent.click(
      await screen.findByRole('link', { name: 'Remover Caio Reis' }),
    );
    const drawer = within(
      await screen.findByRole('dialog', { name: 'Remover Caio Reis?' }),
    );
    expect(
      drawer.getByText(/caio@example.com deixa de ter acesso a acme/),
    ).toBeVisible();
    await userEvent.click(
      drawer.getByRole('button', { name: 'Remover membro' }),
    );
    await waitFor(() =>
      expect(screen.queryByText('Caio Reis')).not.toBeInTheDocument(),
    );
    expect(router.state.location.pathname).toBe(MEMBERS);
    expect(bff.members()).toHaveLength(2);
  });

  it('should not remove the last ADMIN', async () => {
    openMembers('ADMIN', '/ana/remove');
    const drawer = within(
      await screen.findByRole('dialog', { name: 'Remover Ana Lima?' }),
    );
    expect(drawer.getByText(/Você deixa de ter acesso a acme/)).toBeVisible();
    await userEvent.click(
      drawer.getByRole('button', { name: 'Sair do workspace' }),
    );
    expect(await drawer.findByRole('alert')).toHaveTextContent(
      'O workspace precisa de pelo menos um ADMIN.',
    );
    expect(bff.members()).toHaveLength(3);
  });

  it('should only show to an EDITOR or a VIEWER', async () => {
    openMembers('VIEWER');
    await card('Membros & permissões');
    expect(screen.queryByRole('link', { name: 'Convidar' })).toBeNull();
    expect(screen.queryByRole('combobox')).toBeNull();
    expect(screen.queryByRole('link', { name: /Remover/ })).toBeNull();
    expect(
      screen.queryByRole('region', { name: 'Convites pendentes' }),
    ).toBeNull();
    expect(rowOf('Ana Lima').getByText('ADMIN')).toBeVisible();
  });

  it('should count each role', async () => {
    openMembers();
    const roles = await card('Papéis');
    expect(
      within(roles.getByText('EDITOR').closest('li')!).getByText('1 membro'),
    ).toBeVisible();
  });

  it('should open from the side menu', async () => {
    bff.signIn(workspaceNamed('acme', { role: 'ADMIN' }));
    const router = open('/workspaces/id-acme');
    await userEvent.click(
      await screen.findByRole('link', { name: 'Configurações' }),
    );
    expect(await heading('Membros & permissões')).toBeVisible();
    expect(router.state.location.pathname).toBe(MEMBERS);
    expect(screen.getByRole('link', { name: 'Configurações' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(
      screen.getByRole('link', { name: /Feature Flags/ }),
    ).not.toHaveAttribute('aria-current');
  });
});

describe('Invites', () => {
  it('should show who invited and when each link expires', async () => {
    openMembers();
    const invites = await card('Convites pendentes');
    expect(invites.getByText(/2 convites aguardando aceite/)).toBeVisible();
    expect(
      rowOf('novo@example.com').getByText('convite de Ana Lima'),
    ).toBeVisible();
    expect(
      rowOf('novo@example.com').getByText('expira em 2 dias'),
    ).toBeVisible();
    expect(
      rowOf('velho@example.com').getByText('expirou há 1 dia'),
    ).toBeVisible();
  });

  it('should show how the e-mail of each invite went', async () => {
    openMembers();
    await screen.findByText('novo@example.com');
    expect(rowOf('novo@example.com').getByText('E-mail enviado')).toBeVisible();
    expect(
      rowOf('velho@example.com').getByText(
        'Falha no envio: o provedor recusou o endereço. Reenviar tenta de novo.',
      ),
    ).toBeVisible();
  });

  it('should tell when the provider did not answer', async () => {
    openMembers();
    bff.seed({
      invites: [
        inviteTo('dani@example.com', {
          emailStatus: 'FAILED',
          emailFailure: 'UNAVAILABLE',
        }),
      ],
    });
    expect(
      await screen.findByText(
        'Falha no envio: o provedor não respondeu. Reenviar tenta de novo.',
      ),
    ).toBeVisible();
  });

  it('should follow the e-mail while it is being sent', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      openMembers('ADMIN', '/invite');
      const drawer = within(
        await screen.findByRole('dialog', {
          name: 'Convidar para o workspace',
        }),
      );
      await userEvent.type(drawer.getByLabelText('E-mail'), 'dani@example.com');
      await userEvent.click(
        drawer.getByRole('button', { name: 'Enviar convite' }),
      );
      expect(await screen.findByText('Enviando o e-mail…')).toBeVisible();
      bff.deliverEmails({ emailStatus: 'SENT', emailFailure: null });
      await act(() => vi.advanceTimersByTimeAsync(SENDING_REFRESH_MS));
      expect(
        await rowOf('dani@example.com').findByText('E-mail enviado'),
      ).toBeVisible();
    } finally {
      vi.useRealTimers();
    }
  });

  it('should stop following once every e-mail is settled', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      let lists = 0;
      openMembers();
      bff.server.events.on('request:start', ({ request }) => {
        if (request.method === 'GET' && request.url.endsWith('/invites'))
          lists++;
      });
      await screen.findByText('novo@example.com');
      const before = lists;
      await act(() => vi.advanceTimersByTimeAsync(3 * SENDING_REFRESH_MS));
      expect(lists).toBe(before);
    } finally {
      bff.server.events.removeAllListeners();
      vi.useRealTimers();
    }
  });

  it('should invite by e-mail with the chosen role', async () => {
    const router = openMembers();
    await userEvent.click(
      await screen.findByRole('link', { name: 'Convidar' }),
    );
    const drawer = within(
      await screen.findByRole('dialog', { name: 'Convidar para o workspace' }),
    );
    await userEvent.type(drawer.getByLabelText('E-mail'), 'dani@example.com');
    await userEvent.selectOptions(drawer.getByLabelText('Papel'), 'VIEWER');
    await userEvent.click(
      drawer.getByRole('button', { name: 'Enviar convite' }),
    );
    await waitFor(() => expect(router.state.location.pathname).toBe(MEMBERS));
    expect(await screen.findByText('dani@example.com')).toBeVisible();
    expect(bff.invites().at(-1)).toMatchObject({
      email: 'dani@example.com',
      role: 'VIEWER',
    });
  });

  it('should keep the form when the e-mail already has an invite', async () => {
    openMembers('ADMIN', '/invite');
    const drawer = within(
      await screen.findByRole('dialog', { name: 'Convidar para o workspace' }),
    );
    await userEvent.type(drawer.getByLabelText('E-mail'), 'novo@example.com');
    await userEvent.click(
      drawer.getByRole('button', { name: 'Enviar convite' }),
    );
    expect(await drawer.findByRole('alert')).toHaveTextContent(
      'Já existe um convite pendente para esse e-mail.',
    );
    expect(drawer.getByLabelText('E-mail')).toHaveValue('novo@example.com');
  });

  it('should resend an expired invite', async () => {
    openMembers();
    await screen.findByText('velho@example.com');
    await userEvent.click(
      rowOf('velho@example.com').getByRole('button', { name: 'Reenviar' }),
    );
    expect(
      await rowOf('velho@example.com').findByText('expira em 2 dias'),
    ).toBeVisible();
    expect(
      rowOf('velho@example.com').getByText('Enviando o e-mail…'),
    ).toBeVisible();
  });

  it('should revoke an invite', async () => {
    openMembers();
    await userEvent.click(
      await screen.findByRole('button', {
        name: 'Revogar o convite de novo@example.com',
      }),
    );
    await waitFor(() =>
      expect(screen.queryByText('novo@example.com')).not.toBeInTheDocument(),
    );
    expect(bff.invites()).toHaveLength(1);
  });

  it('should tell when the invite is gone', async () => {
    openMembers();
    await screen.findByText('novo@example.com');
    bff.answer('delete', '/api/workspaces/:id/invites/:inviteId', 409);
    await userEvent.click(
      screen.getByRole('button', {
        name: 'Revogar o convite de novo@example.com',
      }),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Esse convite já foi aceito ou revogado.',
    );
  });
});

describe('Expiration', () => {
  const now = Date.parse('2026-12-21T12:00:00Z');

  it.each([
    ['2026-12-24T12:00:00Z', 'expira em 3 dias'],
    ['2026-12-21T17:30:00Z', 'expira em 5 horas'],
    ['2026-12-21T12:00:30Z', 'expira em 1 minuto'],
    ['2026-12-21T11:00:00Z', 'expirou há 1 hora'],
    ['2026-12-19T12:00:00Z', 'expirou há 2 dias'],
  ])('should describe %s', (expiresAt, text) => {
    expect(describeExpiration(expiresAt, now)).toBe(text);
  });
});
