import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { logActivity } from '@/lib/helpers';
import { getSupabaseAdmin, uploadFileToStorage } from '@/lib/supabase';

export async function POST(request: Request) {
  const auth = await requireAdminApi(['superadmin', 'admin', 'editor']);
  if (!auth.ok) return auth.response;

  try {
    const form = await request.formData();
    const judul = String(form.get('judul') ?? '').trim();
    const kategori = String(form.get('kategori') ?? 'Kegiatan').trim() || 'Kegiatan';
    const deskripsi = String(form.get('deskripsi') ?? '').trim();
    const tanggal = String(form.get('tanggal_kegiatan') ?? '').trim() || new Date().toISOString().slice(0, 10);
    const file = form.get('gambar');

    if (!judul) {
      return NextResponse.json({ error: 'Judul dokumentasi wajib diisi.' }, { status: 400 });
    }
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: 'File gambar galeri wajib diunggah.' }, { status: 400 });
    }

    const up = await uploadFileToStorage(file, 'galeri', ['jpg', 'jpeg', 'png', 'webp', 'svg'], 2 * 1024 * 1024);
    if (!up.ok) return NextResponse.json({ error: up.error }, { status: 400 });

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('galeri')
      .insert({
        judul,
        kategori,
        deskripsi,
        gambar: up.url,
        tanggal_kegiatan: tanggal,
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logActivity(auth.session, 'Tambah Galeri', `Menambahkan foto galeri: ${judul}`);
    return NextResponse.json({ ok: true, galeri: data });
  } catch {
    return NextResponse.json({ error: 'Gagal menambahkan foto galeri.' }, { status: 500 });
  }
}
