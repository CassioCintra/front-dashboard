import { useEffect } from 'react';
import {
  Outlet,
  useFetcher,
  useLoaderData,
  useRevalidator,
} from 'react-router';
import type { Invite } from '../../api/invites';
import { Button, ButtonLink } from '../../components/Button';
import { TrashIcon } from '../../components/icons';
import type { Refusal } from '../../forms/refusal';
import { RoleBadge } from '../workspaces/RoleBadge';
import { useOpenWorkspace } from '../workspace/workspace.route';
import { describeExpiration, hasExpired } from './expiration';
import { invitePath, invitesPath } from './paths';
import styles from '../settings/Card.module.css';

export const SENDING_REFRESH_MS = 5000;

export function InvitesPage() {
  const { workspace } = useOpenWorkspace();
  const invites = useLoaderData<Invite[] | null>();
  useRefreshWhileSending(invites);
  return (
    <>
      <section className={styles.card} aria-labelledby="invites-title">
        <header className={styles.head}>
          <h2 id="invites-title">Convites</h2>
          <p>{describe(invites?.length)}</p>
        </header>
        {invites && (
          <div className={styles.toolbar}>
            <ButtonLink compact to={`${invitesPath(workspace.id)}/new`}>
              Convidar
            </ButtonLink>
          </div>
        )}
        {invites && invites.length > 0 && (
          <ul className={styles.list}>
            {invites.map((invite) => (
              <InviteRow key={invite.id} invite={invite} />
            ))}
          </ul>
        )}
        {invites?.length === 0 && (
          <p className={styles.empty}>Nenhum convite aguardando aceite.</p>
        )}
      </section>
      {invites && <Outlet />}
    </>
  );
}

function InviteRow({ invite }: { invite: Invite }) {
  const { workspace } = useOpenWorkspace();
  const resend = useFetcher<Refusal | null>();
  const revoke = useFetcher<Refusal | null>();
  const path = invitePath(workspace.id, invite.id);
  const busy = resend.state !== 'idle' || revoke.state !== 'idle';
  const refusal = busy ? null : (resend.data ?? revoke.data);
  const expired = hasExpired(invite.expiresAt);
  return (
    <li className={styles.row}>
      <span className={styles.who}>
        <strong>{invite.email}</strong>
        {invite.invitedBy && (
          <span className={styles.note}>convite de {invite.invitedBy}</span>
        )}
        <EmailStatus invite={invite} />
      </span>
      <span className={styles.role}>
        <RoleBadge role={invite.role} />
      </span>
      <span
        className={expired ? `${styles.when} ${styles.expired}` : styles.when}
      >
        {describeExpiration(invite.expiresAt)}
      </span>
      <Button
        type="button"
        compact
        variant="secondary"
        disabled={busy}
        onClick={() =>
          void resend.submit({}, { method: 'post', action: `${path}/resend` })
        }
      >
        {resend.state !== 'idle' ? 'Reenviando…' : 'Reenviar'}
      </Button>
      <button
        type="button"
        className={styles.icon}
        aria-label={`Revogar o convite de ${invite.email}`}
        disabled={busy}
        onClick={() =>
          void revoke.submit({}, { method: 'post', action: `${path}/revoke` })
        }
      >
        <TrashIcon />
      </button>
      {refusal && (
        <p role="alert" className={styles.refusal}>
          {refusal.message}
        </p>
      )}
    </li>
  );
}

function EmailStatus({ invite }: { invite: Invite }) {
  if (invite.emailStatus === 'FAILED') {
    return (
      <span className={styles.failed}>
        Falha no envio: {describeFailure(invite)}. Reenviar tenta de novo.
      </span>
    );
  }
  return (
    <span className={styles.note}>
      {invite.emailStatus === 'SENDING'
        ? 'Enviando o e-mail…'
        : 'E-mail enviado'}
    </span>
  );
}

function describeFailure(invite: Invite): string {
  return invite.emailFailure === 'REJECTED'
    ? 'o provedor recusou o endereço'
    : 'o provedor não respondeu';
}

function useRefreshWhileSending(invites: Invite[] | null) {
  const { revalidate } = useRevalidator();
  const sending =
    invites?.some(({ emailStatus }) => emailStatus === 'SENDING') ?? false;
  useEffect(() => {
    if (!sending) return;
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') void revalidate();
    }, SENDING_REFRESH_MS);
    return () => clearInterval(timer);
  }, [sending, revalidate]);
}

function describe(count: number | undefined): string {
  if (count === undefined) {
    return 'Só quem é ADMIN pode ver os convites. Peça a um ADMIN do workspace para mudar o seu papel.';
  }
  const validity = 'ada link vale 3 dias, e reenviar renova o prazo.';
  if (count === 0) return `C${validity}`;
  return count === 1
    ? `1 convite aguardando aceite · c${validity}`
    : `${count} convites aguardando aceite · c${validity}`;
}
