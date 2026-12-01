import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { getProfilSekolah, logActivity } from '@/lib/helpers';
import {
  deleteStorageFileByUrl,
  getSupabaseAdmin,
  uploadFileToStorage,
} from '@/lib/supabase';

export async function POST(request: Request) {
  const auth = await requireAdminApi(['superadmin', 'admin']);
  if (!auth.ok) return auth.response;

  try {
    const current = await getProfilSekolah();
    const form = await request.formData();

    const namaSekolah = String(form.get('nama_sekolah') ?? '').trim();
    const subjudulBrand = String(form.get('subjudul_brand') ?? '').trim();
    const inisialLogo = String(form.get('inisial_logo') ?? 'KB').trim().toUpperCase() || 'KB';
    const hapusLogo = form.get('hapus_logo') === '1';
    const hapusFoto = form.get('hapus_foto_sekolah') === '1';

    if (!namaSekolah) {
      return NextResponse.json({ error: 'Nama sekolah wajib diisi.' }, { status: 400 });
    }
    if (inisialLogo.length > 6) {
      return NextResponse.json({ error: 'Inisial logo maksimal 6 karakter.' }, { status: 400 });
    }

    let logoUrl = current.logo_sekolah;
    if (hapusLogo && logoUrl) {
      await deleteStorageFileByUrl(logoUrl);
      logoUrl = null;
    }
    const logoFile = form.get('logo_sekolah');
    if (logoFile instanceof File && logoFile.size > 0) {
      const up = await uploadFileToStorage(logoFile, 'profil', ['jpg', 'jpeg', 'png', 'webp', 'svg'], 2 * 1024 * 1024);
      if (!up.ok) return NextResponse.json({ error: up.error }, { status: 400 });
      await deleteStorageFileByUrl(logoUrl);
      logoUrl = up.url;
    }

    let fotoSekolah = current.foto_sekolah;
    if (hapusFoto) {
      await deleteStorageFileByUrl(fotoSekolah);
      fotoSekolah = '/uploads/galeri/gedung-sekolah.svg';
    }
    const fotoFile = form.get('foto_sekolah');
    if (fotoFile instanceof File && fotoFile.size > 0) {
      const up = await uploadFileToStorage(fotoFile, 'profil', ['jpg', 'jpeg', 'png', 'webp', 'svg'], 3 * 1024 * 1024);
      if (!up.ok) return NextResponse.json({ error: up.error }, { status: 400 });
      await deleteStorageFileByUrl(fotoSekolah);
      fotoSekolah = up.url;
    }

    const supabase = getSupabaseAdmin();
    const { error } = await supabase
      .from('profil_sekolah')
      .update({
        nama_sekolah: namaSekolah,
        subjudul_brand: subjudulBrand,
        inisial_logo: inisialLogo,
        logo_sekolah: logoUrl,
        foto_sekolah: fotoSekolah,
        updated_at: new Date().toISOString(),
      })
      .eq('id', current.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await logActivity(auth.session, 'Ubah Identitas Sekolah', 'Memperbarui logo/foto/nama sekolah dari Dashboard');
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Gagal memperbarui identitas sekolah.' }, { status: 500 });
  }
}
