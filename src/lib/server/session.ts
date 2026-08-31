import { createHmac, timingSafeEqual } from "node:crypto";
import type { UserSession } from "@/features/auth/types";

export const SESSION_COOKIE_NAME = "energialab.session";
export const SESSION_DURATION_SECONDS = 8 * 60 * 60;

function encode(value: string): string {
  return Buffer.from(value, "utf8").toString("base64url");
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createSessionToken(session: UserSession, secret: string): string {
  const payload = encode(JSON.stringify(session));
  return `${payload}.${sign(payload, secret)}`;
}

function isUserSession(value: unknown): value is UserSession {
  if (!value || typeof value !== "object") return false;
  const session = value as Partial<UserSession>;

  return (
    typeof session.id === "string" &&
    typeof session.name === "string" &&
    typeof session.email === "string" &&
    ["owner", "manager", "analyst"].includes(session.role ?? "") &&
    typeof session.expiresAt === "number"
  );
}

export function verifySessionToken(token: string | undefined, secret: string): UserSession | null {
  if (!token) return null;
  const [payload, signature, extra] = token.split(".");

  if (!payload || !signature || extra) return null;

  const expected = Buffer.from(sign(payload, secret));
  const received = Buffer.from(signature);

  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));

    if (!isUserSession(parsed) || parsed.expiresAt <= Date.now()) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function secureTextEqual(left: string, right: string): boolean {
  const leftDigest = createHmac("sha256", "energialab-auth").update(left).digest();
  const rightDigest = createHmac("sha256", "energialab-auth").update(right).digest();

  return timingSafeEqual(leftDigest, rightDigest);
}
