import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE_NAME = "wtgg_admin_session";
const SESSION_HOURS = 12;

function getAdminSecret(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  return password && password.length >= 8 ? password : null;
}

export function isAdminConfigured(): boolean {
  return getAdminSecret() !== null;
}

export function verifyAdminPassword(candidate: string): boolean {
  const password = getAdminSecret();
  if (!password) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(password);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function createSessionToken(): string | null {
  const secret = getAdminSecret();
  if (!secret) return null;
  const expiresAt = Date.now() + SESSION_HOURS * 60 * 60 * 1000;
  const signature = createHmac("sha256", secret).update(String(expiresAt)).digest("hex");
  return `${expiresAt}.${signature}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  const secret = getAdminSecret();
  if (!secret || !token) return false;
  const [expiresRaw, signature] = token.split(".");
  const expiresAt = Number(expiresRaw);
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now() || !signature) return false;
  const expected = createHmac("sha256", secret).update(String(expiresAt)).digest("hex");
  const a = Buffer.from(signature, "hex");
  const b = Buffer.from(expected, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

export const ADMIN_COOKIE_NAME = COOKIE_NAME;
export const ADMIN_SESSION_SECONDS = SESSION_HOURS * 60 * 60;
