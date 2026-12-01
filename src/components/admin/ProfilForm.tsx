'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ProfilSekolah, resolveMediaUrl } from '@/lib/helpers';

export default function ProfilForm({ profil }: { profil: ProfilSekolah }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const formData = new FormData(e.currentTarget);
      const res = await fetch('/api/admin/profil', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal menyimpan perubahan profil.');
      } else {
        setSuccess('Profil sekolah berhasil diperbarui.');
        router.refresh();
      }
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <h2 style={{ marginBottom: 6 }}>Identitas, Sambutan, Visi Misi &amp; Program Sekolah</h2>
      <p style={{ marginTop: 0, color: 'var(--slate-500)' }}>
        Perubahan di halaman ini langsung tampil pada website publik.
      </p>

      {error ? <div className="alert alert-danger">{error}</div> : null}
      {success ? <div className="alert alert-success">{success}</div> : null}

      <form onSubmit={handleSubmit} encType="multipart/form-data">
        <h3 className="form-section-title">Identitas Dasar &amp; Logo Sekolah</h3>
        <div className="form-grid form-grid-2">
          <div className="form-group">
            <label htmlFor="nama_sekolah">
              Nama Sekolah <span className="req">*</span>
            </label>
            <input
              type="text"
              id="nama_sekolah"
              name="nama_sekolah"
              className="form-control"
              required
              defaultValue={profil.nama_sekolah}
            />
          </div>
          <div className="form-group">
            <label htmlFor="subjudul_brand">Subjudul Header</label>
            <input
              type="text"
              id="subjudul_brand"
              name="subjudul_brand"
              className="form-control"
              defaultValue={profil.subjudul_brand}
            />
          </div>
          <div className="form-group">
            <label htmlFor="inisial_logo">Inisial Logo (jika tanpa gambar)</label>
            <input
              type="text"
              id="inisial_logo"
              name="inisial_logo"
              className="form-control"
              maxLength={6}
              defaultValue={profil.inisial_logo}
            />
          </div>
          <div className="form-group">
            <label htmlFor="logo_sekolah">Upload Logo Sekolah (Opsional)</label>
            <input
              type="file"
              id="logo_sekolah"
              name="logo_sekolah"
              className="form-control"
              accept=".jpg,.jpeg,.png,.webp,.svg"
            />
            {profil.logo_sekolah ? (
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontWeight: 500,
                  fontSize: '.84rem',
                  marginTop: 4,
                  cursor: 'pointer',
                }}
              >
                <input type="checkbox" name="hapus_logo" value="1" /> Hapus logo gambar (pakai
                inisial)
              </label>
            ) : null}
          </div>
          <div className="form-group">
            <label htmlFor="foto_sekolah">Upload Foto Sekolah / Hero Beranda (Opsional)</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <img
                src={resolveMediaUrl(profil.foto_sekolah, '/uploads/galeri/gedung-sekolah.svg')}
                alt="Foto Sekolah"
                style={{
                  width: 68,
                  height: 44,
                  objectFit: 'cover',
                  borderRadius: 8,
                  border: '1px solid var(--slate-200)',
                  flexShrink: 0,
                }}
              />
              <input
                type="file"
                id="foto_sekolah"
                name="foto_sekolah"
                className="form-control"
                accept=".jpg,.jpeg,.png,.webp,.svg"
              />
            </div>
            {profil.foto_sekolah &&
            profil.foto_sekolah !== '/uploads/galeri/gedung-sekolah.svg' ? (
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontWeight: 500,
                  fontSize: '.84rem',
                  marginTop: 4,
                  cursor: 'pointer',
                }}
              >
                <input type="checkbox" name="hapus_foto_sekolah" value="1" /> Kembalikan foto
                bawaan
              </label>
            ) : null}
          </div>
          <div className="form-group">
            <label htmlFor="jenjang">
              Jenjang Sekolah <span className="req">*</span>
            </label>
            <input
              type="text"
              id="jenjang"
              name="jenjang"
              className="form-control"
              required
              defaultValue={profil.jenjang}
            />
          </div>
          <div className="form-group">
            <label htmlFor="tagline">
              Tagline <span className="req">*</span>
            </label>
            <input
              type="text"
              id="tagline"
              name="tagline"
              className="form-control"
              required
              defaultValue={profil.tagline}
            />
          </div>
          <div className="form-group">
            <label htmlFor="jam_operasional">Jam Operasional</label>
            <input
              type="text"
              id="jam_operasional"
              name="jam_operasional"
              className="form-control"
              defaultValue={profil.jam_operasional}
            />
          </div>
        </div>

        <div className="form-group" style={{ marginTop: 14 }}>
          <label htmlFor="deskripsi_singkat">Deskripsi Singkat Sekolah</label>
          <textarea
            id="deskripsi_singkat"
            name="deskripsi_singkat"
            className="form-control"
            defaultValue={profil.deskripsi_singkat}
          />
        </div>

        <div className="form-group" style={{ marginTop: 14 }}>
          <label htmlFor="tentang_sekolah">Tentang Sekolah (Halaman Profil)</label>
          <textarea
            id="tentang_sekolah"
            name="tentang_sekolah"
            className="form-control"
            defaultValue={profil.tentang_sekolah}
          />
        </div>

        <h3 className="form-section-title">Sambutan Kepala Sekolah</h3>
        <div className="form-grid form-grid-2">
          <div className="form-group">
            <label htmlFor="nama_kepsek">Nama Kepala Sekolah</label>
            <input
              type="text"
              id="nama_kepsek"
              name="nama_kepsek"
              className="form-control"
              defaultValue={profil.nama_kepsek}
            />
          </div>
          <div className="form-group">
            <label htmlFor="foto_kepsek">Foto Kepala Sekolah (Opsional)</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <img
                src={resolveMediaUrl(profil.foto_kepsek, '/uploads/profil/kepala-sekolah.svg')}
                alt="Foto Kepala Sekolah"
                style={{
                  width: 48,
                  height: 48,
                  objectFit: 'cover',
                  borderRadius: 10,
                  border: '1px solid var(--slate-200)',
                  flexShrink: 0,
                }}
              />
              <input
                type="file"
                id="foto_kepsek"
                name="foto_kepsek"
                className="form-control"
                accept=".jpg,.jpeg,.png,.webp,.svg"
              />
            </div>
          </div>
        </div>
        <div className="form-group" style={{ marginTop: 14 }}>
          <label htmlFor="sambutan_kepsek">Isi Sambutan Kepala Sekolah</label>
          <textarea
            id="sambutan_kepsek"
            name="sambutan_kepsek"
            className="form-control"
            style={{ minHeight: 150 }}
            defaultValue={profil.sambutan_kepsek}
          />
        </div>

        <h3 className="form-section-title">Visi, Misi, Program, Fasilitas &amp; Ekstrakurikuler</h3>
        <div className="form-grid form-grid-2">
          <div className="form-group">
            <label htmlFor="visi">Visi Sekolah</label>
            <textarea id="visi" name="visi" className="form-control" defaultValue={profil.visi} />
          </div>
          <div className="form-group">
            <label htmlFor="misi">Misi Sekolah (1 poin per baris)</label>
            <textarea id="misi" name="misi" className="form-control" defaultValue={profil.misi} />
          </div>
        </div>

        <div className="form-group" style={{ marginTop: 14 }}>
          <label htmlFor="program_unggulan">
            Program / Jurusan Unggulan (format: <code>Nama Program|Deskripsi</code> per baris)
          </label>
          <textarea
            id="program_unggulan"
            name="program_unggulan"
            className="form-control"
            defaultValue={profil.program_unggulan}
          />
        </div>

        <div className="form-grid form-grid-2" style={{ marginTop: 14 }}>
          <div className="form-group">
            <label htmlFor="fasilitas">
              Fasilitas Sekolah (format: <code>Nama|Deskripsi</code> per baris)
            </label>
            <textarea
              id="fasilitas"
              name="fasilitas"
              className="form-control"
              defaultValue={profil.fasilitas}
            />
          </div>
          <div className="form-group">
            <label htmlFor="ekstrakurikuler">
              Ekstrakurikuler (format: <code>Nama|Deskripsi</code> per baris)
            </label>
            <textarea
              id="ekstrakurikuler"
              name="ekstrakurikuler"
              className="form-control"
              defaultValue={profil.ekstrakurikuler}
            />
          </div>
        </div>

        <h3 className="form-section-title">Alamat, Denah &amp; Kontak Sekolah</h3>
        <div className="form-grid form-grid-2">
          <div className="form-group">
            <label htmlFor="alamat">Alamat Lengkap</label>
            <input
              type="text"
              id="alamat"
              name="alamat"
              className="form-control"
              defaultValue={profil.alamat}
            />
          </div>
          <div className="form-group">
            <label htmlFor="whatsapp">Nomor WhatsApp</label>
            <input
              type="text"
              id="whatsapp"
              name="whatsapp"
              className="form-control"
              defaultValue={profil.whatsapp}
            />
          </div>
          <div className="form-group">
            <label htmlFor="telepon">Telepon</label>
            <input
              type="text"
              id="telepon"
              name="telepon"
              className="form-control"
              defaultValue={profil.telepon}
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">
              Email Resmi <span className="req">*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              className="form-control"
              required
              defaultValue={profil.email}
            />
          </div>
          <div className="form-group">
            <label htmlFor="instagram">Instagram</label>
            <input
              type="text"
              id="instagram"
              name="instagram"
              className="form-control"
              defaultValue={profil.instagram}
            />
          </div>
          <div className="form-group">
            <label htmlFor="link_maps">Link Google Maps (Opsional)</label>
            <input
              type="url"
              id="link_maps"
              name="link_maps"
              className="form-control"
              defaultValue={profil.link_maps || ''}
              placeholder="https://maps.google.com/..."
            />
          </div>
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label htmlFor="foto_denah">
              Upload Gambar Denah Lokasi Kampus (Opsional: PNG/JPG/WEBP/SVG, maks 3 MB)
            </label>
            <input
              type="file"
              id="foto_denah"
              name="foto_denah"
              className="form-control"
              accept=".jpg,.jpeg,.png,.webp,.svg"
            />
            {profil.foto_denah ? (
              <div
                style={{
                  marginTop: 8,
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <img
                  src={profil.foto_denah}
                  alt="Preview Denah"
                  style={{ height: 64, borderRadius: 8, border: '1px solid var(--slate-200)' }}
                />
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontWeight: 500,
                    fontSize: '.84rem',
                    cursor: 'pointer',
                  }}
                >
                  <input type="checkbox" name="hapus_denah" value="1" /> Hapus gambar denah (pakai
                  kartu alamat otomatis)
                </label>
              </div>
            ) : null}
          </div>
        </div>

        <div style={{ marginTop: 22 }}>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Menyimpan Perubahan...' : 'Simpan Perubahan Profil'}
          </button>
        </div>
      </form>
    </div>
  );
}
