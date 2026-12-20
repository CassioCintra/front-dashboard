import { redirect } from 'react-router';
import { complete, hasStatus, json, request } from './http';

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Session {
  user: User;
  csrfToken: string;
}

export interface Registration {
  fullName: string;
  username: string;
  email: string;
  password: string;
}

export async function currentSession(): Promise<Session | null> {
  try {
    const response = await request('/api/session');
    return (await response.json()) as Session;
  } catch (error) {
    if (hasStatus(error, 401)) return null;
    throw error;
  }
}

export async function requireSession(): Promise<Session> {
  const session = await currentSession();
  if (!session) throw redirect('/login');
  return session;
}

export async function login(username: string, password: string): Promise<void> {
  await complete(request('/auth/login', json({ username, password })));
}

export async function register(registration: Registration): Promise<void> {
  await complete(request('/auth/register', json(registration)));
}

export async function logout(csrfToken: string): Promise<void> {
  await complete(
    request('/auth/logout', {
      method: 'POST',
      headers: { 'X-CSRF-Token': csrfToken },
    }),
  );
}
