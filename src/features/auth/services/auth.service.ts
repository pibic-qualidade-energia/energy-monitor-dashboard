import { ApiError } from "@/lib/api/api-error";
import { authenticateMock } from "../mocks/auth.mock";
import type { LoginCredentials, UserSession } from "../types";

const SESSION_KEY = "energialab.session";

export interface AuthService {
  login(credentials: LoginCredentials): Promise<UserSession>;
  current(): Promise<UserSession | null>;
  logout(): Promise<void>;
}

function saveMockSession(session: UserSession): void {
  window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function getCurrentMockSession(): UserSession | null {
  const rawSession = window.sessionStorage.getItem(SESSION_KEY);
  if (!rawSession) return null;

  try {
    const session = JSON.parse(rawSession) as UserSession;

    if (session.expiresAt <= Date.now()) {
      window.sessionStorage.removeItem(SESSION_KEY);
      return null;
    }

    return session;
  } catch {
    window.sessionStorage.removeItem(SESSION_KEY);
    return null;
  }
}

async function readJson<T>(response: Response): Promise<T> {
  const body: unknown = await response.json().catch(() => undefined);

  if (!response.ok) {
    const detail =
      body && typeof body === "object" && "detail" in body
        ? String((body as { detail: unknown }).detail)
        : "Não foi possível concluir a autenticação.";
    throw new ApiError(
      response.status === 401 ? "UNAUTHORIZED" : "SERVER",
      detail,
      response.status,
      body,
    );
  }

  return body as T;
}

export const mockAuthService: AuthService = {
  async login(credentials) {
    const session = await authenticateMock(credentials);
    saveMockSession(session);
    return session;
  },
  async current() {
    return getCurrentMockSession();
  },
  async logout() {
    window.sessionStorage.removeItem(SESSION_KEY);
  },
};

export const remoteAuthService: AuthService = {
  async login(credentials) {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    return readJson<UserSession>(response);
  },
  async current() {
    const response = await fetch("/api/auth/session", {
      credentials: "same-origin",
      cache: "no-store",
    });

    if (response.status === 401) return null;
    return readJson<UserSession>(response);
  },
  async logout() {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
    });
  },
};
