'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { GaleriItem } from '@/components/GalleryGrid';
import { formatTanggal, resolveMediaUrl } from '@/lib/helpers';

export default function GaleriManager({ items }: { items: GaleriItem[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<GaleriItem | null>(null);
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
      const url = editing ? `/api/admin/galeri/${editing.id}` : '/api/admin/galeri';
      const method = editing ? 'PUT' : 'POST';
      const res = await fetch(url, { method, body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal menyimpan galeri.');
      } else {
        setMessage(
          editing ? 'Data galeri berhasil diperbarui.' : 'Foto baru berhasil ditambahkan.'
        );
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

  async function handleDelete(item: GaleriItem) {
    if (!confirm(`Yakin ingin menghapus foto "${item.judul}"?`)) return;
    setError('');
    setMessage('');
    const res = await fetch(`/api/admin/galeri/${item.id}`, { method: 'DELETE' });
    if (res.ok) {
      setMessage('Foto galeri berhasil dihapus.');
      router.refresh();
    } else {
      const data = await res.json();
      setError(data.error || 'Gagal menghapus foto.');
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
            <h2 style={{ margin: 0 }}>{editing ? 'Edit Foto Galeri' : 'Tambah Foto Galeri'}</h2>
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
            key={editing ? `edit-${editing.id}` : 'new-galeri'}
            onSubmit={handleSubmit}
            encType="multipart/form-data"
          >
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="judul">
                  Judul Dokumentasi <span className="req">*</span>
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
                    defaultValue={editing?.kategori || 'Kegiatan'}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="tanggal_kegiatan">Tanggal Kegiatan</label>
                  <input
                    type="date"
                    id="tanggal_kegiatan"
                    name="tanggal_kegiatan"
                    className="form-control"
                    defaultValue={
                      editing?.tanggal_kegiatan || new Date().toISOString().slice(0, 10)
                    }
                  />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="gambar">
                  {editing ? 'Ganti Foto (Opsional)' : 'File Foto *'}
                </label>
                <input
                  type="file"
                  id="gambar"
                  name="gambar"
                  className="form-control"
                  required={!editing}
                  accept=".jpg,.jpeg,.png,.webp,.svg"
                />
              </div>
              <div className="form-group">
                <label htmlFor="deskripsi">Deskripsi Singkat</label>
                <textarea
                  id="deskripsi"
                  name="deskripsi"
                  className="form-control"
                  defaultValue={editing?.deskripsi || ''}
                />
              </div>
              <div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Simpan ke Galeri'}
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
            <h2 style={{ marginBottom: 4 }}>Dokumentasi &amp; Galeri Sekolah</h2>
            <p style={{ margin: 0, color: 'var(--slate-500)' }}>
              Tambah, ubah, atau hapus foto kegiatan serta fasilitas sekolah.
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
            + Tambah Foto Galeri
          </button>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Foto</th>
                <th>Judul &amp; Deskripsi</th>
                <th>Kategori</th>
                <th>Tanggal</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center' }}>
                    Belum ada foto galeri.
                  </td>
                </tr>
              ) : (
                items.map((g) => (
                  <tr key={g.id}>
                    <td style={{ width: 100 }}>
                      <img
                        src={resolveMediaUrl(g.gambar, '/uploads/galeri/gedung-sekolah.svg')}
                        alt=""
                        style={{ width: 88, height: 58, objectFit: 'cover', borderRadius: 8 }}
                      />
                    </td>
                    <td>
                      <strong>{g.judul}</strong>
                      <br />
                      <small style={{ color: 'var(--slate-500)' }}>{g.deskripsi}</small>
                    </td>
                    <td>
                      <span className="badge badge-blue">{g.kategori}</span>
                    </td>
                    <td>{formatTanggal(g.tanggal_kegiatan)}</td>
                    <td>
                      <div className="action-group">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            setEditing(g);
                            setShowForm(true);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(g)}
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
