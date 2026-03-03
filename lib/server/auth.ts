import { createHmac } from "node:crypto";
import users from "@/data/mock-users.json";
import { AuthUser } from "@/lib/types";

interface RawUser extends AuthUser {
  password: string;
}

export const AUTH_COOKIE_NAME = "gift_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8;

function getAuthSecret(): string {
  return process.env.AUTH_SECRET ?? "gift-city-mock-secret";
}

function encodePayload(payload: object): string {
  return Buffer.from(JSON.stringify(payload)).toString("base64url");
}

function decodePayload<T>(raw: string): T {
  return JSON.parse(Buffer.from(raw, "base64url").toString("utf-8")) as T;
}

function sign(value: string): string {
  return createHmac("sha256", getAuthSecret()).update(value).digest("base64url");
}

export function authenticateUser(email: string, password: string): AuthUser | null {
  const user = (users as RawUser[]).find(
    (candidate) => candidate.email.toLowerCase() === email.toLowerCase() && candidate.password === password,
  );

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export function createSessionToken(user: AuthUser): string {
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = encodePayload(payload);
  const signature = sign(encoded);
  return `${encoded}.${signature}`;
}

export function parseSessionToken(token: string | undefined): AuthUser | null {
  if (!token) {
    return null;
  }

  const [encodedPayload, signature] = token.split(".");
  if (!encodedPayload || !signature) {
    return null;
  }

  const expected = sign(encodedPayload);
  if (signature !== expected) {
    return null;
  }

  const payload = decodePayload<{ id: string; email: string; role: AuthUser["role"]; exp: number }>(encodedPayload);
  if (payload.exp < Math.floor(Date.now() / 1000)) {
    return null;
  }

  const user = (users as RawUser[]).find((candidate) => candidate.id === payload.id);
  if (!user) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export function authCookieOptions() {
  return {
    httpOnly: true,
    secure: false,
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}
