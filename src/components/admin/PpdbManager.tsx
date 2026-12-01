'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { formatTanggal, PengaturanPPDB, ppdbStatusBadgeClass } from '@/lib/helpers';

export interface PpdbListRow {
  id: number;
  nomor_pendaftaran: string;
  nama_lengkap: string;
  nisn: string;
  asal_sekolah: string;
  pilihan_program: string;
  jalur_pendaftaran: string;
  no_wa: string;
  status_pendaftaran: string;
  tanggal_daftar: string;
  ppdb_orang_tua?: { no_wa_ortu?: string } | Array<{ no_wa_ortu?: string }> | null;
}

export default function PpdbManager({
  items,
  ppdbInfo,
  filters,
}: {
  items: PpdbListRow[];
  ppdbInfo: PengaturanPPDB;
  filters: { q: string; status: string; jalur: string };
}) {
  const router = useRouter();
  const [loadingSettings, setLoadingSettings] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handleDelete(row: PpdbListRow) {
    if (!confirm(`Hapus data pendaftar ${row.nama_lengkap} (${row.nomor_pendaftaran})?`)) return;
    const res = await fetch(`/api/admin/ppdb/${row.id}`, { method: 'DELETE' });
    if (res.ok) {
      setMessage('Data pendaftar berhasil dihapus.');
      router.refresh();
    } else {
      const data = await res.json();
      setError(data.error || 'Gagal menghapus data.');
    }
  }

  async function handleSaveSettings(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoadingSettings(true);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch('/api/admin/ppdb/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tahun_ajaran: fd.get('tahun_ajaran'),
          status_ppdb: fd.get('status_ppdb'),
          kuota_siswa: Number(fd.get('kuota_siswa')),
          biaya_pendaftaran: Number(fd.get('biaya_pendaftaran')),
          info_biaya_pendidikan: fd.get('info_biaya_pendidikan'),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal menyimpan pengaturan PPDB.');
      } else {
        setMessage('Pengaturan kuota & biaya PPDB berhasil diperbarui.');
        router.refresh();
      }
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoadingSettings(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {error ? <div className="alert alert-danger">{error}</div> : null}
      {message ? <div className="alert alert-success">{message}</div> : null}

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
            <h2 style={{ marginBottom: 4 }}>Data Pendaftar Siswa Baru</h2>
            <p style={{ margin: 0, color: 'var(--slate-500)' }}>
              Filter, verifikasi status, cetak bukti, atau kelola data calon siswa.
            </p>
          </div>
          <Link href="/ppdb" target="_blank" className="btn btn-secondary btn-sm">
            Lihat Halaman PPDB Publik
          </Link>
        </div>

        <form method="get" className="form-grid form-grid-2" style={{ marginBottom: 18 }}>
          <div className="form-group">
            <label htmlFor="q">Cari Nama / No. Pendaftaran / NISN</label>
            <input
              type="text"
              id="q"
              name="q"
              className="form-control"
              defaultValue={filters.q}
              placeholder="Ketik kata kunci..."
            />
          </div>
          <div className="form-grid form-grid-2">
            <div className="form-group">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                className="form-control"
                defaultValue={filters.status}
              >
                <option value="">Semua Status</option>
                {['Menunggu Verifikasi', 'Terverifikasi', 'Diterima', 'Ditolak'].map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="jalur">Jalur</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <select
                  id="jalur"
                  name="jalur"
                  className="form-control"
                  defaultValue={filters.jalur}
                >
                  <option value="">Semua Jalur</option>
                  {[
                    'Reguler',
                    'Prestasi Akademik',
                    'Prestasi Non-Akademik',
                    'Afirmasi',
                    'Pindahan',
                  ].map((jl) => (
                    <option key={jl} value={jl}>
                      {jl}
                    </option>
                  ))}
                </select>
                <button type="submit" className="btn btn-primary btn-sm">
                  Filter
                </button>
                {filters.q || filters.status || filters.jalur ? (
                  <Link href="/admin/ppdb" className="btn btn-secondary btn-sm">
                    Reset
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </form>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>No. Pendaftaran</th>
                <th>Nama Calon Siswa</th>
                <th>Asal Sekolah</th>
                <th>Program &amp; Jalur</th>
                <th>WA Ortu</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center' }}>
                    Tidak ada data pendaftar yang cocok.
                  </td>
                </tr>
              ) : (
                items.map((p) => {
                  const ortu = Array.isArray(p.ppdb_orang_tua)
                    ? p.ppdb_orang_tua[0]
                    : p.ppdb_orang_tua;
                  return (
                    <tr key={p.id}>
                      <td>
                        <strong>{p.nomor_pendaftaran}</strong>
                        <br />
                        <small style={{ color: 'var(--slate-500)' }}>
                          {formatTanggal(p.tanggal_daftar)}
                        </small>
                      </td>
                      <td>
                        <strong>{p.nama_lengkap}</strong>
                        <br />
                        <small style={{ color: 'var(--slate-500)' }}>NISN: {p.nisn}</small>
                      </td>
                      <td>{p.asal_sekolah}</td>
                      <td>
                        {p.pilihan_program}
                        <br />
                        <small style={{ color: 'var(--slate-500)' }}>{p.jalur_pendaftaran}</small>
                      </td>
                      <td>{ortu?.no_wa_ortu || p.no_wa}</td>
                      <td>
                        <span className={`badge ${ppdbStatusBadgeClass(p.status_pendaftaran)}`}>
                          {p.status_pendaftaran}
                        </span>
                      </td>
                      <td>
                        <div className="action-group">
                          <Link
                            href={`/admin/ppdb/${p.id}`}
                            className="btn btn-primary btn-sm"
                          >
                            Detail
                          </Link>
                          <Link
                            href={`/ppdb/cetak?no=${encodeURIComponent(p.nomor_pendaftaran)}`}
                            target="_blank"
                            className="btn btn-secondary btn-sm"
                          >
                            Cetak
                          </Link>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(p)}
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: 6 }}>Pengaturan Kuota &amp; Biaya PPDB</h2>
        <p style={{ marginTop: 0, color: 'var(--slate-500)' }}>
          Atur tahun ajaran aktif, status buka/tutup pendaftaran, kuota siswa baru, dan rincian
          biaya.
        </p>

        <form onSubmit={handleSaveSettings}>
          <div className="form-grid form-grid-2">
            <div className="form-group">
              <label htmlFor="tahun_ajaran">Tahun Ajaran PPDB</label>
              <input
                type="text"
                id="tahun_ajaran"
                name="tahun_ajaran"
                className="form-control"
                defaultValue={ppdbInfo.tahun_ajaran}
              />
            </div>
            <div className="form-group">
              <label htmlFor="status_ppdb">Status PPDB</label>
              <select
                id="status_ppdb"
                name="status_ppdb"
                className="form-control"
                defaultValue={ppdbInfo.status_ppdb}
              >
                <option value="Buka">Buka</option>
                <option value="Tutup">Tutup</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="kuota_siswa">Kuota Siswa Baru</label>
              <input
                type="number"
                id="kuota_siswa"
                name="kuota_siswa"
                className="form-control"
                min={1}
                defaultValue={ppdbInfo.kuota_siswa}
              />
            </div>
            <div className="form-group">
              <label htmlFor="biaya_pendaftaran">Biaya Pendaftaran (Rp)</label>
              <input
                type="number"
                id="biaya_pendaftaran"
                name="biaya_pendaftaran"
                className="form-control"
                min={0}
                defaultValue={ppdbInfo.biaya_pendaftaran}
              />
            </div>
          </div>
          <div className="form-group" style={{ marginTop: 14 }}>
            <label htmlFor="info_biaya_pendidikan">
              Informasi Rincian Biaya Pendidikan (1 poin per baris)
            </label>
            <textarea
              id="info_biaya_pendidikan"
              name="info_biaya_pendidikan"
              className="form-control"
              defaultValue={ppdbInfo.info_biaya_pendidikan}
            />
          </div>
          <div style={{ marginTop: 16 }}>
            <button type="submit" className="btn btn-primary" disabled={loadingSettings}>
              {loadingSettings ? 'Menyimpan...' : 'Simpan Pengaturan PPDB'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
