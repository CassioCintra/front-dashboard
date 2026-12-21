const KEY = 'switchboard.invite';

export interface PendingInvite {
  token: string;
  email?: string;
  acceptAfterLogin?: boolean;
}

export function pendingInvite(): PendingInvite | null {
  try {
    return JSON.parse(
      sessionStorage.getItem(KEY) ?? 'null',
    ) as PendingInvite | null;
  } catch {
    return null;
  }
}

export function keepInvite(invite: PendingInvite): void {
  sessionStorage.setItem(KEY, JSON.stringify(invite));
}

export function forgetInvite(): void {
  sessionStorage.removeItem(KEY);
}

export function afterLogin(): string {
  return pendingInvite()?.acceptAfterLogin ? '/invites' : '/';
}
