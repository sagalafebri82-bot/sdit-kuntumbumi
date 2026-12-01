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
    const s = (k: string) => String(form.get(k) ?? '').trim();

    const namaSekolah = s('nama_sekolah');
    const jenjang = s('jenjang');
    const tagline = s('tagline');
    const email = s('email');

    if (!namaSekolah || !jenjang || !tagline) {
      return NextResponse.json({ error: 'Nama sekolah, jenjang, dan tagline wajib diisi.' }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Format email sekolah tidak valid.' }, { status: 400 });
    }

    let logoUrl = current.logo_sekolah;
    if (form.get('hapus_logo') === '1' && logoUrl) {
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
    if (form.get('hapus_foto_sekolah') === '1') {
      await deleteStorageFileByUrl(fotoSekolah);
      fotoSekolah = '/uploads/galeri/gedung-sekolah.svg';
    }
    const fotoSekolahFile = form.get('foto_sekolah');
    if (fotoSekolahFile instanceof File && fotoSekolahFile.size > 0) {
      const up = await uploadFileToStorage(fotoSekolahFile, 'profil', ['jpg', 'jpeg', 'png', 'webp', 'svg'], 3 * 1024 * 1024);
      if (!up.ok) return NextResponse.json({ error: up.error }, { status: 400 });
      await deleteStorageFileByUrl(fotoSekolah);
      fotoSekolah = up.url;
    }

    let fotoKepsek = current.foto_kepsek;
    const fotoKepsekFile = form.get('foto_kepsek');
    if (fotoKepsekFile instanceof File && fotoKepsekFile.size > 0) {
      const up = await uploadFileToStorage(fotoKepsekFile, 'profil', ['jpg', 'jpeg', 'png', 'webp', 'svg'], 2 * 1024 * 1024);
      if (!up.ok) return NextResponse.json({ error: up.error }, { status: 400 });
      await deleteStorageFileByUrl(fotoKepsek);
      fotoKepsek = up.url;
    }

    let fotoDenah = current.foto_denah;
    if (form.get('hapus_denah') === '1' && fotoDenah) {
      await deleteStorageFileByUrl(fotoDenah);
      fotoDenah = null;
    }
    const fotoDenahFile = form.get('foto_denah');
    if (fotoDenahFile instanceof File && fotoDenahFile.size > 0) {
      const up = await uploadFileToStorage(fotoDenahFile, 'profil', ['jpg', 'jpeg', 'png', 'webp', 'svg'], 3 * 1024 * 1024);
      if (!up.ok) return NextResponse.json({ error: up.error }, { status: 400 });
      await deleteStorageFileByUrl(fotoDenah);
      fotoDenah = up.url;
    }

    const supabase = getSupabaseAdmin();
    const { error } = await supabase
      .from('profil_sekolah')
      .update({
        nama_sekolah: namaSekolah,
        subjudul_brand: s('subjudul_brand'),
        inisial_logo: s('inisial_logo').toUpperCase() || 'KB',
        logo_sekolah: logoUrl,
        foto_sekolah: fotoSekolah,
        foto_denah: fotoDenah,
        link_maps: s('link_maps') || null,
        jenjang,
        tagline,
        deskripsi_singkat: s('deskripsi_singkat'),
        tentang_sekolah: s('tentang_sekolah'),
        sambutan_kepsek: s('sambutan_kepsek'),
        nama_kepsek: s('nama_kepsek'),
        foto_kepsek: fotoKepsek,
        visi: s('visi'),
        misi: s('misi'),
        program_unggulan: s('program_unggulan'),
        fasilitas: s('fasilitas'),
        ekstrakurikuler: s('ekstrakurikuler'),
        alamat: s('alamat'),
        telepon: s('telepon'),
        whatsapp: s('whatsapp'),
        email,
        instagram: s('instagram'),
        jam_operasional: s('jam_operasional'),
        updated_at: new Date().toISOString(),
      })
      .eq('id', current.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await logActivity(auth.session, 'Update Profil Sekolah', 'Memperbarui profil lengkap, logo, dan foto sekolah');
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Gagal menyimpan profil sekolah.' }, { status: 500 });
  }
}
