import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { AdminRole, attachSessionCookie, createSessionToken } from '@/lib/auth';
import { logActivity } from '@/lib/helpers';
import {
  ensureDefaultAdminsHashed,
  getSupabaseAdmin,
  isSupabaseConfigured,
} from '@/lib/supabase';

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Konfigurasi Supabase belum diatur.' }, { status: 500 });
  }

  try {
    await ensureDefaultAdminsHashed();
    const body = await request.json();
    const username = String(body.username ?? '').trim();
    const password = String(body.password ?? '');

    if (!username || !password) {
      return NextResponse.json({ error: 'Username dan password wajib diisi.' }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    const { data: admin } = await supabase
      .from('admins')
      .select('*')
      .eq('username', username)
      .maybeSingle();

    if (!admin) {
      return NextResponse.json({ error: 'Username atau password salah.' }, { status: 401 });
    }

    if (!admin.is_active) {
      return NextResponse.json(
        { error: 'Akun Anda sedang dinonaktifkan. Hubungi Super Admin.' },
        { status: 403 }
      );
    }

    const valid = await bcrypt.compare(password, admin.password_hash);
    if (!valid) {
      return NextResponse.json({ error: 'Username atau password salah.' }, { status: 401 });
    }

    await supabase
      .from('admins')
      .update({ last_login: new Date().toISOString() })
      .eq('id', admin.id);

    const sessionPayload = {
      id: Number(admin.id),
      username: admin.username,
      nama_lengkap: admin.nama_lengkap,
      role: admin.role as AdminRole,
    };
    const token = createSessionToken(sessionPayload);

    const ip = request.headers.get('x-forwarded-for') || '';
    await logActivity({ ...sessionPayload, exp: Date.now() }, 'Login Admin', 'Masuk ke panel admin', ip);

    const res = NextResponse.json({ ok: true, admin: sessionPayload });
    attachSessionCookie(res, token);
    return res;
  } catch {
    return NextResponse.json({ error: 'Gagal memproses login.' }, { status: 500 });
  }
}
