import type { AuthUser, LandingData } from "../types/landing";

const API_BASE = "/api";
const TOKEN_STORAGE_KEY = "structtube_auth_token";

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

async function parseJson<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof data?.message === "string"
        ? data.message
        : "Something went wrong. Please try again.";
    throw new Error(message);
  }
  return data as T;
}

export async function fetchLandingData(): Promise<LandingData> {
  const res = await fetch(`${API_BASE}/landing`);
  return parseJson<LandingData>(res);
}

export async function submitLecturePreview(url: string) {
  const res = await fetch(`${API_BASE}/lectures/preview`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  return parseJson<{
    message: string;
    lecture: {
      id?: string;
      _id?: string;
      url: string;
      chaptersCount: number;
      estimatedDuration: string;
    };
  }>(res);
}

export async function registerAccount(payload: {
  name: string;
  email: string;
  password: string;
}) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{
    message: string;
    user: AuthUser;
    token?: string;
  }>(res);
  if (data.token) setAuthToken(data.token);
  return data;
}

export async function loginAccount(payload: {
  email: string;
  password: string;
}) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{
    message: string;
    user: AuthUser;
    token?: string;
  }>(res);
  if (data.token) setAuthToken(data.token);
  return data;
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const token = getAuthToken();
  if (!token) return null;

  const res = await fetch(`${API_BASE}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 401) {
    setAuthToken(null);
    return null;
  }
  const data = await parseJson<{ user: AuthUser }>(res);
  return data.user;
}
