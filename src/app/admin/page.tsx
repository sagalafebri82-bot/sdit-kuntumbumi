import Link from 'next/link';
import AdminLayout from '@/components/AdminLayout';
import QuickBrandForm from '@/components/admin/QuickBrandForm';
import { requireAdminPage, roleLabel } from '@/lib/auth';
import {
  formatTanggal,
  getPengaturanPPDB,
  getProfilSekolah,
  ppdbStatusBadgeClass,
} from '@/lib/helpers';
import { getSupabaseAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireAdminPage();
  const sp = await searchParams;
  const denied = sp.denied === '1';

  const profil = await getProfilSekolah();
  const ppdbInfo = await getPengaturanPPDB();
  const supabase = getSupabaseAdmin();

  const [
    totalRes,
    menungguRes,
    verifRes,
    diterimaRes,
    ditolakRes,
    beritaRes,
    galeriRes,
    pesanRes,
    latestPpdbRes,
  ] = await Promise.all([
    supabase.from('ppdb_pendaftar').select('*', { count: 'exact', head: true }),
    supabase
      .from('ppdb_pendaftar')
      .select('*', { count: 'exact', head: true })
      .eq('status_pendaftaran', 'Menunggu Verifikasi'),
    supabase
      .from('ppdb_pendaftar')
      .select('*', { count: 'exact', head: true })
      .eq('status_pendaftaran', 'Terverifikasi'),
    supabase
      .from('ppdb_pendaftar')
      .select('*', { count: 'exact', head: true })
      .eq('status_pendaftaran', 'Diterima'),
    supabase
      .from('ppdb_pendaftar')
      .select('*', { count: 'exact', head: true })
      .eq('status_pendaftaran', 'Ditolak'),
    supabase.from('berita').select('*', { count: 'exact', head: true }),
    supabase.from('galeri').select('*', { count: 'exact', head: true }),
    supabase
      .from('kontak_pesan')
      .select('*', { count: 'exact', head: true })
      .eq('status_baca', 'Belum Dibaca'),
    supabase
      .from('ppdb_pendaftar')
      .select(
        'id, nomor_pendaftaran, nama_lengkap, pilihan_program, jalur_pendaftaran, status_pendaftaran, tanggal_daftar'
      )
      .order('id', { ascending: false })
      .limit(6),
  ]);

  let recentLogs: Array<{
    id: number;
    created_at: string;
    username: string;
    role: string;
    aksi: string;
    detail: string | null;
  }> = [];
  if (session.role === 'superadmin') {
    const logsRes = await supabase
      .from('activity_logs')
      .select('id, created_at, username, role, aksi, detail')
      .order('id', { ascending: false })
      .limit(10);
    recentLogs = logsRes.data || [];
  }

  const canPpdb = ['superadmin', 'admin', 'panitia_ppdb'].includes(session.role);
  const canContent = ['superadmin', 'admin', 'editor'].includes(session.role);
  const canAdmin = ['superadmin', 'admin'].includes(session.role);
  const isSuperAdmin = session.role === 'superadmin';

  return (
    <AdminLayout
      session={session}
      profil={profil}
      pageTitle="Dashboard Statistik"
      activeMenu="dashboard"
    >
      {denied ? (
        <div className="alert alert-danger">
          Akses ditolak. Peran akun Anda tidak memiliki izin membuka halaman tersebut.
        </div>
      ) : null}

      {canPpdb ? (
        <div className="grid-4" style={{ marginBottom: 24 }}>
          <div className="stat-card">
            <div className="stat-label">Total Pendaftar PPDB</div>
            <div className="stat-value">{totalRes.count || 0}</div>
            <small style={{ color: 'var(--slate-500)' }}>
              Kuota: {ppdbInfo.kuota_siswa} siswa
            </small>
          </div>
          <div className="stat-card">
            <div className="stat-label">Menunggu Verifikasi</div>
            <div className="stat-value" style={{ color: '#b45309' }}>
              {menungguRes.count || 0}
            </div>
            <small style={{ color: 'var(--slate-500)' }}>
              Terverifikasi: {verifRes.count || 0}
            </small>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pendaftar Diterima</div>
            <div className="stat-value" style={{ color: 'var(--green-600)' }}>
              {diterimaRes.count || 0}
            </div>
            <small style={{ color: 'var(--slate-500)' }}>
              Tahun Ajaran {ppdbInfo.tahun_ajaran}
            </small>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pendaftar Ditolak</div>
            <div className="stat-value" style={{ color: 'var(--red-600)' }}>
              {ditolakRes.count || 0}
            </div>
            <small style={{ color: 'var(--slate-500)' }}>Status akhir seleksi</small>
          </div>
        </div>
      ) : null}

      <div className="grid-3" style={{ marginBottom: 26 }}>
        {canContent ? (
          <>
            <div className="stat-card">
              <div className="stat-label">Total Berita Sekolah</div>
              <div className="stat-value">{beritaRes.count || 0}</div>
              <div style={{ marginTop: 10 }}>
                <Link href="/admin/berita" className="btn btn-secondary btn-sm">
                  Kelola Berita
                </Link>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total Foto Galeri</div>
              <div className="stat-value">{galeriRes.count || 0}</div>
              <div style={{ marginTop: 10 }}>
                <Link href="/admin/galeri" className="btn btn-secondary btn-sm">
                  Kelola Galeri
                </Link>
              </div>
            </div>
          </>
        ) : null}

        {canAdmin ? (
          <div className="stat-card">
            <div className="stat-label">Pesan Kontak Belum Dibaca</div>
            <div className="stat-value" style={{ color: 'var(--blue-600)' }}>
              {pesanRes.count || 0}
            </div>
            <div style={{ marginTop: 10 }}>
              <Link href="/admin/pesan" className="btn btn-secondary btn-sm">
                Buka Kotak Pesan
              </Link>
            </div>
          </div>
        ) : null}
      </div>

      {canAdmin ? <QuickBrandForm profil={profil} /> : null}

      {canPpdb ? (
        <div className="card">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              marginBottom: 16,
            }}
          >
            <div>
              <h2 style={{ marginBottom: 4 }}>Pendaftar PPDB Terbaru</h2>
              <p style={{ margin: 0, color: 'var(--slate-500)', fontSize: '.9rem' }}>
                Ringkasan pendaftar masuk terbaru yang perlu ditinjau panitia.
              </p>
            </div>
            <Link href="/admin/ppdb" className="btn btn-primary btn-sm">
              Lihat Semua Data PPDB
            </Link>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>No. Pendaftaran</th>
                  <th>Nama Calon Siswa</th>
                  <th>Program</th>
                  <th>Jalur</th>
                  <th>Status</th>
                  <th>Tanggal Daftar</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {!latestPpdbRes.data || latestPpdbRes.data.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center' }}>
                      Belum ada pendaftar PPDB.
                    </td>
                  </tr>
                ) : (
                  latestPpdbRes.data.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <strong>{row.nomor_pendaftaran}</strong>
                      </td>
                      <td>{row.nama_lengkap}</td>
                      <td>{row.pilihan_program}</td>
                      <td>{row.jalur_pendaftaran}</td>
                      <td>
                        <span className={`badge ${ppdbStatusBadgeClass(row.status_pendaftaran)}`}>
                          {row.status_pendaftaran}
                        </span>
                      </td>
                      <td>{formatTanggal(row.tanggal_daftar, true)}</td>
                      <td>
                        <div className="action-group">
                          <Link
                            href={`/admin/ppdb/${row.id}`}
                            className="btn btn-secondary btn-sm"
                          >
                            Detail
                          </Link>
                          <Link
                            href={`/ppdb/cetak?no=${encodeURIComponent(row.nomor_pendaftaran)}`}
                            target="_blank"
                            className="btn btn-primary btn-sm"
                          >
                            Cetak
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {isSuperAdmin ? (
        <>
          <div className="grid-2" style={{ marginTop: 24, marginBottom: 24 }}>
            <div className="card card-navy">
              <span className="badge badge-light">Khusus Super Admin</span>
              <h2 style={{ marginTop: 10, marginBottom: 6 }}>Backup Database (.sql)</h2>
              <p style={{ color: 'rgba(255,255,255,.85)' }}>
                Unduh seluruh tabel dan data database secara otomatis ke browser Anda.
              </p>
              <a href="/api/admin/backup?type=db" className="btn btn-accent btn-sm">
                Download Backup DB (.sql)
              </a>
            </div>
            <div className="card">
              <span className="badge badge-blue">Khusus Super Admin</span>
              <h2 style={{ marginTop: 10, marginBottom: 6 }}>Backup Website Lengkap (.zip)</h2>
              <p style={{ color: 'var(--slate-600)' }}>
                Unduh seluruh file media storage beserta database SQL &amp; JSON dalam satu file
                ZIP.
              </p>
              <a href="/api/admin/backup?type=web" className="btn btn-primary btn-sm">
                Download Backup Lengkap (.zip)
              </a>
            </div>
          </div>

          <div className="card">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                marginBottom: 16,
              }}
            >
              <div>
                <h2 style={{ marginBottom: 4 }}>Log Aktivitas Terbaru</h2>
                <p style={{ margin: 0, color: 'var(--slate-500)', fontSize: '.9rem' }}>
                  Hanya dapat dilihat oleh Super Admin. Mencatat login, edit data, akun, dan backup.
                </p>
              </div>
              <Link href="/admin/backup" className="btn btn-secondary btn-sm">
                Lihat Semua Log &amp; Backup
              </Link>
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Waktu</th>
                    <th>Pengguna</th>
                    <th>Role</th>
                    <th>Aksi</th>
                    <th>Detail</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLogs.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center' }}>
                        Belum ada catatan aktivitas.
                      </td>
                    </tr>
                  ) : (
                    recentLogs.map((log) => (
                      <tr key={log.id}>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          {formatTanggal(log.created_at, true)}
                        </td>
                        <td>
                          <strong>{log.username}</strong>
                        </td>
                        <td>
                          <span className="badge badge-blue">{roleLabel(log.role)}</span>
                        </td>
                        <td>
                          <strong>{log.aksi}</strong>
                        </td>
                        <td>{log.detail || '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}
    </AdminLayout>
  );
}
