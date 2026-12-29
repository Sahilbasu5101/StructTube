import type { AuthUser, LandingData } from "../types/landing";

const API_BASE = "/api";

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
  return parseJson<{ message: string; user: AuthUser }>(res);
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
  return parseJson<{ message: string; user: AuthUser }>(res);
}
