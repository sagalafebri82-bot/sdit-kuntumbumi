import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { createSlug, logActivity } from '@/lib/helpers';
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
    .from('berita')
    .select('*')
    .eq('id', numericId)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: 'Berita tidak ditemukan.' }, { status: 404 });
  }

  try {
    const form = await request.formData();
    const judul = String(form.get('judul') ?? '').trim();
    const kategori = String(form.get('kategori') ?? 'Berita Sekolah').trim() || 'Berita Sekolah';
    const ringkasan = String(form.get('ringkasan') ?? '').trim();
    const isi = String(form.get('isi') ?? '').trim();
    const status = String(form.get('status') ?? 'publish') === 'draft' ? 'draft' : 'publish';
    const tanggal = String(form.get('tanggal_publikasi') ?? existing.tanggal_publikasi).trim();

    if (!judul || !ringkasan || !isi) {
      return NextResponse.json({ error: 'Judul, ringkasan, dan isi berita wajib diisi.' }, { status: 400 });
    }

    let gambarUrl: string | null = existing.gambar;
    const file = form.get('gambar');
    if (file instanceof File && file.size > 0) {
      const up = await uploadFileToStorage(file, 'berita', ['jpg', 'jpeg', 'png', 'webp', 'svg'], 2 * 1024 * 1024);
      if (!up.ok) return NextResponse.json({ error: up.error }, { status: 400 });
      await deleteStorageFileByUrl(gambarUrl);
      gambarUrl = up.url;
    }

    const baseSlug = createSlug(judul);
    let slug = baseSlug;
    let counter = 2;
    while (true) {
      const { data: dup } = await supabase
        .from('berita')
        .select('id')
        .eq('slug', slug)
        .neq('id', numericId)
        .maybeSingle();
      if (!dup) break;
      slug = `${baseSlug}-${counter++}`;
    }

    const { error } = await supabase
      .from('berita')
      .update({
        judul,
        slug,
        kategori,
        ringkasan,
        isi,
        gambar: gambarUrl,
        status,
        tanggal_publikasi: tanggal,
        updated_at: new Date().toISOString(),
      })
      .eq('id', numericId);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logActivity(auth.session, 'Edit Berita', `Memperbarui berita: ${judul}`);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Gagal memperbarui berita.' }, { status: 500 });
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
    .from('berita')
    .select('id, judul, gambar')
    .eq('id', numericId)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: 'Berita tidak ditemukan.' }, { status: 404 });
  }

  await deleteStorageFileByUrl(existing.gambar);
  await supabase.from('berita').delete().eq('id', numericId);
  await logActivity(auth.session, 'Hapus Berita', `Menghapus berita: ${existing.judul}`);
  return NextResponse.json({ ok: true });
}
