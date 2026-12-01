import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { getPengaturanPPDB, logActivity } from '@/lib/helpers';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function POST(request: Request) {
  const auth = await requireAdminApi(['superadmin', 'admin', 'panitia_ppdb']);
  if (!auth.ok) return auth.response;

  try {
    const current = await getPengaturanPPDB();
    const body = await request.json();

    const tahunAjaran = String(body.tahun_ajaran ?? '2027/2028').trim();
    const statusPpdb = body.status_ppdb === 'Tutup' ? 'Tutup' : 'Buka';
    const kuotaSiswa = Math.max(1, Number(body.kuota_siswa ?? 180));
    const biayaPendaftaran = Math.max(0, Number(body.biaya_pendaftaran ?? 150000));
    const infoBiaya = String(body.info_biaya_pendidikan ?? '').trim();

    const supabase = getSupabaseAdmin();
    const { error } = await supabase
      .from('ppdb_pengaturan')
      .update({
        tahun_ajaran: tahunAjaran,
        status_ppdb: statusPpdb,
        kuota_siswa: kuotaSiswa,
        biaya_pendaftaran: biayaPendaftaran,
        info_biaya_pendidikan: infoBiaya,
        updated_at: new Date().toISOString(),
      })
      .eq('id', current.id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logActivity(
      auth.session,
      'Update Pengaturan PPDB',
      `Tahun Ajaran ${tahunAjaran}, Status: ${statusPpdb}, Kuota: ${kuotaSiswa}`
    );
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Gagal menyimpan pengaturan PPDB.' }, { status: 500 });
  }
}
