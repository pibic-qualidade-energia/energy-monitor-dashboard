"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { mockAuthService } from "../services/auth.service";
import type { LoginCredentials, UserSession } from "../types";

interface AuthContextValue {
  session: UserSession | null;
  ready: boolean;
  login(credentials: LoginCredentials): Promise<void>;
  logout(): void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// O mock é selecionado de forma explícita. A futura troca para autenticação real
// fica restrita a esta composição, sem alterar os componentes consumidores.
const authService = mockAuthService;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<UserSession | null>(null);
  const [ready, setReady] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setSession(authService.current());
      setReady(true);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const nextSession = await authService.login(credentials);
    authService.save(nextSession);
    setSession(nextSession);
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setSession(null);
    router.replace("/login");
  }, [router]);

  const value = useMemo(() => ({ session, ready, login, logout }), [session, ready, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider.");
  }

  return context;
}
