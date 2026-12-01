'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function PpdbDetailActions({
  id,
  initialStatus,
  initialCatatan,
}: {
  id: number;
  initialStatus: string;
  initialCatatan: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [catatan, setCatatan] = useState(initialCatatan);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/ppdb/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status_pendaftaran: status,
          catatan_admin: catatan,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal menyimpan perubahan status.');
      } else {
        setMessage(`Status pendaftaran diperbarui menjadi "${status}".`);
        router.refresh();
      }
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!confirm('Yakin ingin menghapus data pendaftar ini secara permanen?')) return;
    const res = await fetch(`/api/admin/ppdb/${id}`, { method: 'DELETE' });
    if (res.ok) {
      router.push('/admin/ppdb');
      router.refresh();
    } else {
      const data = await res.json();
      setError(data.error || 'Gagal menghapus data.');
    }
  }

  return (
    <div className="card">
      <h3>Ubah Status Pendaftaran</h3>
      {error ? <div className="alert alert-danger">{error}</div> : null}
      {message ? <div className="alert alert-success">{message}</div> : null}

      <form onSubmit={handleSave}>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="status_pendaftaran">Status Pendaftaran</label>
            <select
              id="status_pendaftaran"
              className="form-control"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {['Menunggu Verifikasi', 'Terverifikasi', 'Diterima', 'Ditolak'].map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="catatan_admin">Catatan Panitia / Admin (Opsional)</label>
            <textarea
              id="catatan_admin"
              className="form-control"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Contoh: Berkas lengkap, jadwal observasi hari Sabtu pukul 08.00 WIB."
            />
          </div>
          <div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Menyimpan...' : 'Simpan Perubahan Status'}
            </button>
          </div>
        </div>
      </form>

      <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--slate-200)' }}>
        <button type="button" className="btn btn-danger btn-sm" onClick={handleDelete}>
          Hapus Data Pendaftar
        </button>
      </div>
    </div>
  );
}
