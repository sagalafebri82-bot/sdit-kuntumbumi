'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import SchoolLogo from '@/components/SchoolLogo';
import { ProfilSekolah, resolveMediaUrl } from '@/lib/helpers';

export default function QuickBrandForm({ profil }: { profil: ProfilSekolah }) {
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
      const res = await fetch('/api/admin/brand', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal memperbarui identitas.');
      } else {
        setSuccess('Logo, foto sekolah, dan nama sekolah berhasil diperbarui.');
        router.refresh();
      }
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card" style={{ marginBottom: 26 }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 14,
          marginBottom: 16,
        }}
      >
        <div>
          <h2 style={{ marginBottom: 4 }}>Edit Cepat Logo, Foto &amp; Nama Sekolah</h2>
          <p style={{ margin: 0, color: 'var(--slate-500)', fontSize: '.9rem' }}>
            Khusus Admin: ubah logo, foto gedung/hero, inisial, nama sekolah, dan subjudul header.
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
          <img
            src={resolveMediaUrl(profil.foto_sekolah, '/uploads/galeri/gedung-sekolah.svg')}
            alt="Preview Foto Sekolah"
            style={{
              width: 84,
              height: 54,
              objectFit: 'cover',
              borderRadius: 10,
              border: '1px solid var(--slate-200)',
            }}
          />
          <div
            className="brand"
            style={{
              padding: '10px 14px',
              background: 'var(--bg-page)',
              border: '1px solid var(--slate-200)',
              borderRadius: 12,
            }}
          >
            <SchoolLogo profil={profil} className="brand-logo" />
            <span className="brand-text">
              <strong>{profil.nama_sekolah}</strong>
              <small>
                {profil.subjudul_brand || `Jenjang ${profil.jenjang} • Akreditasi Unggul`}
              </small>
            </span>
          </div>
        </div>
      </div>

      {error ? <div className="alert alert-danger">{error}</div> : null}
      {success ? <div className="alert alert-success">{success}</div> : null}

      <form onSubmit={handleSubmit} encType="multipart/form-data">
        <div className="form-grid form-grid-2">
          <div className="form-group">
            <label htmlFor="dash_nama_sekolah">
              Nama Sekolah <span className="req">*</span>
            </label>
            <input
              type="text"
              id="dash_nama_sekolah"
              name="nama_sekolah"
              className="form-control"
              required
              defaultValue={profil.nama_sekolah}
            />
          </div>
          <div className="form-group">
            <label htmlFor="dash_subjudul_brand">Subjudul Header (di bawah nama sekolah)</label>
            <input
              type="text"
              id="dash_subjudul_brand"
              name="subjudul_brand"
              className="form-control"
              defaultValue={profil.subjudul_brand}
            />
          </div>
          <div className="form-group">
            <label htmlFor="dash_inisial_logo">Inisial Logo (jika tanpa gambar logo)</label>
            <input
              type="text"
              id="dash_inisial_logo"
              name="inisial_logo"
              className="form-control"
              maxLength={6}
              defaultValue={profil.inisial_logo}
            />
          </div>
          <div className="form-group">
            <label htmlFor="dash_logo_sekolah">
              Upload Logo Sekolah (PNG/JPG/WEBP/SVG, maks 2 MB)
            </label>
            <input
              type="file"
              id="dash_logo_sekolah"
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
                <input type="checkbox" name="hapus_logo" value="1" /> Hapus logo gambar (kembali pakai
                inisial)
              </label>
            ) : null}
          </div>
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label htmlFor="dash_foto_sekolah">
              Upload Foto Sekolah / Hero Beranda (PNG/JPG/WEBP/SVG, maks 3 MB)
            </label>
            <input
              type="file"
              id="dash_foto_sekolah"
              name="foto_sekolah"
              className="form-control"
              accept=".jpg,.jpeg,.png,.webp,.svg"
            />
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
                sekolah ke ilustrasi bawaan
              </label>
            ) : null}
          </div>
        </div>

        <div
          style={{
            marginTop: 16,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 10,
            alignItems: 'center',
          }}
        >
          <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
            {loading ? 'Menyimpan...' : 'Simpan Identitas & Foto Sekolah'}
          </button>
          <Link href="/admin/profil" className="btn btn-secondary btn-sm">
            Edit Profil Lengkap
          </Link>
        </div>
      </form>
    </div>
  );
}
