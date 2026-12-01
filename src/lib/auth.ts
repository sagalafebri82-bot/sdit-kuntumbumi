import crypto from 'crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { NextResponse } from 'next/server';

export type AdminRole = 'superadmin' | 'admin' | 'panitia_ppdb' | 'editor';

export interface AdminSession {
  id: number;
  username: string;
  nama_lengkap: string;
  role: AdminRole;
  exp: number;
}

const COOKIE_NAME = 'kb_admin_session';

function getAuthSecret(): string {
  return process.env.AUTH_SECRET || 'dev-fallback-secret-ganti-di-vercel-min-32-chars';
}

function signPayload(encodedPayload: string): string {
  return crypto
    .createHmac('sha256', getAuthSecret())
    .update(encodedPayload)
    .digest('base64url');
}

export function createSessionToken(admin: Omit<AdminSession, 'exp'>): string {
  const payload: AdminSession = {
    ...admin,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 hari
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signPayload(encoded);
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token?: string | null): AdminSession | null {
  if (!token || !token.includes('.')) {
    return null;
  }
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) {
    return null;
  }
  const expected = signPayload(encoded);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as AdminSession;
    if (!parsed.exp || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getCurrentAdmin(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function requireAdminPage(allowedRoles?: AdminRole[]): Promise<AdminSession> {
  const session = await getCurrentAdmin();
  if (!session) {
    redirect('/admin/login');
  }
  if (allowedRoles && !allowedRoles.includes(session.role)) {
    redirect('/admin?denied=1');
  }
  return session;
}

export async function requireAdminApi(
  allowedRoles?: AdminRole[]
): Promise<{ ok: true; session: AdminSession } | { ok: false; response: NextResponse }> {
  const session = await getCurrentAdmin();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Silakan login admin terlebih dahulu.' }, { status: 401 }),
    };
  }
  if (allowedRoles && !allowedRoles.includes(session.role)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Akses ditolak untuk peran akun Anda.' },
        { status: 403 }
      ),
    };
  }
  return { ok: true, session };
}

export function attachSessionCookie(res: NextResponse, token: string): void {
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

export function roleLabel(role: string): string {
  switch (role) {
    case 'superadmin':
      return 'Super Admin';
    case 'admin':
      return 'Admin Sekolah';
    case 'panitia_ppdb':
      return 'Panitia PPDB';
    case 'editor':
      return 'Editor Konten';
    default:
      return role;
  }
}
