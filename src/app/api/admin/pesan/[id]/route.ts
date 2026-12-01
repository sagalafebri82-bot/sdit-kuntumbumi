import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { logActivity } from '@/lib/helpers';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(['superadmin', 'admin']);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const numericId = Number(id);
  const supabase = getSupabaseAdmin();

  const { error } = await supabase
    .from('kontak_pesan')
    .update({ status_baca: 'Sudah Dibaca' })
    .eq('id', numericId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logActivity(auth.session, 'Baca Pesan Kontak', `Menandai pesan #${numericId} sudah dibaca`);
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(['superadmin', 'admin']);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const numericId = Number(id);
  const supabase = getSupabaseAdmin();

  const { error } = await supabase.from('kontak_pesan').delete().eq('id', numericId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logActivity(auth.session, 'Hapus Pesan Kontak', `Menghapus pesan #${numericId}`);
  return NextResponse.json({ ok: true });
}
