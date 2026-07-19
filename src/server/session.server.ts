import { getRequestHeader, setResponseHeader } from "@tanstack/react-start/server";
import { sha256 } from "@oslojs/crypto/sha2";
import { encodeHexLowerCase, encodeBase32LowerCaseNoPadding } from "@oslojs/encoding";
import { prisma } from "./db.server";

const COOKIE_NAME = "hm_session";
const SESSION_TTL_DAYS = 30;

export function generateSessionToken(): string {
  const bytes = new Uint8Array(20);
  crypto.getRandomValues(bytes);
  return encodeBase32LowerCaseNoPadding(bytes);
}

function hashToken(token: string): string {
  return encodeHexLowerCase(sha256(new TextEncoder().encode(token)));
}

export async function createSession(userId: string): Promise<string> {
  const token = generateSessionToken();
  const id = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
  await prisma.session.create({ data: { id, userId, expiresAt } });
  return token;
}

export async function validateSessionToken(token: string) {
  const id = hashToken(token);
  const session = await prisma.session.findUnique({
    where: { id },
    include: { user: true },
  });
  if (!session) return null;
  if (session.expiresAt < new Date()) {
    await prisma.session.delete({ where: { id } }).catch(() => {});
    return null;
  }
  return session;
}

export async function invalidateSession(token: string): Promise<void> {
  const id = hashToken(token);
  await prisma.session.delete({ where: { id } }).catch(() => {});
}

export function setSessionCookie(token: string): void {
  const attrs = [
    `${COOKIE_NAME}=${token}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${SESSION_TTL_DAYS * 24 * 60 * 60}`,
    "Secure",
  ];
  setResponseHeader("Set-Cookie", attrs.join("; "));
}

export function clearSessionCookie(): void {
  setResponseHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Secure`,
  );
}

export function readSessionToken(): string | null {
  const cookie = getRequestHeader("cookie");
  if (!cookie) return null;
  for (const part of cookie.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === COOKIE_NAME) return rest.join("=");
  }
  return null;
}

export async function getCurrentUser() {
  const token = readSessionToken();
  if (!token) return null;
  const session = await validateSessionToken(token);
  if (!session) return null;
  const { passwordHash, ...safe } = session.user;
  return safe;
}
