import {
  Form,
  useActionData,
  useLoaderData,
  useNavigation,
} from 'react-router';
import { AccessLayout } from '../../components/AccessLayout';
import { Button, ButtonLink } from '../../components/Button';
import { CloseIcon } from '../../components/icons';
import { initialsOf } from '../../text/initials';
import { timeLeft } from '../members/expiration';
import { type InviteView, sameEmail } from './invite.route';
import styles from './InvitePage.module.css';

const day = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' });

export function InvitePage() {
  const answer = useActionData<InviteView>();
  const loaded = useLoaderData<InviteView>();
  const view = answer ?? loaded;
  if (view.kind === 'open') return <OpenInvite view={view} />;
  return <ClosedInvite view={view} />;
}

function OpenInvite({ view }: { view: Extract<InviteView, { kind: 'open' }> }) {
  const { invite, user, refusal } = view;
  const busy = useNavigation().state !== 'idle';
  const otherAccount = user && !sameEmail(user, invite);
  return (
    <AccessLayout
      wide
      badge={
        <p className={styles.inviter}>
          <span className={styles.avatar} aria-hidden="true">
            {initialsOf(invite.invitedBy ?? '?') || '?'}
          </span>
          {invite.invitedBy
            ? `${invite.invitedBy} convidou você`
            : 'Você foi convidado'}
        </p>
      }
      title={`Entrar no workspace ${invite.workspaceName}`}
      description="Ao aceitar, você passa a ver e alterar as flags deste workspace conforme o seu papel."
      footer={
        user && (
          <>
            <span>Entrando como {user.email}</span>
            <Form method="post">
              <button
                type="submit"
                name="intent"
                value="login"
                className={styles.link}
              >
                Não é você?
              </button>
            </Form>
          </>
        )
      }
    >
      <dl className={styles.facts}>
        <div>
          <dt>Papel</dt>
          <dd>{roleOf(invite.role)}</dd>
        </div>
        <div>
          <dt>Workspace</dt>
          <dd>{invite.workspaceName}</dd>
        </div>
        <div>
          <dt>Expira</dt>
          <dd>{timeLeft(invite.expiresAt)}</dd>
        </div>
      </dl>
      {otherAccount && (
        <p role="alert" className={styles.refusal}>
          Este convite é para {invite.email}. Entre com a conta desse e-mail
          para aceitar.
        </p>
      )}
      {refusal && !busy && !otherAccount && (
        <p role="alert" className={styles.refusal}>
          {refusal}
        </p>
      )}
      <Form method="post" className={styles.actions}>
        {!user && (
          <>
            <Button name="intent" value="login" disabled={busy}>
              Entrar e aceitar
            </Button>
            <Button
              name="intent"
              value="register"
              variant="secondary"
              disabled={busy}
            >
              Criar conta e aceitar
            </Button>
          </>
        )}
        {user && !otherAccount && (
          <Button name="intent" value="accept" disabled={busy}>
            {busy ? 'Aceitando…' : 'Aceitar convite'}
          </Button>
        )}
        {otherAccount && (
          <Button name="intent" value="login" disabled={busy}>
            Entrar com outra conta
          </Button>
        )}
      </Form>
    </AccessLayout>
  );
}

function ClosedInvite({
  view,
}: {
  view: Exclude<InviteView, { kind: 'open' }>;
}) {
  const expired = view.kind === 'expired';
  return (
    <AccessLayout
      badge={
        <span className={styles.badge} aria-hidden="true">
          <CloseIcon />
        </span>
      }
      title={expired ? 'Este convite expirou' : 'Este convite não vale mais'}
      description={
        expired
          ? `O link de convite para ${view.invite.workspaceName} venceu em ${day.format(new Date(view.invite.expiresAt))}. Peça a um admin do workspace para reenviar o convite.`
          : 'O link já foi usado ou o convite foi revogado. Se ainda precisa de acesso, peça um convite novo a um admin do workspace.'
      }
    >
      <div className={styles.actions}>
        {view.user ? (
          <>
            <ButtonLink to="/">Ir para meus workspaces</ButtonLink>
            <Form method="post" action="/logout" className={styles.actions}>
              <Button variant="secondary">Sair</Button>
            </Form>
          </>
        ) : (
          <ButtonLink to="/login">Entrar</ButtonLink>
        )}
      </div>
    </AccessLayout>
  );
}

function roleOf(role: string): string {
  return role.charAt(0) + role.slice(1).toLowerCase();
}
