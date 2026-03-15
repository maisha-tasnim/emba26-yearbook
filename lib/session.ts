import { createHash } from "crypto";
import { cookies } from "next/headers";

const SECRET = process.env.APP_SECRET ?? "dev-secret-change-me";
const CLASS_PASSWORD = process.env.CLASS_PASSWORD ?? "cbs2026";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "admin2026";

export const VOTER_COOKIE = "sv-voter";
export const VOTER_TOKEN_COOKIE = "sv-token";
export const ADMIN_COOKIE = "sv-admin";
export const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function sign(value: string): string {
  return createHash("sha256").update(value + SECRET).digest("hex");
}

export function checkClassPassword(password: string): boolean {
  return password === CLASS_PASSWORD;
}

export function checkAdminPassword(password: string): boolean {
  return password === ADMIN_PASSWORD;
}

/** Read the current voter session from cookies (server-side). */
export function getVoterSession(): { voterName: string } | null {
  const store = cookies();
  const name = store.get(VOTER_COOKIE)?.value;
  const token = store.get(VOTER_TOKEN_COOKIE)?.value;
  if (!name || !token) return null;
  if (token !== sign(name + CLASS_PASSWORD)) return null;
  return { voterName: name };
}

/** Read the current admin session from cookies (server-side). */
export function getAdminSession(): boolean {
  const store = cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  return token === sign("admin" + ADMIN_PASSWORD);
}

/** Generate the token for a given voter name. */
export function makeVoterToken(name: string): string {
  return sign(name + CLASS_PASSWORD);
}

/** Generate the admin token. */
export function makeAdminToken(): string {
  return sign("admin" + ADMIN_PASSWORD);
}
