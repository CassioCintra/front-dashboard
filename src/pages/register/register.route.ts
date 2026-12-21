import { type ActionFunctionArgs, redirect } from 'react-router';
import { hasStatus } from '../../api/http';
import { currentSession, login, register } from '../../api/session';
import { fieldsOf, type Refusal, tooManyAttempts } from '../../forms/refusal';
import { afterLogin, pendingInvite } from '../invite/pending-invite';

const CONFLICTS: Record<string, string> = {
  'The username is already in use.': 'Esse nome de usuário já está em uso.',
  'The email is already in use.': 'Esse e-mail já está em uso.',
};

export interface RegisterForm {
  invitedEmail: string | null;
}

export async function registerLoader(): Promise<RegisterForm | Response> {
  if (await currentSession()) return redirect('/');
  const invite = pendingInvite();
  return {
    invitedEmail: invite?.acceptAfterLogin ? (invite.email ?? null) : null,
  };
}

export async function registerAction({
  request,
}: ActionFunctionArgs): Promise<Response | Refusal> {
  const { fullName, username, email, password } = await fieldsOf(request);
  try {
    await register({ fullName, username, email, password });
  } catch (error) {
    return { message: reasonOf(error) };
  }
  try {
    await login(username, password);
    return redirect(afterLogin());
  } catch {
    return redirect('/login');
  }
}

function reasonOf(error: unknown): string {
  if (hasStatus(error, 409)) {
    return (
      CONFLICTS[error.detail ?? ''] ??
      'Esse nome de usuário ou e-mail já está em uso.'
    );
  }
  if (hasStatus(error, 400)) {
    return 'Confira os dados. A senha pode ter até 72 caracteres, e letras com acento contam em dobro.';
  }
  if (hasStatus(error, 429)) return tooManyAttempts(error);
  return 'Não foi possível criar a conta agora. Tente de novo em instantes.';
}
