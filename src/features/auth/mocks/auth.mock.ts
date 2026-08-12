import type { LoginCredentials, UserSession } from "../types";

type DemoUser = {
  password: string;
  session: Omit<UserSession, "expiresAt">;
};

const demoUsers: Record<string, DemoUser> = {
  "gestor@energialab.com": {
    password: "energia2026",
    session: {
      id: "usr-owner",
      name: "Gestor EnergiaLab",
      email: "gestor@energialab.com",
      role: "owner",
    },
  },
  "analista@energialab.com": {
    password: "analise2026",
    session: {
      id: "usr-analyst",
      name: "Analista de Energia",
      email: "analista@energialab.com",
      role: "analyst",
    },
  },
};

export async function authenticateMock(credentials: LoginCredentials): Promise<UserSession> {
  await new Promise((resolve) => setTimeout(resolve, 450));
  const user = demoUsers[credentials.email.toLowerCase()];

  if (!user || user.password !== credentials.password) {
    throw new Error("E-mail ou senha inválidos.");
  }

  return { ...user.session, expiresAt: Date.now() + 8 * 60 * 60 * 1000 };
}
