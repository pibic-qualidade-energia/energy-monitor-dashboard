import { ApiError } from "@/lib/api/api-error";
import { authenticateMock } from "../mocks/auth.mock";
import type { LoginCredentials, UserSession } from "../types";

const SESSION_KEY = "energialab.session";

export interface AuthService {
  login(credentials: LoginCredentials): Promise<UserSession>;
  save(session: UserSession): void;
  current(): UserSession | null;
  logout(): void;
}

function saveSession(session: UserSession): void {
  if (typeof window !== "undefined") {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }
}

function getCurrentSession(): UserSession | null {
  if (typeof window === "undefined") {
    return null;
  }

  const rawSession = window.sessionStorage.getItem(SESSION_KEY);
  if (!rawSession) {
    return null;
  }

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

function clearSession(): void {
  if (typeof window !== "undefined") {
    window.sessionStorage.removeItem(SESSION_KEY);
  }
}

export const mockAuthService: AuthService = {
  login: authenticateMock,
  save: saveSession,
  current: getCurrentSession,
  logout: clearSession,
};

// A FastAPI anexada ainda não possui autenticação de usuários. Esta implementação
// explicita essa limitação sem inventar um endpoint nem enviar credenciais a uma
// rota administrativa. Ela só deverá ser ativada quando existir um BFF seguro.
export const remoteAuthService: AuthService = {
  async login() {
    throw new ApiError(
      "NOT_FOUND",
      "A API atual não oferece autenticação de usuários. Configure um BFF seguro antes de ativar o serviço remoto.",
    );
  },
  save: saveSession,
  current: getCurrentSession,
  logout: clearSession,
};
