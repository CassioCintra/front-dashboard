import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Role } from '../src/api/workspaces';
import { open } from './support/app';
import { bff, workspaceNamed } from './support/bff';

const FLAG = '/api/workspaces/:id/flags/:name';

function openAt(path = '', role: Role = 'EDITOR') {
  bff.signIn(workspaceNamed('acme', { role }));
  return open(`/workspaces/id-acme${path}`);
}

const drawer = (name: string) => screen.findByRole('dialog', { name });
const click = (role: 'button' | 'link', name: string) =>
  screen.findByRole(role, { name }).then((element) => userEvent.click(element));
const fill = (label: string, value: string) =>
  userEvent.type(
    within(screen.getByRole('dialog')).getByLabelText(label),
    value,
  );

function daysFromToday(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString('sv-SE');
}

describe('New flag', () => {
  it('should create the flag switched off and show its details', async () => {
    const router = openAt();
    await click('link', 'Nova flag');
    await drawer('Nova flag');
    await fill('Nome', 'checkout.v2');
    await fill('Serviço', 'checkout-api');
    await fill('Tags', 'pix, , pagamento,pix');
    await fill('Responsável', 'ana');
    await fill('Expira em', '2099-03-31');
    await click('button', 'Criar flag');
    const details = within(await drawer('checkout.v2'));
    expect(details.getAllByText('Desligada')).toHaveLength(3);
    expect(details.getByText('31/03/2099')).toBeVisible();
    expect(details.getByText('pix, pagamento')).toBeVisible();
    expect(router.state.location.pathname).toBe(
      '/workspaces/id-acme/flags/by-name/checkout.v2',
    );
  });

  it('should omit what was left empty', async () => {
    openAt('/flags/new');
    await drawer('Nova flag');
    await fill('Nome', 'pix');
    await fill('Serviço', 'checkout');
    await click('button', 'Criar flag');
    await drawer('pix');
    expect(bff.flags()[0]).toMatchObject({
      tags: [],
      owner: null,
      expiresAt: null,
    });
  });

  it('should keep the form when the name is taken', async () => {
    bff.addFlag('pix');
    openAt('/flags/new');
    await drawer('Nova flag');
    await fill('Nome', 'pix');
    await fill('Serviço', 'checkout');
    await click('button', 'Criar flag');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Já existe uma flag pix neste workspace.',
    );
    expect(screen.getByLabelText('Nome')).toHaveValue('pix');
  });

  it.each(['ação', 'a/b', 'com espaço', '-pix'])(
    'should not accept the name %s',
    async (name) => {
      openAt('/flags/new');
      await drawer('Nova flag');
      await fill('Nome', name);
      expect(screen.getByLabelText('Nome')).toBeInvalid();
    },
  );

  it('should not accept an expiration that has already passed', async () => {
    openAt('/flags/new');
    await drawer('Nova flag');
    await fill('Expira em', daysFromToday(-1));
    expect(screen.getByLabelText('Expira em')).toBeInvalid();
    await userEvent.clear(screen.getByLabelText('Expira em'));
    await fill('Expira em', daysFromToday(0));
    expect(screen.getByLabelText('Expira em')).toBeValid();
  });

  it('should explain when the server says that the expiration has passed', async () => {
    bff.answer('post', '/api/workspaces/:id/flags', 400, {
      detail: 'The expiration date has already passed.',
    });
    openAt('/flags/new');
    await drawer('Nova flag');
    await fill('Nome', 'pix');
    await fill('Serviço', 'checkout');
    await click('button', 'Criar flag');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'A data de expiração já passou.',
    );
  });

  it('should accept a flag named new', async () => {
    bff.addFlag('new');
    openAt();
    await click('link', 'new');
    expect(await drawer('new')).toBeVisible();
  });
});

describe('Flag details', () => {
  it('should switch an environment and update the list', async () => {
    bff.addFlag('pix');
    openAt('/flags/by-name/pix');
    const details = within(await drawer('pix'));
    await userEvent.click(
      details.getByRole('switch', { name: 'pix em production' }),
    );
    expect(await details.findByText('Ligada')).toBeVisible();
    await waitFor(() =>
      screen
        .getAllByRole('switch', { name: 'pix em production' })
        .forEach((toggle) => expect(toggle).toBeChecked()),
    );
  });

  it('should edit the details', async () => {
    bff.addFlag('pix', { tags: ['old'] });
    openAt('/flags/by-name/pix');
    await click('link', 'Editar');
    await drawer('Editar pix');
    await userEvent.clear(screen.getByLabelText('Tags'));
    await fill('Responsável', 'risk-team');
    await click('button', 'Salvar');
    const details = within(await drawer('pix'));
    expect(details.getByText('risk-team')).toBeVisible();
    expect(bff.flags()[0].tags).toEqual([]);
  });

  it('should keep editing a flag that has expired', async () => {
    bff.addFlag('pix', { expiresAt: '1999-08-02' });
    openAt('/flags/by-name/pix/edit');
    await drawer('Editar pix');
    await fill('Responsável', 'ana');
    await click('button', 'Salvar');
    const details = within(await drawer('pix'));
    expect(details.getByText('ana')).toBeVisible();
    expect(details.getByText('02/08/1999')).toBeVisible();
  });

  it('should not pretend to remove the owner and the expiration', async () => {
    bff.addFlag('pix', { owner: 'ana', expiresAt: '2099-03-31' });
    openAt('/flags/by-name/pix/edit');
    await drawer('Editar pix');
    for (const label of ['Responsável', 'Expira em']) {
      await userEvent.clear(screen.getByLabelText(label));
      expect(screen.getByLabelText(label)).toBeInvalid();
    }
  });

  it('should delete only after the confirmation', async () => {
    bff.addFlag('pix', { environments: { prod: true } });
    const router = openAt('/flags/by-name/pix');
    await click('link', 'Apagar');
    await drawer('Apagar pix?');
    expect(screen.getByText('Ela está ligada em production.')).toBeVisible();
    expect(bff.flags()).toHaveLength(1);
    await click('button', 'Apagar flag');
    expect(await screen.findByText('Nenhuma flag ainda')).toBeVisible();
    expect(bff.flags()).toHaveLength(0);
    expect(router.state.location.pathname).toBe('/workspaces/id-acme');
  });

  it('should keep the flag when the deletion is refused', async () => {
    bff.addFlag('pix');
    bff.answer('delete', FLAG, 503);
    openAt('/flags/by-name/pix/delete');
    await click('button', 'Apagar flag');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível alterar pix agora.',
    );
  });

  it.each([
    [
      '/flags/by-name/pix/edit',
      'Editar pix',
      '/workspaces/id-acme/flags/by-name/pix',
    ],
    ['/flags/by-name/pix', 'pix', '/workspaces/id-acme'],
  ])('should go back when %s is closed', async (path, title, previous) => {
    bff.addFlag('pix');
    const router = openAt(path);
    await drawer(title);
    await click('button', 'Fechar');
    await waitFor(() => expect(router.state.location.pathname).toBe(previous));
  });

  it('should tell when the flag does not exist', async () => {
    openAt('/flags/by-name/gone');
    expect(await screen.findByText('Essa flag não existe mais.')).toBeVisible();
  });

  it('should only show to a VIEWER', async () => {
    bff.addFlag('pix');
    openAt('/flags/by-name/pix', 'VIEWER');
    const details = within(await drawer('pix'));
    expect(
      details.getByRole('switch', { name: 'pix em production' }),
    ).toBeDisabled();
    for (const name of ['Nova flag', 'Editar', 'Apagar']) {
      expect(screen.queryByRole('link', { name })).not.toBeInTheDocument();
    }
  });
});
