import Link from 'next/link';
import { redirect } from 'next/navigation';
import PublicLayout from '@/components/PublicLayout';
import {
  formatTanggal,
  getPengaturanPPDB,
  getProfilSekolah,
  ppdbStatusBadgeClass,
} from '@/lib/helpers';
import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function PpdbSuksesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const no = typeof sp.no === 'string' ? sp.no.trim() : '';
  if (!no || !isSupabaseConfigured()) {
    redirect('/ppdb');
  }

  const profil = await getProfilSekolah();
  const ppdbInfo = await getPengaturanPPDB();
  const supabase = getSupabaseAdmin();

  const { data } = await supabase
    .from('ppdb_pendaftar')
    .select('*, ppdb_orang_tua(*)')
    .eq('nomor_pendaftaran', no)
    .maybeSingle();

  if (!data) {
    redirect('/ppdb');
  }

  const ortu = Array.isArray(data.ppdb_orang_tua)
    ? data.ppdb_orang_tua[0]
    : data.ppdb_orang_tua;

  return (
    <PublicLayout profil={profil} ppdbInfo={ppdbInfo} activeNav="ppdb">
      <section className="section">
        <div className="container" style={{ maxWidth: 780 }}>
          <div className="card" style={{ textAlign: 'center', padding: '36px 28px' }}>
            <div
              className="icon-box"
              style={{
                width: 68,
                height: 68,
                fontSize: '1.8rem',
                background: 'var(--green-50)',
                color: 'var(--green-600)',
                margin: '0 auto 16px',
              }}
            >
              &#10003;
            </div>
            <span className="badge badge-success">Pendaftaran Berhasil Dikirim</span>
            <h1 style={{ margin: '12px 0 8px' }}>
              Terima Kasih, Pendaftaran PPDB Telah Tercatat!
            </h1>
            <p style={{ color: 'var(--slate-600)', marginBottom: 22 }}>
              Simpan nomor pendaftaran berikut untuk pengecekan status dan keperluan verifikasi
              berkas di {profil.nama_sekolah}.
            </p>

            <div
              style={{
                background: 'var(--blue-50)',
                border: '2px dashed var(--blue-600)',
                borderRadius: 16,
                padding: 18,
                marginBottom: 24,
              }}
            >
              <div style={{ fontSize: '.85rem', color: 'var(--slate-600)', fontWeight: 600 }}>
                NOMOR PENDAFTARAN RESMI
              </div>
              <div
                style={{
                  fontSize: '1.85rem',
                  fontWeight: 800,
                  color: 'var(--navy-900)',
                  letterSpacing: 1,
                  margin: '4px 0',
                }}
              >
                {data.nomor_pendaftaran}
              </div>
              <span className={`badge ${ppdbStatusBadgeClass(data.status_pendaftaran)}`}>
                Status: {data.status_pendaftaran}
              </span>
            </div>

            <table className="kv-table" style={{ textAlign: 'left' }}>
              <tbody>
                <tr>
                  <td>Nama Calon Siswa</td>
                  <td>{data.nama_lengkap}</td>
                </tr>
                <tr>
                  <td>NISN</td>
                  <td>{data.nisn}</td>
                </tr>
                <tr>
                  <td>Pilihan Program</td>
                  <td>{data.pilihan_program}</td>
                </tr>
                <tr>
                  <td>Jalur Pendaftaran</td>
                  <td>{data.jalur_pendaftaran}</td>
                </tr>
                <tr>
                  <td>Asal Sekolah</td>
                  <td>
                    {data.asal_sekolah} (Lulus {data.tahun_lulus})
                  </td>
                </tr>
                <tr>
                  <td>Orang Tua / Wali</td>
                  <td>
                    {ortu?.nama_ayah || '-'} &amp; {ortu?.nama_ibu || '-'} (WA:{' '}
                    {ortu?.no_wa_ortu || data.no_wa})
                  </td>
                </tr>
                <tr>
                  <td>Tanggal Daftar</td>
                  <td>{formatTanggal(data.tanggal_daftar, true)}</td>
                </tr>
              </tbody>
            </table>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: 12,
                marginTop: 24,
              }}
            >
              <Link
                href={`/ppdb/cetak?no=${encodeURIComponent(data.nomor_pendaftaran)}`}
                className="btn btn-primary"
              >
                Cetak Bukti Pendaftaran
              </Link>
              <Link href="/" className="btn btn-secondary">
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
