import {
  test as base,
  expect,
  type APIRequestContext,
  type Page,
} from '@playwright/test';
import type { Application } from '../../src/api/applications';
import type { AuditEvent } from '../../src/api/audit';
import type { Flag } from '../../src/api/flags';
import type { Invite, ReceivedInvite } from '../../src/api/invites';
import type { Member } from '../../src/api/members';
import type { Workspace } from '../../src/api/workspaces';
import { FAKE_BFF_URL } from './ports';

interface FakeState {
  signedIn: boolean;
  workspaces: Workspace[];
  flags: Flag[];
  members: Member[];
  invites: Invite[];
  applications: Application[];
  auditEvents: AuditEvent[];
}

class FakeBff {
  constructor(private readonly request: APIRequestContext) {}

  async state(): Promise<FakeState> {
    return (await (await this.call('state', 'GET')).json()) as FakeState;
  }

  async seed(changes: Partial<FakeState>): Promise<void> {
    await this.call('state', 'POST', changes);
  }

  async reset(): Promise<void> {
    await this.call('reset');
  }

  async receiveInvite(changes: Partial<ReceivedInvite> = {}): Promise<void> {
    await this.call('invite', 'POST', changes);
  }

  async expireSession(): Promise<void> {
    await this.call('session/expire');
  }

  private async call(path: string, method = 'POST', data?: object) {
    const response = await this.request.fetch(
      `${FAKE_BFF_URL}/__fake/${path}`,
      { method, data },
    );
    expect(response.ok()).toBe(true);
    return response;
  }
}

export const CREDENTIALS = { username: 'ana', password: 'password-123' };

export async function logIn(page: Page, { username, password } = CREDENTIALS) {
  await page.goto('/login');
  await page.getByLabel('E-mail ou nome de usuário').fill(username);
  await page.getByLabel('Senha').fill(password);
  const answer = page.waitForResponse('**/auth/login');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await answer;
}

export const test = base.extend<{ bff: FakeBff }>({
  bff: [
    async ({ request }, use) => {
      const bff = new FakeBff(request);
      await bff.reset();
      await use(bff);
    },
    { auto: true },
  ],
});

export { expect };
