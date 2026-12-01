import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { createSlug, logActivity } from '@/lib/helpers';
import { getSupabaseAdmin, uploadFileToStorage } from '@/lib/supabase';

async function ensureUniqueSlug(judul: string, excludeId?: number): Promise<string> {
  const supabase = getSupabaseAdmin();
  const base = createSlug(judul);
  let candidate = base;
  let counter = 2;

  while (true) {
    let query = supabase.from('berita').select('id').eq('slug', candidate);
    if (excludeId) {
      query = query.neq('id', excludeId);
    }
    const { data } = await query.maybeSingle();
    if (!data) return candidate;
    candidate = `${base}-${counter++}`;
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(['superadmin', 'admin', 'editor']);
  if (!auth.ok) return auth.response;

  try {
    const form = await request.formData();
    const judul = String(form.get('judul') ?? '').trim();
    const kategori = String(form.get('kategori') ?? 'Berita Sekolah').trim() || 'Berita Sekolah';
    const ringkasan = String(form.get('ringkasan') ?? '').trim();
    const isi = String(form.get('isi') ?? '').trim();
    const status = String(form.get('status') ?? 'publish') === 'draft' ? 'draft' : 'publish';
    const tanggal = String(form.get('tanggal_publikasi') ?? '').trim() || new Date().toISOString().slice(0, 10);

    if (!judul || !ringkasan || !isi) {
      return NextResponse.json({ error: 'Judul, ringkasan, dan isi berita wajib diisi.' }, { status: 400 });
    }

    let gambarUrl = '/uploads/berita/ppdb-2027.svg';
    const file = form.get('gambar');
    if (file instanceof File && file.size > 0) {
      const up = await uploadFileToStorage(file, 'berita', ['jpg', 'jpeg', 'png', 'webp', 'svg'], 2 * 1024 * 1024);
      if (!up.ok) return NextResponse.json({ error: up.error }, { status: 400 });
      gambarUrl = up.url;
    }

    const slug = await ensureUniqueSlug(judul);
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('berita')
      .insert({
        judul,
        slug,
        kategori,
        ringkasan,
        isi,
        gambar: gambarUrl,
        penulis_id: auth.session.id,
        status,
        tanggal_publikasi: tanggal,
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logActivity(auth.session, 'Tambah Berita', `Menambahkan berita: ${judul}`);
    return NextResponse.json({ ok: true, berita: data });
  } catch {
    return NextResponse.json({ error: 'Gagal menambahkan berita.' }, { status: 500 });
  }
}
