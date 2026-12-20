import { redirect } from 'react-router';
import { currentSession, logout } from '../api/session';

export async function logoutAction(): Promise<Response> {
  const session = await currentSession();
  if (session) await logout(session.csrfToken);
  return redirect('/login');
}
