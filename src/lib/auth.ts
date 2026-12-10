import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import type { AdminRole } from '@prisma/client';
import { prisma } from './prisma';

export const SESSION_COOKIE_NAME = 'd4w_admin_session';
const SESSION_DURATION_SECONDS = 60 * 60 * 12; // 12 hours

export interface SessionPayload {
  userId: string;
  email: string;
  role: AdminRole;
  tokenVersion: number;
}

export interface AuthenticatedAdmin {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: AdminRole;
  mustChangePassword: boolean;
  tokenVersion: number;
  isActive: boolean;
}

function getAuthSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('AUTH_SECRET environment variable must be set (min 16 characters) in production.');
    }
    return new TextEncoder().encode('dev-only-deal4wheels-auth-secret-change-in-prod');
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export function generateSecureTempPassword(length = 14): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghjkmnpqrstuvwxyz';
  const digits = '23456789';
  const symbols = '!@#$%&*?';
  const all = upper + lower + digits + symbols;

  const pick = (chars: string) => chars[crypto.randomInt(0, chars.length)]!;
  const required = [pick(upper), pick(lower), pick(digits), pick(symbols)];
  while (required.length < length) {
    required.push(pick(all));
  }
  // Fisher-Yates shuffle with crypto.randomInt
  for (let i = required.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [required[i], required[j]] = [required[j]!, required[i]!];
  }
  return required.join('');
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    email: payload.email,
    role: payload.role,
    tokenVersion: payload.tokenVersion,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getAuthSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecretKey());
    if (
      typeof payload.sub !== 'string' ||
      typeof payload.email !== 'string' ||
      typeof payload.role !== 'string' ||
      typeof payload.tokenVersion !== 'number'
    ) {
      return null;
    }
    return {
      userId: payload.sub,
      email: payload.email,
      role: payload.role as AdminRole,
      tokenVersion: payload.tokenVersion,
    };
  } catch {
    return null;
  }
}

export async function setAdminSessionCookie(payload: SessionPayload): Promise<void> {
  const token = await signSessionToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getAdminSession(): Promise<AuthenticatedAdmin | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const decoded = await verifySessionToken(token);
  if (!decoded) return null;

  const user = await prisma.adminUser.findUnique({
    where: { id: decoded.userId },
    select: {
      id: true,
      name: true,
      email: true,
      mobile: true,
      role: true,
      mustChangePassword: true,
      tokenVersion: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive || user.tokenVersion !== decoded.tokenVersion) {
    return null;
  }

  return user;
}

export type AdminPermission =
  | 'dashboard:read'
  | 'enquiries:read'
  | 'enquiries:write'
  | 'enquiries:export'
  | 'groups:read'
  | 'groups:write'
  | 'groups:delete'
  | 'interests:read'
  | 'interests:write'
  | 'contacts:read'
  | 'contacts:write'
  | 'settings:read'
  | 'settings:write'
  | 'settings:critical'
  | 'content:read'
  | 'content:write'
  | 'users:manage'
  | 'audit:read';

const ROLE_PERMISSIONS: Record<AdminRole, Set<AdminPermission>> = {
  SUPER_ADMIN: new Set<AdminPermission>([
    'dashboard:read',
    'enquiries:read',
    'enquiries:write',
    'enquiries:export',
    'groups:read',
    'groups:write',
    'groups:delete',
    'interests:read',
    'interests:write',
    'contacts:read',
    'contacts:write',
    'settings:read',
    'settings:write',
    'settings:critical',
    'content:read',
    'content:write',
    'users:manage',
    'audit:read',
  ]),
  ADMIN: new Set<AdminPermission>([
    'dashboard:read',
    'enquiries:read',
    'enquiries:write',
    'enquiries:export',
    'groups:read',
    'groups:write',
    'groups:delete',
    'interests:read',
    'interests:write',
    'contacts:read',
    'contacts:write',
    'settings:read',
    'settings:write',
    'content:read',
    'content:write',
  ]),
  STAFF: new Set<AdminPermission>([
    'dashboard:read',
    'enquiries:read',
    'enquiries:write',
    'groups:read',
    'interests:read',
    'interests:write',
    'contacts:read',
    'contacts:write',
  ]),
};

export function hasPermission(role: AdminRole, permission: AdminPermission): boolean {
  return ROLE_PERMISSIONS[role]?.has(permission) ?? false;
}

export async function requireApiAdmin(
  permission?: AdminPermission,
  options?: { allowMustChangePassword?: boolean }
): Promise<
  | { ok: true; admin: AuthenticatedAdmin }
  | { ok: false; status: number; error: string }
> {
  const admin = await getAdminSession();
  if (!admin) {
    return { ok: false, status: 401, error: 'Authentication required' };
  }
  if (admin.mustChangePassword && !options?.allowMustChangePassword) {
    return { ok: false, status: 403, error: 'Password change required before accessing admin resources' };
  }
  if (permission && !hasPermission(admin.role, permission)) {
    return { ok: false, status: 403, error: 'Insufficient permissions for this action' };
  }
  return { ok: true, admin };
}
