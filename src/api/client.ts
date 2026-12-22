import { NativeModules, Platform } from 'react-native';

/**
 * Where the Sikkhabroti backend lives.
 * 1. EXPO_PUBLIC_API_URL, if set (put it in Sikabroti/.env, e.g. EXPO_PUBLIC_API_URL=https://api.example.com).
 * 2. In development: the same computer that serves the app (Expo dev server), port 4000.
 *    That works on web, emulators and a real phone with Expo Go on the same Wi-Fi.
 */
function resolveApiUrl() {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, '');
  if (Platform.OS === 'web' && typeof window !== 'undefined') return `${window.location.protocol}//${window.location.hostname}:4000`;
  // e.g. "http://192.168.0.100:8081/index.bundle?platform=android" → 192.168.0.100
  const scriptURL: string | undefined = NativeModules.SourceCode?.scriptURL;
  const host = scriptURL?.match(/^\w+:\/\/([^/:]+)/)?.[1];
  if (host && host !== 'localhost' && host !== '127.0.0.1') return `http://${host}:4000`;
  return Platform.OS === 'android' ? 'http://10.0.2.2:4000' : 'http://localhost:4000';
}

export const API_URL = resolveApiUrl();

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: Record<string, string>,
  ) {
    super(message);
  }
}

let authToken: string | null = null;
/** Set by AuthContext after login / on startup; sent with every request. */
export const setAuthToken = (token: string | null) => {
  authToken = token;
};

/** Calls the backend. Throws ApiError (status 0 = network problem / server not reachable). */
export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api${path}`, {
      method: init.method ?? 'GET',
      headers: {
        Accept: 'application/json',
        ...(init.body !== undefined && { 'Content-Type': 'application/json' }),
        ...(authToken && { Authorization: `Bearer ${authToken}` }),
      },
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    });
  } catch {
    throw new ApiError(0, `Can't reach the server (${API_URL})`);
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error ?? `Request failed (${res.status})`, data.details);
  return data as T;
}
