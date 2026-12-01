'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { formatTanggal, resolveMediaUrl } from '@/lib/helpers';

export interface BeritaRow {
  id: number;
  judul: string;
  slug: string;
  kategori: string;
  ringkasan: string;
  isi: string;
  gambar: string | null;
  status: 'publish' | 'draft';
  views: number;
  tanggal_publikasi: string;
}

export default function BeritaManager({ items }: { items: BeritaRow[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<BeritaRow | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const formData = new FormData(e.currentTarget);
      const url = editing ? `/api/admin/berita/${editing.id}` : '/api/admin/berita';
      const method = editing ? 'PUT' : 'POST';
      const res = await fetch(url, { method, body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal menyimpan berita.');
      } else {
        setMessage(editing ? 'Berita berhasil diperbarui.' : 'Berita baru berhasil ditambahkan.');
        setEditing(null);
        setShowForm(false);
        router.refresh();
      }
    } catch {
      setError('Terjadi kesalahan jaringan.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(item: BeritaRow) {
    if (!confirm(`Yakin ingin menghapus berita "${item.judul}"?`)) return;
    setError('');
    setMessage('');
    const res = await fetch(`/api/admin/berita/${item.id}`, { method: 'DELETE' });
    if (res.ok) {
      setMessage('Berita berhasil dihapus.');
      router.refresh();
    } else {
      const data = await res.json();
      setError(data.error || 'Gagal menghapus berita.');
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {error ? <div className="alert alert-danger">{error}</div> : null}
      {message ? <div className="alert alert-success">{message}</div> : null}

      {showForm || editing ? (
        <div className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16,
            }}
          >
            <h2 style={{ margin: 0 }}>{editing ? 'Edit Berita' : 'Tambah Berita Baru'}</h2>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setEditing(null);
                setShowForm(false);
              }}
            >
              Tutup Form
            </button>
          </div>
          <form
            key={editing ? `edit-${editing.id}` : 'new-berita'}
            onSubmit={handleSubmit}
            encType="multipart/form-data"
          >
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="judul">
                  Judul Berita <span className="req">*</span>
                </label>
                <input
                  type="text"
                  id="judul"
                  name="judul"
                  className="form-control"
                  required
                  defaultValue={editing?.judul || ''}
                />
              </div>
              <div className="form-grid form-grid-2">
                <div className="form-group">
                  <label htmlFor="kategori">Kategori</label>
                  <input
                    type="text"
                    id="kategori"
                    name="kategori"
                    className="form-control"
                    defaultValue={editing?.kategori || 'Berita Sekolah'}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="tanggal_publikasi">Tanggal Publikasi</label>
                  <input
                    type="date"
                    id="tanggal_publikasi"
                    name="tanggal_publikasi"
                    className="form-control"
                    defaultValue={
                      editing?.tanggal_publikasi || new Date().toISOString().slice(0, 10)
                    }
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="status">Status</label>
                  <select
                    id="status"
                    name="status"
                    className="form-control"
                    defaultValue={editing?.status || 'publish'}
                  >
                    <option value="publish">Publish (Tampil di Website)</option>
                    <option value="draft">Draft (Simpan Konsep)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="gambar">Gambar Sampul (Opsional, maks 2 MB)</label>
                  <input
                    type="file"
                    id="gambar"
                    name="gambar"
                    className="form-control"
                    accept=".jpg,.jpeg,.png,.webp,.svg"
                  />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="ringkasan">
                  Ringkasan Singkat <span className="req">*</span>
                </label>
                <textarea
                  id="ringkasan"
                  name="ringkasan"
                  className="form-control"
                  required
                  defaultValue={editing?.ringkasan || ''}
                />
              </div>
              <div className="form-group">
                <label htmlFor="isi">
                  Isi Berita Lengkap <span className="req">*</span>
                </label>
                <textarea
                  id="isi"
                  name="isi"
                  className="form-control"
                  style={{ minHeight: 180 }}
                  required
                  defaultValue={editing?.isi || ''}
                />
              </div>
              <div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Simpan Berita'}
                </button>
              </div>
            </div>
          </form>
        </div>
      ) : null}

      <div className="card">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            marginBottom: 18,
          }}
        >
          <div>
            <h2 style={{ marginBottom: 4 }}>Daftar Berita &amp; Pengumuman</h2>
            <p style={{ margin: 0, color: 'var(--slate-500)' }}>
              Kelola artikel, prestasi siswa, dan pengumuman resmi sekolah.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
          >
            + Tambah Berita
          </button>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Gambar</th>
                <th>Judul &amp; Kategori</th>
                <th>Tanggal</th>
                <th>Status</th>
                <th>Dibaca</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center' }}>
                    Belum ada data berita.
                  </td>
                </tr>
              ) : (
                items.map((b) => (
                  <tr key={b.id}>
                    <td style={{ width: 96 }}>
                      <img
                        src={resolveMediaUrl(b.gambar, '/uploads/berita/ppdb-2027.svg')}
                        alt=""
                        style={{ width: 84, height: 54, objectFit: 'cover', borderRadius: 8 }}
                      />
                    </td>
                    <td>
                      <strong>{b.judul}</strong>
                      <br />
                      <span className="badge badge-blue" style={{ marginTop: 4 }}>
                        {b.kategori}
                      </span>
                    </td>
                    <td>{formatTanggal(b.tanggal_publikasi)}</td>
                    <td>
                      <span
                        className={`badge ${
                          b.status === 'publish' ? 'badge-success' : 'badge-warning'
                        }`}
                      >
                        {b.status === 'publish' ? 'Publish' : 'Draft'}
                      </span>
                    </td>
                    <td>{b.views}x</td>
                    <td>
                      <div className="action-group">
                        <Link
                          href={`/berita/${b.slug}`}
                          target="_blank"
                          className="btn btn-secondary btn-sm"
                        >
                          Detail
                        </Link>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            setEditing(b);
                            setShowForm(true);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(b)}
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
