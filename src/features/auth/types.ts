export type UserRole = "owner" | "manager" | "analyst";

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  expiresAt: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}
