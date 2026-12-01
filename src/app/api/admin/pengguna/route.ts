import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { requireAdminApi, roleLabel } from '@/lib/auth';
import { logActivity } from '@/lib/helpers';
import { getSupabaseAdmin } from '@/lib/supabase';

const ALLOWED_ROLES = ['superadmin', 'admin', 'panitia_ppdb', 'editor'];

export async function POST(request: Request) {
  const auth = await requireAdminApi(['superadmin']);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const nama = String(body.nama_lengkap ?? '').trim();
    const username = String(body.username ?? '').trim();
    const password = String(body.password ?? '');
    const role = String(body.role ?? 'admin').trim();

    if (!nama || !username || password.length < 6) {
      return NextResponse.json(
        { error: 'Nama, username, dan password (minimal 6 karakter) wajib diisi.' },
        { status: 400 }
      );
    }
    if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(username)) {
      return NextResponse.json(
        { error: 'Username hanya boleh berisi huruf, angka, titik, strip, atau underscore (3-30 karakter).' },
        { status: 400 }
      );
    }
    if (!ALLOWED_ROLES.includes(role)) {
      return NextResponse.json({ error: 'Role login tidak valid.' }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    const { data: exists } = await supabase
      .from('admins')
      .select('id')
      .eq('username', username)
      .maybeSingle();

    if (exists) {
      return NextResponse.json({ error: 'Username sudah digunakan akun lain.' }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const { data, error } = await supabase
      .from('admins')
      .insert({
        nama_lengkap: nama,
        username,
        password_hash: passwordHash,
        role,
        is_active: true,
      })
      .select('id, nama_lengkap, username, role, is_active, created_at')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logActivity(auth.session, 'Tambah Akun', `Membuat akun @${username} (${roleLabel(role)})`);
    return NextResponse.json({ ok: true, user: data });
  } catch {
    return NextResponse.json({ error: 'Gagal menambahkan akun.' }, { status: 500 });
  }
}
