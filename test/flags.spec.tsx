import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { heading, open } from './support/app';
import { bff, workspaceNamed } from './support/bff';
import type { Role } from '../src/api/workspaces';

const SWITCH_PATH = '/api/workspaces/:id/flags/:name/environments/:environment';

async function openFlags(role: Role = 'EDITOR') {
  bff.signIn(workspaceNamed('acme', { role }));
  open('/workspaces/id-acme');
  await heading('Feature Flags');
}

const toggle = (name: string) => screen.getByRole('switch', { name });
const shownFlags = () =>
  screen
    .getAllByRole('rowheader')
    .map((cell) => cell.firstElementChild?.textContent);

describe('Flags', () => {
  it('should show how to add a flag when there is none', async () => {
    await openFlags();
    expect(await heading('Nenhuma flag ainda')).toBeVisible();
    expect(
      screen.getByText('Nenhuma flag neste workspace ainda'),
    ).toBeVisible();
  });

  it('should switch only the chosen environment', async () => {
    bff.addFlag('pix');
    await openFlags();
    await userEvent.click(toggle('pix em development'));
    await waitFor(() => expect(toggle('pix em development')).toBeChecked());
    expect(toggle('pix em production')).not.toBeChecked();
    expect(bff.flags()[0].environments).toEqual({
      prod: false,
      staging: false,
      dev: true,
    });
    await waitFor(() =>
      expect(screen.getByText('1 ativa').parentElement).toHaveTextContent(
        'development',
      ),
    );
  });

  it('should read every answer so that no connection stays open', async () => {
    const fetched = vi.spyOn(globalThis, 'fetch');
    bff.addFlag('pix');
    await openFlags();
    await userEvent.click(toggle('pix em production'));
    await waitFor(() =>
      expect(toggle('pix em production')).toHaveAttribute('aria-busy', 'false'),
    );
    const answers = await Promise.all(
      fetched.mock.results.map(({ value }) => value as Promise<Response>),
    );
    fetched.mockRestore();
    expect(answers.length).toBeGreaterThan(4);
    expect(answers.every(({ bodyUsed }) => bodyUsed)).toBe(true);
  });

  it('should switch off when the environment is on', async () => {
    bff.addFlag('pix', { environments: { prod: true } });
    await openFlags();
    await userEvent.click(toggle('pix em production'));
    await waitFor(() =>
      expect(bff.flags()[0].environments).toEqual({ prod: false }),
    );
    expect(toggle('pix em production')).not.toBeChecked();
  });

  it.each([
    [403, 'Você não tem permissão para alterar flags.'],
    [404, 'A flag pix não existe mais.'],
    [503, 'Não foi possível alterar pix agora.'],
  ])(
    'should go back to the real state when the answer is %s',
    async (status, message) => {
      bff.addFlag('pix');
      bff.answer('put', SWITCH_PATH, status);
      await openFlags();
      await userEvent.click(toggle('pix em production'));
      expect(await screen.findByRole('alert')).toHaveTextContent(message);
      expect(toggle('pix em production')).not.toBeChecked();
    },
  );

  it('should ask for the login when the session ends before switching', async () => {
    bff.addFlag('pix');
    await openFlags();
    bff.expireSession();
    await userEvent.click(toggle('pix em production'));
    expect(await heading('Entrar no Switchboard')).toBeVisible();
  });

  it('should not let a VIEWER switch', async () => {
    bff.addFlag('pix', { environments: { prod: true } });
    await openFlags('VIEWER');
    expect(toggle('pix em production')).toBeChecked();
    expect(toggle('pix em production')).toBeDisabled();
  });

  it.each([
    [
      'disabled as a whole',
      { enabled: false, environments: { prod: true } },
      false,
    ],
    ['enabled without environments', { environments: {} }, true],
    ['not set in the environment', { environments: { dev: true } }, false],
  ])(
    'should show the state the services see when the flag is %s',
    async (_, changes, on) => {
      bff.addFlag('pix', changes);
      await openFlags();
      expect(toggle('pix em production').getAttribute('aria-checked')).toBe(
        String(on),
      );
    },
  );

  it('should offer another workspace when the flags are refused', async () => {
    bff.signIn(workspaceNamed('acme'));
    bff.answer('get', '/api/workspaces/:id/flags', 403);
    open('/workspaces/id-acme');
    expect(
      await screen.findByText(/Você não tem acesso a esse workspace/),
    ).toBeVisible();
  });
});

describe('Flag filters', () => {
  beforeEach(async () => {
    bff.addFlag('pix', { environments: { prod: true }, owner: 'ana' });
    bff.addFlag('boleto', { tags: ['pagamento'] });
    bff.addFlag('zoom', { serviceName: 'catalog' });
    await openFlags();
  });

  it('should show the newest first', () => {
    expect(shownFlags()).toEqual(['zoom', 'boleto', 'pix']);
  });

  it('should order by name', async () => {
    await userEvent.selectOptions(screen.getByLabelText('Ordenar'), 'Nome');
    expect(shownFlags()).toEqual(['boleto', 'pix', 'zoom']);
  });

  it.each([
    ['PIX', 'pix'],
    ['ana', 'pix'],
    ['pagamento', 'boleto'],
    ['catalog', 'zoom'],
  ])('should find by %s', async (text, flag) => {
    await userEvent.type(screen.getByLabelText('Busca'), text);
    expect(shownFlags()).toEqual([flag]);
    expect(screen.getByRole('status')).toHaveTextContent('Mostrando 1 de 3');
  });

  it('should combine the environment and the service', async () => {
    const environments = screen.getByRole('group', { name: 'Ligadas em' });
    await userEvent.click(
      within(environments).getByRole('button', { name: 'production' }),
    );
    expect(shownFlags()).toEqual(['pix']);
    await userEvent.selectOptions(screen.getByLabelText('Serviço'), 'catalog');
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    await userEvent.click(
      screen.getByRole('button', { name: 'Limpar filtros' }),
    );
    expect(shownFlags()).toHaveLength(3);
  });
});
