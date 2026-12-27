import crypto from 'crypto';
import { cookies } from 'next/headers';
import type { AdminUser } from '@/lib/types';

export const SESSION_COOKIE_NAME = 'marigold_admin_session';

function getAuthSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    'marigold-bakehouse-fallback-secret-set-AUTH_SECRET-in-env'
  );
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuffer = Buffer.from(key, 'hex');
  if (derived.length !== storedBuffer.length) return false;
  return crypto.timingSafeEqual(derived, storedBuffer);
}

interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  role: string;
  initials: string;
  exp: number;
}

function sign(data: string): string {
  return crypto
    .createHmac('sha256', getAuthSecret())
    .update(data)
    .digest('base64url');
}

export function createSessionToken(
  user: AdminUser & { id: string },
  keepSignedIn: boolean
): string {
  const ttlMs = keepSignedIn
    ? 1000 * 60 * 60 * 24 * 30 // 30 days
    : 1000 * 60 * 60 * 12; // 12 hours

  const payload: SessionPayload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    initials: user.initials,
    exp: Date.now() + ttlMs,
  };

  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = sign(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string): (AdminUser & { id: string }) | null {
  try {
    const [encoded, signature] = token.split('.');
    if (!encoded || !signature) return null;

    const expectedSig = sign(encoded);
    const sigBuf = Buffer.from(signature);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as SessionPayload;

    if (!payload.exp || Date.now() > payload.exp) {
      return null;
    }

    return {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      role: payload.role,
      initials: payload.initials,
    };
  } catch {
    return null;
  }
}

export async function getSessionAdmin(): Promise<(AdminUser & { id: string }) | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function buildInitials(name: string, email: string): string {
  const source = name.trim() || email.split('@')[0] || 'AD';
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}
