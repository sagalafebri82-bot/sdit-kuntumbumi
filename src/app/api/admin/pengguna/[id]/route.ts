import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { logActivity } from '@/lib/helpers';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(['superadmin']);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const targetId = Number(id);
  const body = await request.json();
  const action = String(body.action ?? '');

  const supabase = getSupabaseAdmin();
  const { data: target } = await supabase
    .from('admins')
    .select('id, username, is_active')
    .eq('id', targetId)
    .maybeSingle();

  if (!target) {
    return NextResponse.json({ error: 'Akun tidak ditemukan.' }, { status: 404 });
  }

  if (action === 'toggle') {
    if (targetId === auth.session.id) {
      return NextResponse.json(
        { error: 'Anda tidak dapat menonaktifkan akun yang sedang dipakai login.' },
        { status: 400 }
      );
    }
    await supabase
      .from('admins')
      .update({ is_active: !target.is_active })
      .eq('id', targetId);
    await logActivity(auth.session, 'Ubah Status Akun', `Mengubah status aktif @${target.username}`);
    return NextResponse.json({ ok: true });
  }

  if (action === 'reset_password') {
    const newPass = String(body.new_password ?? '');
    if (newPass.length < 6) {
      return NextResponse.json({ error: 'Password baru minimal 6 karakter.' }, { status: 400 });
    }
    const passwordHash = await bcrypt.hash(newPass, 10);
    await supabase.from('admins').update({ password_hash: passwordHash }).eq('id', targetId);
    await logActivity(auth.session, 'Reset Password Akun', `Mengubah password akun @${target.username}`);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Aksi tidak valid.' }, { status: 400 });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(['superadmin']);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const targetId = Number(id);
  if (targetId === auth.session.id) {
    return NextResponse.json({ error: 'Anda tidak dapat menghapus akun Anda sendiri.' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { data: target } = await supabase
    .from('admins')
    .select('id, username')
    .eq('id', targetId)
    .maybeSingle();

  if (!target) {
    return NextResponse.json({ error: 'Akun tidak ditemukan.' }, { status: 404 });
  }

  await supabase.from('admins').delete().eq('id', targetId);
  await logActivity(auth.session, 'Hapus Akun', `Menghapus akun @${target.username}`);
  return NextResponse.json({ ok: true });
}
