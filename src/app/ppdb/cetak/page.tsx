import Link from 'next/link';
import { redirect } from 'next/navigation';
import PrintButton from '@/components/PrintButton';
import SchoolLogo from '@/components/SchoolLogo';
import {
  formatRupiah,
  formatTanggal,
  getPengaturanPPDB,
  getProfilSekolah,
  ppdbStatusBadgeClass,
} from '@/lib/helpers';
import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function CetakBuktiPage({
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
    <>
      <div
        className="container no-print"
        style={{
          marginTop: 20,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          gap: 10,
          maxWidth: 820,
        }}
      >
        <Link href="/ppdb" className="btn btn-secondary btn-sm">
          &larr; Kembali ke PPDB
        </Link>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link href="/" className="btn btn-secondary btn-sm">
            Beranda
          </Link>
          <PrintButton />
        </div>
      </div>

      <div className="print-sheet">
        <div className="print-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <SchoolLogo profil={profil} className="brand-logo" />
            <div>
              <h2 style={{ margin: 0, fontSize: '1.3rem' }}>{profil.nama_sekolah}</h2>
              <div style={{ fontSize: '.86rem', color: 'var(--slate-600)' }}>{profil.alamat}</div>
              <div style={{ fontSize: '.82rem', color: 'var(--slate-500)' }}>
                WA: {profil.whatsapp} • Email: {profil.email}
              </div>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span className="badge badge-navy">PPDB {ppdbInfo.tahun_ajaran}</span>
            <div style={{ fontSize: '.82rem', marginTop: 6, color: 'var(--slate-600)' }}>
              Bukti Pendaftaran Online
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            background: 'var(--blue-50)',
            padding: '14px 18px',
            borderRadius: 12,
            marginBottom: 20,
          }}
        >
          <div>
            <div style={{ fontSize: '.78rem', color: 'var(--slate-500)', fontWeight: 700 }}>
              NOMOR PENDAFTARAN
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--navy-900)' }}>
              {data.nomor_pendaftaran}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '.78rem', color: 'var(--slate-500)', fontWeight: 700 }}>
              STATUS PENDAFTARAN
            </div>
            <span className={`badge ${ppdbStatusBadgeClass(data.status_pendaftaran)}`}>
              {data.status_pendaftaran}
            </span>
          </div>
          <div>
            <div style={{ fontSize: '.78rem', color: 'var(--slate-500)', fontWeight: 700 }}>
              TANGGAL DAFTAR
            </div>
            <strong>{formatTanggal(data.tanggal_daftar, true)}</strong>
          </div>
        </div>

        <h3 style={{ marginBottom: 8 }}>1. Data Calon Siswa</h3>
        <table className="kv-table">
          <tbody>
            <tr>
              <td>Nama Lengkap</td>
              <td>{data.nama_lengkap}</td>
            </tr>
            <tr>
              <td>NISN</td>
              <td>{data.nisn}</td>
            </tr>
            <tr>
              <td>Tempat, Tanggal Lahir</td>
              <td>
                {data.tempat_lahir}, {formatTanggal(data.tanggal_lahir)}
              </td>
            </tr>
            <tr>
              <td>Jenis Kelamin</td>
              <td>{data.jenis_kelamin}</td>
            </tr>
            <tr>
              <td>Agama</td>
              <td>{data.agama}</td>
            </tr>
            <tr>
              <td>Alamat Lengkap</td>
              <td>{data.alamat_lengkap}</td>
            </tr>
            <tr>
              <td>Nomor WhatsApp</td>
              <td>{data.no_wa}</td>
            </tr>
            <tr>
              <td>Email</td>
              <td>{data.email}</td>
            </tr>
            <tr>
              <td>Asal Sekolah</td>
              <td>
                {data.asal_sekolah} (Tahun Lulus: {data.tahun_lulus})
              </td>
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
              <td>Catatan Tambahan</td>
              <td>{data.catatan_tambahan || '-'}</td>
            </tr>
          </tbody>
        </table>

        <h3 style={{ marginBottom: 8 }}>2. Data Orang Tua / Wali</h3>
        <table className="kv-table">
          <tbody>
            <tr>
              <td>Nama Ayah</td>
              <td>
                {ortu?.nama_ayah || '-'} ({ortu?.pekerjaan_ayah || '-'})
              </td>
            </tr>
            <tr>
              <td>Nama Ibu</td>
              <td>
                {ortu?.nama_ibu || '-'} ({ortu?.pekerjaan_ibu || '-'})
              </td>
            </tr>
            <tr>
              <td>Nomor WhatsApp Orang Tua</td>
              <td>{ortu?.no_wa_ortu || '-'}</td>
            </tr>
          </tbody>
        </table>

        {data.catatan_admin ? (
          <div className="alert alert-info">
            <strong>Catatan Panitia PPDB:</strong> {data.catatan_admin}
          </div>
        ) : null}

        <div
          style={{
            marginTop: 26,
            paddingTop: 16,
            borderTop: '1px dashed var(--slate-200)',
            display: 'flex',
            justifyContent: 'space-between',
            gap: 20,
            fontSize: '.86rem',
          }}
        >
          <div>
            <strong>Catatan Penting:</strong>
            <ul style={{ margin: '6px 0 0', paddingLeft: 18, color: 'var(--slate-600)' }}>
              <li>Tunjukkan bukti pendaftaran ini saat verifikasi berkas di sekretariat PPDB.</li>
              <li>Biaya formulir pendaftaran sebesar {formatRupiah(ppdbInfo.biaya_pendaftaran)}.</li>
              <li>Informasi jadwal observasi akan disampaikan melalui WhatsApp resmi sekolah.</li>
            </ul>
          </div>
          <div style={{ textAlign: 'center', minWidth: 190 }}>
            <div>{formatTanggal(new Date().toISOString())}</div>
            <div style={{ marginBottom: 46, color: 'var(--slate-500)' }}>Panitia PPDB</div>
            <strong>{profil.nama_sekolah}</strong>
          </div>
        </div>
      </div>
    </>
  );
}
