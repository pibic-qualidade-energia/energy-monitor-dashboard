import { NextRequest, NextResponse } from "next/server";
import {
  getAuthenticationConfiguration,
  ServerConfigurationError,
} from "@/lib/server/backend-config";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/server/session";

export async function GET(request: NextRequest) {
  try {
    const { sessionSecret } = getAuthenticationConfiguration();
    const session = verifySessionToken(
      request.cookies.get(SESSION_COOKIE_NAME)?.value,
      sessionSecret,
    );

    if (!session) {
      return NextResponse.json({ detail: "Sessão inválida." }, { status: 401 });
    }

    return NextResponse.json(session);
  } catch (error) {
    const detail =
      error instanceof ServerConfigurationError
        ? error.message
        : "Não foi possível verificar a sessão.";
    return NextResponse.json({ detail }, { status: 503 });
  }
}
