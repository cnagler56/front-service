/**
 * API client for the NFL Playoffs section. Kept separate from src/lib/api.ts
 * on purpose: this section has its own players and its own session cookie
 * (nfl_session, scoped to /playoffs on the backend), and it should be easy to
 * lift into its own site later.
 */
const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8081';

export interface Player {
  id: number;
  displayName: string;
  email: string;
}

export interface SignUpBody {
  email: string;
  displayName: string;
  password: string;
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}/playoffs${path}`, {
    ...init,
    credentials: 'include',
    headers: init.body ? { 'Content-Type': 'application/json' } : undefined,
  });
  if (!res.ok) {
    let msg = `${res.status} ${res.statusText}`;
    try {
      const j = await res.json();
      if (j?.message) msg = j.message;
    } catch { /* no JSON body */ }
    throw new Error(msg);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const playoffsApi = {
  me: () => call<Player>('/auth/me'),
  login: (email: string, password: string) =>
    call<Player>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (body: SignUpBody) =>
    call<Player>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => call<void>('/auth/logout', { method: 'POST' }),
};
