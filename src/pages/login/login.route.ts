import { type ActionFunctionArgs, redirect } from 'react-router';
import { RequestFailure } from '../../api/http';
import { currentSession, login } from '../../api/session';

export interface LoginRefusal {
  message: string;
}

export async function loginLoader(): Promise<Response | null> {
  return (await currentSession()) ? redirect('/') : null;
}

export async function loginAction({
  request,
}: ActionFunctionArgs): Promise<Response | LoginRefusal> {
  const { username, password } = Object.fromEntries(
    await request.formData(),
  ) as Record<string, string>;
  try {
    await login(username, password);
    return redirect('/');
  } catch (error) {
    return { message: reasonOf(error) };
  }
}

function reasonOf(error: unknown): string {
  if (error instanceof RequestFailure) {
    if (error.status === 400 || error.status === 401) {
      return 'Nome de usuário ou senha incorretos.';
    }
    if (error.status === 429) {
      const wait = error.retryAfterSeconds;
      return wait
        ? `Muitas tentativas. Tente de novo em ${wait} s.`
        : 'Muitas tentativas. Tente de novo em instantes.';
    }
  }
  return 'Não foi possível entrar agora. Tente de novo em instantes.';
}
