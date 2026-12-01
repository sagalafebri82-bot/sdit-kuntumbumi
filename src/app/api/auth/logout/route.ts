import { NextResponse } from 'next/server';
import { clearSessionCookie, getCurrentAdmin } from '@/lib/auth';
import { logActivity } from '@/lib/helpers';

export async function POST(request: Request) {
  const session = await getCurrentAdmin();
  if (session) {
    const ip = request.headers.get('x-forwarded-for') || '';
    await logActivity(session, 'Logout Admin', 'Keluar dari panel admin', ip);
  }
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
