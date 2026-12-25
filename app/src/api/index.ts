const API_URL = process.env.EXPO_PUBLIC_API_URL ?? '';

export const NETWORK_ERROR_MESSAGE = '無法連線到伺服器，請稍後再試';
const UNKNOWN_ERROR_MESSAGE = '發生未知錯誤，請稍後再試';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResult {
  userId: number;
  token: string;
  expire: number;
}

export interface Member {
  id: string;
  username: string;
  nickname: string;
}

interface Envelope<T> {
  code: number;
  msg?: string;
  data?: T;
}

async function request<T>(
  path: string,
  options: { method: 'GET' | 'POST'; token?: string; body?: unknown },
): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiError(NETWORK_ERROR_MESSAGE, 0);
  }

  const envelope: Envelope<T> | null = await response.json().catch(() => null);
  if (!response.ok || !envelope || envelope.code !== 0) {
    throw new ApiError(envelope?.msg || UNKNOWN_ERROR_MESSAGE, response.status);
  }
  return envelope.data as T;
}

export const login = (credentials: LoginCredentials) =>
  request<LoginResult>('/app/auth/login', { method: 'POST', body: credentials });

export const logout = (token: string) =>
  request<void>('/app/auth/logout', { method: 'POST', token });

export const fetchMember = (token: string) =>
  request<Member>('/app/member/me', { method: 'GET', token });
