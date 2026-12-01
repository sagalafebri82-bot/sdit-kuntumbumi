import Link from 'next/link';
import PpdbForm from '@/components/PpdbForm';
import PublicLayout from '@/components/PublicLayout';
import {
  formatRupiah,
  getPengaturanPPDB,
  getProfilSekolah,
  getProgramOptions,
  ppdbStatusBadgeClass,
} from '@/lib/helpers';
import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function PpdbPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const cekQuery = typeof sp.cek === 'string' ? sp.cek.trim() : '';

  const profil = await getProfilSekolah();
  const ppdbInfo = await getPengaturanPPDB();
  const programOptions = getProgramOptions(profil);

  let totalTerdaftar = 0;
  let hasilCek: Record<string, string> | null | false = null;

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { count } = await supabase
      .from('ppdb_pendaftar')
      .select('*', { count: 'exact', head: true })
      .neq('status_pendaftaran', 'Ditolak');
    totalTerdaftar = count || 0;

    if (cekQuery) {
      const { data } = await supabase
        .from('ppdb_pendaftar')
        .select('nomor_pendaftaran, nama_lengkap, pilihan_program, status_pendaftaran')
        .or(`nomor_pendaftaran.eq.${cekQuery},nisn.eq.${cekQuery}`)
        .order('id', { ascending: false })
        .limit(1)
        .maybeSingle();
      hasilCek = (data as Record<string, string>) || false;
    }
  }

  const kuotaTotal = Math.max(1, ppdbInfo.kuota_siswa);
  const sisaKuota = Math.max(0, kuotaTotal - totalTerdaftar);
  const persenTerisi = Math.min(100, Math.round((totalTerdaftar / kuotaTotal) * 100));

  const listify = (txt: string) =>
    txt
      .split(/\r\n|\r|\n/)
      .map((s) => s.trim())
      .filter(Boolean);

  return (
    <PublicLayout profil={profil} ppdbInfo={ppdbInfo} activeNav="ppdb">
      <section className="page-banner">
        <div className="container">
          <span className="badge badge-light">Tahun Ajaran {ppdbInfo.tahun_ajaran}</span>
          <h1>PPDB Online {profil.nama_sekolah}</h1>
          <p>
            Penerimaan Peserta Didik Baru Jenjang {profil.jenjang} — Mudah, Cepat, dan
            Terintegrasi.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-3" style={{ marginBottom: 28 }}>
            <div className="card card-navy">
              <span className="badge badge-light">Kuota Siswa Baru</span>
              <h2 style={{ marginTop: 12, marginBottom: 4 }}>{kuotaTotal} Siswa</h2>
              <p style={{ color: 'rgba(255,255,255,.84)', marginBottom: 8 }}>
                Terdaftar: {totalTerdaftar} • Sisa Kuota: <strong>{sisaKuota} kursi</strong>
              </p>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${persenTerisi}%` }} />
              </div>
              <small style={{ color: 'rgba(255,255,255,.75)' }}>
                Status PPDB: <strong>{ppdbInfo.status_ppdb}</strong>
              </small>
            </div>

            <div className="card">
              <span className="badge badge-blue">Biaya Pendaftaran</span>
              <h2 style={{ marginTop: 12, marginBottom: 4 }}>
                {formatRupiah(ppdbInfo.biaya_pendaftaran)}
              </h2>
              <p style={{ marginBottom: 8 }}>
                Dibayarkan setelah formulir diisi dan verifikasi berkas oleh panitia PPDB.
              </p>
              <small style={{ color: 'var(--slate-500)' }}>
                Tersedia jalur beasiswa prestasi &amp; afirmasi.
              </small>
            </div>

            <div className="card">
              <span className="badge badge-blue">Jalur Pendaftaran</span>
              <h3 style={{ marginTop: 12, marginBottom: 8 }}>5 Jalur Penerimaan</h3>
              <ul className="info-list" style={{ fontSize: '.92rem' }}>
                <li>Reguler</li>
                <li>Prestasi Akademik</li>
                <li>Prestasi Non-Akademik</li>
                <li>Afirmasi</li>
                <li>Pindahan</li>
              </ul>
            </div>
          </div>

          <div className="grid-2" style={{ marginBottom: 30 }}>
            <div className="card">
              <h3>Rincian Informasi Biaya Pendidikan</h3>
              <ul className="info-list">
                {listify(ppdbInfo.info_biaya_pendidikan).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="card">
              <h3>Jadwal &amp; Persyaratan PPDB</h3>
              <p style={{ fontWeight: 600, color: 'var(--navy-900)', marginBottom: 6 }}>
                Jadwal Pelaksanaan:
              </p>
              <ul className="info-list" style={{ marginBottom: 14 }}>
                {listify(ppdbInfo.jadwal_ppdb).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
              <p style={{ fontWeight: 600, color: 'var(--navy-900)', marginBottom: 6 }}>
                Persyaratan Umum:
              </p>
              <ul className="info-list">
                {listify(ppdbInfo.syarat_pendaftaran).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div
            className="card"
            id="cek-status"
            style={{ marginBottom: 30, borderLeft: '5px solid var(--blue-600)' }}
          >
            <h3 style={{ marginBottom: 6 }}>Cek Status Pendaftaran &amp; Cetak Ulang Bukti</h3>
            <p style={{ marginTop: 0, color: 'var(--slate-600)' }}>
              Masukkan <strong>Nomor Pendaftaran</strong> (contoh: <code>PPDB-2027-0001</code>) atau{' '}
              <strong>NISN</strong> calon siswa.
            </p>
            <form
              method="get"
              action="/ppdb#cek-status"
              style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}
            >
              <input
                type="text"
                name="cek"
                className="form-control"
                style={{ maxWidth: 340 }}
                defaultValue={cekQuery}
                placeholder="Nomor Pendaftaran atau NISN..."
              />
              <button type="submit" className="btn btn-primary btn-sm">
                Cek Status
              </button>
              {cekQuery ? (
                <Link href="/ppdb#cek-status" className="btn btn-secondary btn-sm">
                  Reset
                </Link>
              ) : null}
            </form>

            {cekQuery ? (
              <div style={{ marginTop: 16 }}>
                {hasilCek ? (
                  <div className="alert alert-info" style={{ marginBottom: 0 }}>
                    <strong>Data Ditemukan:</strong> {hasilCek.nama_lengkap} (
                    {hasilCek.nomor_pendaftaran}) — Program:{' '}
                    <strong>{hasilCek.pilihan_program}</strong> — Status:{' '}
                    <span className={`badge ${ppdbStatusBadgeClass(hasilCek.status_pendaftaran)}`}>
                      {hasilCek.status_pendaftaran}
                    </span>
                    <div style={{ marginTop: 10 }}>
                      <Link
                        href={`/ppdb/cetak?no=${encodeURIComponent(hasilCek.nomor_pendaftaran)}`}
                        className="btn btn-primary btn-sm"
                      >
                        Cetak Bukti Pendaftaran
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="alert alert-warning" style={{ marginBottom: 0 }}>
                    Data pendaftar dengan nomor/NISN <strong>{cekQuery}</strong> belum ditemukan.
                  </div>
                )}
              </div>
            ) : null}
          </div>

          <div className="card" id="form-ppdb">
            <span className="badge badge-blue">Formulir Pendaftaran Online</span>
            <h2 style={{ marginTop: 10 }}>
              Formulir Pendaftaran Siswa Baru {ppdbInfo.tahun_ajaran}
            </h2>
            <p>
              Lengkapi data calon siswa dan data orang tua dengan benar. Nomor pendaftaran dan
              tanggal daftar dibuat otomatis oleh sistem.
            </p>

            {ppdbInfo.status_ppdb !== 'Buka' ? (
              <div className="alert alert-warning">
                Pendaftaran PPDB Online saat ini berstatus <strong>Tutup</strong>. Silakan hubungi
                WhatsApp sekolah untuk informasi lebih lanjut.
              </div>
            ) : null}

            <PpdbForm
              programOptions={programOptions}
              isOpen={ppdbInfo.status_ppdb === 'Buka'}
            />
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
