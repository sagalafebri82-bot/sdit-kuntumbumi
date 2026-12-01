import Link from 'next/link';
import { redirect } from 'next/navigation';
import AdminLayout from '@/components/AdminLayout';
import PpdbDetailActions from '@/components/admin/PpdbDetailActions';
import { requireAdminPage } from '@/lib/auth';
import {
  formatTanggal,
  formatWhatsappUrl,
  getProfilSekolah,
  ppdbStatusBadgeClass,
} from '@/lib/helpers';
import { getSupabaseAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function AdminPpdbDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAdminPage(['superadmin', 'admin', 'panitia_ppdb']);
  const { id } = await params;
  const profil = await getProfilSekolah();
  const supabase = getSupabaseAdmin();

  const { data } = await supabase
    .from('ppdb_pendaftar')
    .select('*, ppdb_orang_tua(*)')
    .eq('id', Number(id))
    .maybeSingle();

  if (!data) {
    redirect('/admin/ppdb');
  }

  const ortu = Array.isArray(data.ppdb_orang_tua)
    ? data.ppdb_orang_tua[0]
    : data.ppdb_orang_tua;

  const waUrl = formatWhatsappUrl(
    ortu?.no_wa_ortu || data.no_wa,
    `Assalamualaikum Bapak/Ibu ${ortu?.nama_ayah || ''}, terkait pendaftaran PPDB ananda ${
      data.nama_lengkap
    } (${data.nomor_pendaftaran})`
  );

  return (
    <AdminLayout
      session={session}
      profil={profil}
      pageTitle="Detail Pendaftar PPDB"
      activeMenu="ppdb"
    >
      <div className="card" style={{ marginBottom: 22 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div>
            <span className="badge badge-navy">{data.nomor_pendaftaran}</span>
            <span
              className={`badge ${ppdbStatusBadgeClass(data.status_pendaftaran)}`}
              style={{ marginLeft: 6 }}
            >
              {data.status_pendaftaran}
            </span>
            <h2 style={{ margin: '8px 0 4px' }}>{data.nama_lengkap}</h2>
            <small style={{ color: 'var(--slate-500)' }}>
              Tanggal Daftar: {formatTanggal(data.tanggal_daftar, true)}
            </small>
          </div>
          <div className="action-group">
            <Link href="/admin/ppdb" className="btn btn-secondary btn-sm">
              &larr; Kembali
            </Link>
            <Link
              href={`/ppdb/cetak?no=${encodeURIComponent(data.nomor_pendaftaran)}`}
              target="_blank"
              className="btn btn-primary btn-sm"
            >
              Cetak Bukti Pendaftaran
            </Link>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-success btn-sm"
            >
              Hubungi via WA
            </a>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <h3>Data Calon Siswa</h3>
          <table className="kv-table">
            <tbody>
              <tr>
                <td>Nomor Pendaftaran</td>
                <td>
                  <strong>{data.nomor_pendaftaran}</strong>
                </td>
              </tr>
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
                  {data.asal_sekolah} (Lulus {data.tahun_lulus})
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
              <tr>
                <td>Berkas Lampiran</td>
                <td>
                  {data.berkas_lampiran ? (
                    <a
                      href={data.berkas_lampiran}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm"
                    >
                      Lihat / Unduh Berkas
                    </a>
                  ) : (
                    <span style={{ color: 'var(--slate-500)' }}>Tidak ada berkas diunggah</span>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div className="card">
            <h3>Data Orang Tua / Wali</h3>
            <table className="kv-table">
              <tbody>
                <tr>
                  <td>Nama Ayah</td>
                  <td>{ortu?.nama_ayah || '-'}</td>
                </tr>
                <tr>
                  <td>Pekerjaan Ayah</td>
                  <td>{ortu?.pekerjaan_ayah || '-'}</td>
                </tr>
                <tr>
                  <td>Nama Ibu</td>
                  <td>{ortu?.nama_ibu || '-'}</td>
                </tr>
                <tr>
                  <td>Pekerjaan Ibu</td>
                  <td>{ortu?.pekerjaan_ibu || '-'}</td>
                </tr>
                <tr>
                  <td>Nomor WA Orang Tua</td>
                  <td>{ortu?.no_wa_ortu || '-'}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <PpdbDetailActions
            id={data.id}
            initialStatus={data.status_pendaftaran}
            initialCatatan={data.catatan_admin || ''}
          />
        </div>
      </div>
    </AdminLayout>
  );
}
