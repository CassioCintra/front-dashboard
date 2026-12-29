import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Role } from '../src/api/workspaces';
import { open } from './support/app';
import {
  applicationNamed,
  bff,
  memberNamed,
  workspaceNamed,
} from './support/bff';

const APPLICATIONS = '/workspaces/id-acme/settings/applications';

function openApplications(path = '', role: Role = 'ADMIN') {
  bff.signIn(workspaceNamed('acme', { role }));
  bff.seed({
    members: [memberNamed('Ana Lima', { role: 'ADMIN' })],
    applications: [
      applicationNamed('web'),
      applicationNamed('checkout', { createdBy: 'quem-saiu' }),
    ],
  });
  return open(`${APPLICATIONS}${path}`);
}

const card = async () =>
  within(await screen.findByRole('region', { name: 'Aplicações' }));
const drawer = async (name: string) =>
  within(await screen.findByRole('dialog', { name }));

async function create(name: string) {
  const user = userEvent.setup();
  const form = await drawer('Nova aplicação');
  await user.type(form.getByLabelText('Nome'), name);
  await user.click(form.getByRole('button', { name: 'Criar aplicação' }));
  return user;
}

describe('Applications', () => {
  it('should list the applications by name with who created them', async () => {
    openApplications();
    const items = (await card()).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('checkout');
    expect(items[0]).toHaveTextContent('Criada por um ex-membro em 12/12/2026');
    expect(items[1]).toHaveTextContent('app-web');
    expect(items[1]).toHaveTextContent('Criada por Ana Lima em 12/12/2026');
  });

  it('should copy the client ID and announce it', async () => {
    const user = userEvent.setup();
    openApplications();
    await user.click(
      await screen.findByRole('button', { name: 'Copiar o client ID de web' }),
    );
    expect(
      await screen.findByText('Copiado', { selector: 'output' }),
    ).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toBe('app-web');
  });

  it('should invite to create the first one', async () => {
    bff.signIn(workspaceNamed('acme', { role: 'ADMIN' }));
    open(APPLICATIONS);
    expect((await card()).getByText(/Nenhuma aplicação ainda/)).toBeVisible();
  });

  it.each<Role>(['EDITOR', 'VIEWER'])(
    'should not show anything to %s',
    async (role) => {
      openApplications('/new', role);
      expect((await card()).getByText(/Só quem é ADMIN/)).toBeVisible();
      expect(screen.queryByRole('link', { name: 'Aplicações' })).toBeNull();
      expect(screen.queryByRole('listitem', { name: /web/ })).toBeNull();
      expect(screen.queryByRole('dialog')).toBeNull();
    },
  );

  it('should give the focus back when the drawer closes', async () => {
    openApplications();
    const link = await screen.findByRole('link', { name: 'Revogar web' });
    await userEvent.click(link);
    await userEvent.click(
      (await drawer('Revogar web?')).getByRole('button', { name: 'Fechar' }),
    );
    await waitFor(() => expect(link).toHaveFocus());
  });

  it('should name each screen in the page title', async () => {
    const router = openApplications();
    await card();
    expect(document.title).toBe('Aplicações · Switchboard');
    await router.navigate(`${APPLICATIONS}/new`);
    await drawer('Nova aplicação');
    expect(document.title).toBe('Nova aplicação · Switchboard');
  });

  it('should open from the settings menu and keep Configurações marked', async () => {
    bff.signIn(workspaceNamed('acme', { role: 'ADMIN' }));
    const router = open('/workspaces/id-acme/settings/members');
    await userEvent.click(
      await screen.findByRole('link', { name: 'Aplicações' }),
    );
    await card();
    expect(router.state.location.pathname).toBe(APPLICATIONS);
    expect(screen.getByRole('link', { name: 'Configurações' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });
});

describe('New application', () => {
  it('should show the secret once, with the configuration', async () => {
    const router = openApplications('/new');
    const user = await create('  fraud  ');
    const credentials = await drawer('Credencial de fraud');
    expect(credentials.getByText('secret-1')).toBeVisible();
    const configuration = credentials.getByText(/client-id:/);
    expect(configuration).toHaveTextContent('client-id: app-fraud');
    expect(configuration).not.toHaveTextContent('secret-1');
    expect(JSON.stringify(router.state.location)).not.toContain('secret-1');

    await user.click(
      credentials.getByRole('button', { name: 'Copiar secret' }),
    );
    expect(await navigator.clipboard.readText()).toBe('secret-1');
    await user.click(credentials.getByRole('button', { name: 'Fechar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(router.state.location.pathname).toBe(APPLICATIONS);
    expect(screen.getByText('fraud')).toBeVisible();
    expect(screen.queryByText('secret-1')).toBeNull();
  });

  it('should warn before leaving without copying the secret', async () => {
    openApplications('/new');
    const user = await create('fraud');
    const credentials = await drawer('Credencial de fraud');
    await user.click(credentials.getByRole('button', { name: 'Fechar' }));
    expect(credentials.getByRole('alert')).toHaveTextContent(
      'O secret ainda não foi copiado.',
    );
    await user.click(credentials.getByRole('button', { name: 'Voltar' }));
    expect(credentials.queryByRole('alert')).toBeNull();
    expect(credentials.getByText('secret-1')).toBeVisible();
    await user.click(credentials.getByRole('button', { name: 'Fechar' }));
    await user.click(
      credentials.getByRole('button', { name: 'Sair sem copiar' }),
    );
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('should keep the form when the name is taken', async () => {
    openApplications('/new');
    await create('web');
    const form = await drawer('Nova aplicação');
    expect(await form.findByRole('alert')).toHaveTextContent(
      'Já existe uma aplicação ativa com esse nome.',
    );
    expect(form.getByLabelText('Nome')).toHaveValue('web');
    expect(bff.applications()).toHaveLength(2);
  });

  it('should ask to try again when the service is out', async () => {
    openApplications('/new');
    bff.answer('post', '/api/workspaces/:id/applications', 503);
    await create('fraud');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível concluir agora.',
    );
  });
});

describe('Existing application', () => {
  it('should renew the secret after the confirmation', async () => {
    openApplications();
    await userEvent.click(
      await screen.findByRole('link', { name: 'Renovar secret de web' }),
    );
    const confirmation = await drawer('Renovar o secret de web?');
    await userEvent.click(
      confirmation.getByRole('button', { name: 'Renovar secret' }),
    );
    expect(
      (await drawer('Credencial de web')).getByText('secret-2'),
    ).toBeVisible();
  });

  it('should revoke only after the confirmation', async () => {
    openApplications();
    const revoke = { name: 'Revogar web' };
    await userEvent.click(await screen.findByRole('link', revoke));
    await userEvent.click(
      (await drawer('Revogar web?')).getByRole('link', { name: 'Cancelar' }),
    );
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(bff.applications()).toHaveLength(2);

    await userEvent.click(screen.getByRole('link', revoke));
    await userEvent.click(
      (await drawer('Revogar web?')).getByRole('button', {
        name: 'Revogar aplicação',
      }),
    );
    await waitFor(() => expect(screen.queryByText('web')).toBeNull());
    expect(screen.getByRole('main')).toHaveFocus();
    expect(bff.applications().map(({ name }) => name)).toEqual(['checkout']);
  });

  it('should tell when the application is gone', async () => {
    openApplications('/id-outra/revoke');
    expect(
      (await drawer('Aplicação não encontrada')).getByText(
        'Essa aplicação não existe mais.',
      ),
    ).toBeVisible();
  });
});
