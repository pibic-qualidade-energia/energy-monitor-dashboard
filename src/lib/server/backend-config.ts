const DEFAULT_BACKEND_API_URL = "http://localhost:8000";

export class ServerConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ServerConfigurationError";
  }
}

export function resolveBackendApiUrl(value?: string): string {
  const candidate = value?.trim() || DEFAULT_BACKEND_API_URL;
  let url: URL;

  try {
    url = new URL(candidate);
  } catch {
    throw new ServerConfigurationError("BACKEND_API_URL deve ser uma URL absoluta.");
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new ServerConfigurationError("BACKEND_API_URL deve usar HTTP ou HTTPS.");
  }

  return url.toString().replace(/\/$/, "");
}

function requireServerValue(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new ServerConfigurationError(`A variável de servidor ${name} não foi configurada.`);
  }

  return value;
}

export function getBackendConfiguration() {
  return {
    apiUrl: resolveBackendApiUrl(process.env.BACKEND_API_URL),
    adminApiKey: requireServerValue("BACKEND_ADMIN_API_KEY"),
  };
}

export function getAuthenticationConfiguration() {
  const sessionSecret = requireServerValue("AUTH_SESSION_SECRET");

  if (sessionSecret.length < 32) {
    throw new ServerConfigurationError(
      "AUTH_SESSION_SECRET deve possuir pelo menos 32 caracteres.",
    );
  }

  return {
    email: requireServerValue("AUTH_USER_EMAIL").toLowerCase(),
    password: requireServerValue("AUTH_USER_PASSWORD"),
    name: process.env.AUTH_USER_NAME?.trim() || "Gestor EnergiaLab",
    sessionSecret,
  };
}
