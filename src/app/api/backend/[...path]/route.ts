import { NextRequest, NextResponse } from "next/server";
import {
  getAuthenticationConfiguration,
  getBackendConfiguration,
  ServerConfigurationError,
} from "@/lib/server/backend-config";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/server/session";

const MAX_REQUEST_BYTES = 64 * 1024;

interface RouteContext {
  params: Promise<{ path: string[] }>;
}

const allowedRoutes: Array<{ methods: string[]; pattern: RegExp }> = [
  { methods: ["GET", "POST"], pattern: /^api\/v1\/devices$/ },
  {
    methods: ["GET", "PATCH", "DELETE"],
    pattern: /^api\/v1\/devices\/[A-Za-z0-9._-]+$/,
  },
  {
    methods: ["POST"],
    pattern: /^api\/v1\/devices\/[A-Za-z0-9._-]+\/rotate-api-key$/,
  },
  { methods: ["GET"], pattern: /^api\/v1\/measurements$/ },
  { methods: ["GET"], pattern: /^api\/v1\/measurements\/aggregates$/ },
  {
    methods: ["GET"],
    pattern: /^api\/v1\/measurements\/[0-9a-fA-F-]{36}$/,
  },
  { methods: ["GET"], pattern: /^api\/v1\/dashboard\/summary$/ },
  { methods: ["GET"], pattern: /^api\/v1\/health(?:\/database)?$/ },
];

export function isAllowedBackendRoute(method: string, path: string): boolean {
  return allowedRoutes.some((route) => route.methods.includes(method) && route.pattern.test(path));
}

function jsonError(detail: string, status: number) {
  return NextResponse.json({ detail }, { status });
}

async function proxy(request: NextRequest, context: RouteContext) {
  try {
    const authentication = getAuthenticationConfiguration();
    const session = verifySessionToken(
      request.cookies.get(SESSION_COOKIE_NAME)?.value,
      authentication.sessionSecret,
    );

    if (!session) return jsonError("Sessão inválida.", 401);

    const { path: segments } = await context.params;
    const path = segments.join("/");

    if (!isAllowedBackendRoute(request.method, path)) {
      return jsonError("Operação não permitida pelo BFF.", 404);
    }

    const contentLength = Number(request.headers.get("content-length") ?? 0);
    if (contentLength > MAX_REQUEST_BYTES) {
      return jsonError("Corpo da requisição excede o limite permitido.", 413);
    }

    const backend = getBackendConfiguration();
    const encodedPath = segments.map(encodeURIComponent).join("/");
    const url = new URL(`${encodedPath}${request.nextUrl.search}`, `${backend.apiUrl}/`);
    const hasBody = ["POST", "PATCH"].includes(request.method);
    const body = hasBody ? await request.text() : undefined;
    const response = await fetch(url, {
      method: request.method,
      body,
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(15_000),
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "X-Admin-Key": backend.adminApiKey,
      },
    });

    if (response.status === 401) {
      return jsonError("Falha de autenticação entre o BFF e a API.", 502);
    }

    return new NextResponse(await response.arrayBuffer(), {
      status: response.status,
      headers: {
        "Cache-Control": "no-store",
        "Content-Type": response.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (error) {
    const detail =
      error instanceof ServerConfigurationError
        ? error.message
        : "A API de energia está indisponível.";
    return jsonError(detail, 503);
  }
}

export const GET = proxy;
export const POST = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
