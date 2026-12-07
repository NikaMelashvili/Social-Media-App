import Cookies from 'js-cookie';
import { jwtDecode } from 'jwt-decode';

const TOKEN_KEY = 'token';

type JwtPayload = {
  sub: string;
  username: string;
  exp?: number;
};

export type Session = {
  token: string;
  userId: string;
  username: string;
};

/** Returns the current session, or null if there is no valid, unexpired token. */
export function getSession(): Session | null {
  const token = Cookies.get(TOKEN_KEY);
  if (!token) return null;

  try {
    const payload = jwtDecode<JwtPayload>(token);
    if (payload.exp && payload.exp * 1000 <= Date.now()) {
      clearSession();
      return null;
    }
    return { token, userId: String(payload.sub), username: payload.username };
  } catch {
    clearSession();
    return null;
  }
}

export function saveSession(token: string) {
  Cookies.set(TOKEN_KEY, token, { path: '/', expires: 1, sameSite: 'lax' });
}

export function clearSession() {
  Cookies.remove(TOKEN_KEY, { path: '/' });
}
