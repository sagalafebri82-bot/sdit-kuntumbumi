import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { logActivity } from '@/lib/helpers';
import { deleteStorageFileByUrl, getSupabaseAdmin } from '@/lib/supabase';

const ALLOWED_STATUSES = ['Menunggu Verifikasi', 'Terverifikasi', 'Diterima', 'Ditolak'];

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(['superadmin', 'admin', 'panitia_ppdb']);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const numericId = Number(id);
  const body = await request.json();

  const status = String(body.status_pendaftaran ?? '').trim();
  const catatanAdmin = String(body.catatan_admin ?? '').trim();

  if (!ALLOWED_STATUSES.includes(status)) {
    return NextResponse.json({ error: 'Status pendaftaran tidak valid.' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from('ppdb_pendaftar')
    .update({
      status_pendaftaran: status,
      catatan_admin: catatanAdmin || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', numericId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logActivity(auth.session, 'Ubah Status PPDB', `ID pendaftar #${numericId} -> ${status}`);
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(['superadmin', 'admin', 'panitia_ppdb']);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const numericId = Number(id);
  const supabase = getSupabaseAdmin();

  const { data: existing } = await supabase
    .from('ppdb_pendaftar')
    .select('id, nomor_pendaftaran, nama_lengkap, berkas_lampiran')
    .eq('id', numericId)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: 'Data pendaftar tidak ditemukan.' }, { status: 404 });
  }

  await deleteStorageFileByUrl(existing.berkas_lampiran);
  await supabase.from('ppdb_pendaftar').delete().eq('id', numericId);
  await logActivity(
    auth.session,
    'Hapus Pendaftar PPDB',
    `${existing.nomor_pendaftaran} (${existing.nama_lengkap})`
  );

  return NextResponse.json({ ok: true });
}
