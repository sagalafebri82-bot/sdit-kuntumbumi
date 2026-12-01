import { NextResponse } from 'next/server';
import { generateNomorPendaftaran, getPengaturanPPDB } from '@/lib/helpers';
import {
  deleteStorageFileByUrl,
  getSupabaseAdmin,
  isSupabaseConfigured,
  uploadFileToStorage,
} from '@/lib/supabase';

const ALLOWED_JALUR = [
  'Reguler',
  'Prestasi Akademik',
  'Prestasi Non-Akademik',
  'Afirmasi',
  'Pindahan',
];

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Konfigurasi Supabase belum diatur.' }, { status: 500 });
  }

  try {
    const ppdbInfo = await getPengaturanPPDB();
    if (ppdbInfo.status_ppdb !== 'Buka') {
      return NextResponse.json(
        { error: 'Mohon maaf, pendaftaran PPDB saat ini sedang ditutup.' },
        { status: 400 }
      );
    }

    const form = await request.formData();
    const getStr = (k: string) => String(form.get(k) ?? '').trim();

    const payload = {
      nama_lengkap: getStr('nama_lengkap'),
      nisn: getStr('nisn'),
      tempat_lahir: getStr('tempat_lahir'),
      tanggal_lahir: getStr('tanggal_lahir'),
      jenis_kelamin: getStr('jenis_kelamin'),
      agama: getStr('agama') || 'Islam',
      alamat_lengkap: getStr('alamat_lengkap'),
      no_wa: getStr('no_wa'),
      email: getStr('email'),
      asal_sekolah: getStr('asal_sekolah'),
      tahun_lulus: getStr('tahun_lulus'),
      pilihan_program: getStr('pilihan_program'),
      jalur_pendaftaran: getStr('jalur_pendaftaran'),
      nama_ayah: getStr('nama_ayah'),
      pekerjaan_ayah: getStr('pekerjaan_ayah'),
      nama_ibu: getStr('nama_ibu'),
      pekerjaan_ibu: getStr('pekerjaan_ibu'),
      no_wa_ortu: getStr('no_wa_ortu'),
      catatan_tambahan: getStr('catatan_tambahan'),
    };

    const errors: string[] = [];
    if (!payload.nama_lengkap) errors.push('Nama lengkap calon siswa wajib diisi.');
    if (!/^[0-9]{4,20}$/.test(payload.nisn)) errors.push('NISN wajib berupa angka (4-20 digit).');
    if (!payload.tempat_lahir) errors.push('Tempat lahir wajib diisi.');
    if (!payload.tanggal_lahir) errors.push('Tanggal lahir wajib diisi.');
    if (!['Laki-laki', 'Perempuan'].includes(payload.jenis_kelamin))
      errors.push('Jenis kelamin tidak valid.');
    if (!payload.alamat_lengkap) errors.push('Alamat lengkap wajib diisi.');
    if (payload.no_wa.replace(/[^0-9]/g, '').length < 9)
      errors.push('Nomor WhatsApp siswa minimal 9 digit angka.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email))
      errors.push('Format alamat email tidak valid.');
    if (!payload.asal_sekolah) errors.push('Asal sekolah wajib diisi.');
    if (!/^[0-9]{4}$/.test(payload.tahun_lulus)) errors.push('Tahun lulus harus 4 digit tahun.');
    if (!payload.pilihan_program) errors.push('Pilihan program wajib dipilih.');
    if (!ALLOWED_JALUR.includes(payload.jalur_pendaftaran))
      errors.push('Jalur pendaftaran tidak valid.');
    if (!payload.nama_ayah || !payload.pekerjaan_ayah)
      errors.push('Nama dan pekerjaan ayah wajib diisi.');
    if (!payload.nama_ibu || !payload.pekerjaan_ibu)
      errors.push('Nama dan pekerjaan ibu wajib diisi.');
    if (payload.no_wa_ortu.replace(/[^0-9]/g, '').length < 9)
      errors.push('Nomor WhatsApp orang tua minimal 9 digit angka.');

    if (errors.length > 0) {
      return NextResponse.json({ error: errors[0], errors }, { status: 400 });
    }

    let berkasUrl: string | null = null;
    const file = form.get('berkas_lampiran');
    if (file instanceof File && file.size > 0) {
      const uploaded = await uploadFileToStorage(file, 'ppdb', ['pdf', 'jpg', 'jpeg', 'png'], 2 * 1024 * 1024);
      if (!uploaded.ok) {
        return NextResponse.json({ error: uploaded.error }, { status: 400 });
      }
      berkasUrl = uploaded.url;
    }

    const nomorPendaftaran = await generateNomorPendaftaran(ppdbInfo.tahun_ajaran);
    const supabase = getSupabaseAdmin();

    const { data: insertedSiswa, error: siswaErr } = await supabase
      .from('ppdb_pendaftar')
      .insert({
        nomor_pendaftaran: nomorPendaftaran,
        nama_lengkap: payload.nama_lengkap,
        nisn: payload.nisn,
        tempat_lahir: payload.tempat_lahir,
        tanggal_lahir: payload.tanggal_lahir,
        jenis_kelamin: payload.jenis_kelamin,
        agama: payload.agama,
        alamat_lengkap: payload.alamat_lengkap,
        no_wa: payload.no_wa,
        email: payload.email,
        asal_sekolah: payload.asal_sekolah,
        tahun_lulus: payload.tahun_lulus,
        pilihan_program: payload.pilihan_program,
        jalur_pendaftaran: payload.jalur_pendaftaran,
        berkas_lampiran: berkasUrl,
        catatan_tambahan: payload.catatan_tambahan || null,
        status_pendaftaran: 'Menunggu Verifikasi',
      })
      .select('id, nomor_pendaftaran')
      .single();

    if (siswaErr || !insertedSiswa) {
      await deleteStorageFileByUrl(berkasUrl);
      return NextResponse.json(
        { error: 'Gagal menyimpan data calon siswa.' },
        { status: 500 }
      );
    }

    const { error: ortuErr } = await supabase.from('ppdb_orang_tua').insert({
      pendaftar_id: insertedSiswa.id,
      nama_ayah: payload.nama_ayah,
      pekerjaan_ayah: payload.pekerjaan_ayah,
      nama_ibu: payload.nama_ibu,
      pekerjaan_ibu: payload.pekerjaan_ibu,
      no_wa_ortu: payload.no_wa_ortu,
    });

    if (ortuErr) {
      await supabase.from('ppdb_pendaftar').delete().eq('id', insertedSiswa.id);
      await deleteStorageFileByUrl(berkasUrl);
      return NextResponse.json(
        { error: 'Gagal menyimpan data orang tua.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      nomor_pendaftaran: insertedSiswa.nomor_pendaftaran,
    });
  } catch {
    return NextResponse.json({ error: 'Terjadi kesalahan saat memproses pendaftaran.' }, { status: 500 });
  }
}
