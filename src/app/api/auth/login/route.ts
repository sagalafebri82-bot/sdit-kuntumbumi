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
    const { data: admin, error: queryErr } = await supabase
      .from('admins')
      .select('*')
      .eq('username', username)
      .maybeSingle();

    if (queryErr) {
      return NextResponse.json(
        { error: `Koneksi database admin bermasalah: ${queryErr.message}` },
        { status: 500 }
      );
    }

    if (!admin) {
      return NextResponse.json({ error: 'Username atau password salah.' }, { status: 401 });
    }

    if (!admin.is_active) {
      return NextResponse.json(
        { error: 'Akun Anda sedang dinonaktifkan. Hubungi Super Admin.' },
        { status: 403 }
      );
    }

    let valid = false;
    if (admin.password_hash === '__INIT_ADMIN123__' && password === 'admin123') {
      const hashed = await bcrypt.hash('admin123', 10);
      await supabase.from('admins').update({ password_hash: hashed }).eq('id', admin.id);
      valid = true;
    } else if (admin.password_hash === '__INIT_PANITIA123__' && password === 'panitia123') {
      const hashed = await bcrypt.hash('panitia123', 10);
      await supabase.from('admins').update({ password_hash: hashed }).eq('id', admin.id);
      valid = true;
    } else {
      valid = await bcrypt.compare(password, admin.password_hash);
    }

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
