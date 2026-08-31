import { NextRequest, NextResponse } from "next/server";
import type { LoginCredentials, UserSession } from "@/features/auth/types";
import {
  getAuthenticationConfiguration,
  ServerConfigurationError,
} from "@/lib/server/backend-config";
import {
  createSessionToken,
  secureTextEqual,
  SESSION_COOKIE_NAME,
  SESSION_DURATION_SECONDS,
} from "@/lib/server/session";

function isLoginCredentials(value: unknown): value is LoginCredentials {
  if (!value || typeof value !== "object") return false;
  const credentials = value as Partial<LoginCredentials>;

  return typeof credentials.email === "string" && typeof credentials.password === "string";
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    if (!isLoginCredentials(body)) {
      return NextResponse.json({ detail: "Informe e-mail e senha." }, { status: 422 });
    }

    const configuration = getAuthenticationConfiguration();
    const validEmail = secureTextEqual(body.email.trim().toLowerCase(), configuration.email);
    const validPassword = secureTextEqual(body.password, configuration.password);

    if (!validEmail || !validPassword) {
      return NextResponse.json({ detail: "E-mail ou senha inválidos." }, { status: 401 });
    }

    const session: UserSession = {
      id: "configured-user",
      name: configuration.name,
      email: configuration.email,
      role: "owner",
      expiresAt: Date.now() + SESSION_DURATION_SECONDS * 1000,
    };
    const response = NextResponse.json(session);

    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: createSessionToken(session, configuration.sessionSecret),
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_DURATION_SECONDS,
    });

    return response;
  } catch (error) {
    const detail =
      error instanceof ServerConfigurationError
        ? error.message
        : "Não foi possível iniciar a sessão.";
    const status = error instanceof ServerConfigurationError ? 503 : 400;
    return NextResponse.json({ detail }, { status });
  }
}
