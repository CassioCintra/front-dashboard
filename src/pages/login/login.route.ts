import { type ActionFunctionArgs, redirect } from 'react-router';
import { hasStatus } from '../../api/http';
import { currentSession, login } from '../../api/session';
import { fieldsOf, type Refusal, tooManyAttempts } from '../../forms/refusal';
import { afterLogin } from '../invite/pending-invite';

export async function guestLoader(): Promise<Response | null> {
  return (await currentSession()) ? redirect('/') : null;
}

export async function loginAction({
  request,
}: ActionFunctionArgs): Promise<Response | Refusal> {
  const { username, password } = await fieldsOf(request);
  try {
    await login(username, password);
    return redirect(afterLogin());
  } catch (error) {
    return { message: reasonOf(error) };
  }
}

function reasonOf(error: unknown): string {
  if (hasStatus(error, 400, 401)) return 'Usuário ou senha incorretos.';
  if (hasStatus(error, 429)) return tooManyAttempts(error);
  return 'Não foi possível entrar agora. Tente de novo em instantes.';
}
