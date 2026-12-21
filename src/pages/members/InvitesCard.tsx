import { useEffect } from 'react';
import { useFetcher, useRevalidator } from 'react-router';
import type { Invite } from '../../api/invites';
import { Button } from '../../components/Button';
import { TrashIcon } from '../../components/icons';
import type { Refusal } from '../../forms/refusal';
import { RoleBadge } from '../workspaces/RoleBadge';
import { useOpenWorkspace } from '../workspace/workspace.route';
import { describeExpiration, hasExpired } from './expiration';
import { invitePath } from './paths';
import styles from './Card.module.css';

export const SENDING_REFRESH_MS = 5000;

export function InvitesCard({ invites }: { invites: Invite[] }) {
  useRefreshWhileSending(invites);
  return (
    <section className={styles.card} aria-labelledby="invites-title">
      <header className={styles.head}>
        <h2 id="invites-title">Convites pendentes</h2>
        <p>
          {describeCount(invites.length)} · cada link vale 3 dias, e reenviar
          renova o prazo.
        </p>
      </header>
      {invites.length > 0 ? (
        <ul className={styles.list}>
          {invites.map((invite) => (
            <InviteRow key={invite.id} invite={invite} />
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>Nenhum convite aguardando aceite.</p>
      )}
    </section>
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

function useRefreshWhileSending(invites: Invite[]) {
  const { revalidate } = useRevalidator();
  const sending = invites.some(({ emailStatus }) => emailStatus === 'SENDING');
  useEffect(() => {
    if (!sending) return;
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') void revalidate();
    }, SENDING_REFRESH_MS);
    return () => clearInterval(timer);
  }, [sending, revalidate]);
}

function describeCount(count: number): string {
  if (count === 0) return 'Nenhum convite aguardando aceite';
  return count === 1
    ? '1 convite aguardando aceite'
    : `${count} convites aguardando aceite`;
}
