import { request, RequestFailure } from './http';

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Session {
  user: User;
  csrfToken: string;
}

export async function currentSession(): Promise<Session | null> {
  try {
    const response = await request('/api/session');
    return (await response.json()) as Session;
  } catch (error) {
    if (error instanceof RequestFailure && error.status === 401) return null;
    throw error;
  }
}

export async function login(username: string, password: string): Promise<void> {
  await request('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
}

export async function logout(csrfToken: string): Promise<void> {
  await request('/auth/logout', {
    method: 'POST',
    headers: { 'X-CSRF-Token': csrfToken },
  });
}
