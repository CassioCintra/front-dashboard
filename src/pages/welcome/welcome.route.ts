import { redirect } from 'react-router';
import { currentSession, logout, type User } from '../../api/session';

export async function welcomeLoader(): Promise<Response | User> {
  const session = await currentSession();
  return session ? session.user : redirect('/login');
}

export async function logoutAction(): Promise<Response> {
  const session = await currentSession();
  if (session) await logout(session.csrfToken);
  return redirect('/login');
}
