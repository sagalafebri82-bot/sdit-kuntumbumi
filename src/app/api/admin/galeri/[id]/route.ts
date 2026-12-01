import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { logActivity } from '@/lib/helpers';
import {
  deleteStorageFileByUrl,
  getSupabaseAdmin,
  uploadFileToStorage,
} from '@/lib/supabase';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(['superadmin', 'admin', 'editor']);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const numericId = Number(id);
  const supabase = getSupabaseAdmin();

  const { data: existing } = await supabase
    .from('galeri')
    .select('*')
    .eq('id', numericId)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: 'Foto galeri tidak ditemukan.' }, { status: 404 });
  }

  try {
    const form = await request.formData();
    const judul = String(form.get('judul') ?? '').trim();
    const kategori = String(form.get('kategori') ?? 'Kegiatan').trim() || 'Kegiatan';
    const deskripsi = String(form.get('deskripsi') ?? '').trim();
    const tanggal = String(form.get('tanggal_kegiatan') ?? existing.tanggal_kegiatan).trim();

    if (!judul) {
      return NextResponse.json({ error: 'Judul dokumentasi wajib diisi.' }, { status: 400 });
    }

    let gambarUrl: string = existing.gambar;
    const file = form.get('gambar');
    if (file instanceof File && file.size > 0) {
      const up = await uploadFileToStorage(file, 'galeri', ['jpg', 'jpeg', 'png', 'webp', 'svg'], 2 * 1024 * 1024);
      if (!up.ok) return NextResponse.json({ error: up.error }, { status: 400 });
      await deleteStorageFileByUrl(gambarUrl);
      gambarUrl = up.url;
    }

    const { error } = await supabase
      .from('galeri')
      .update({
        judul,
        kategori,
        deskripsi,
        gambar: gambarUrl,
        tanggal_kegiatan: tanggal,
      })
      .eq('id', numericId);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logActivity(auth.session, 'Edit Galeri', `Memperbarui foto galeri: ${judul}`);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Gagal memperbarui foto galeri.' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(['superadmin', 'admin', 'editor']);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const numericId = Number(id);
  const supabase = getSupabaseAdmin();

  const { data: existing } = await supabase
    .from('galeri')
    .select('id, judul, gambar')
    .eq('id', numericId)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: 'Foto galeri tidak ditemukan.' }, { status: 404 });
  }

  await deleteStorageFileByUrl(existing.gambar);
  await supabase.from('galeri').delete().eq('id', numericId);
  await logActivity(auth.session, 'Hapus Galeri', `Menghapus foto galeri: ${existing.judul}`);
  return NextResponse.json({ ok: true });
}
