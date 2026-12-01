'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { roleLabel } from '@/lib/shared';

export interface AdminUserRow {
  id: number;
  nama_lengkap: string;
  username: string;
  role: string;
  is_active: boolean;
  last_login: string | null;
}

const ROLE_MATRIX: Array<[string, boolean, boolean, boolean, boolean, boolean, boolean]> = [
  ['Super Admin', true, true, true, true, true, true],
  ['Admin Sekolah', false, true, false, true, true, true],
  ['Panitia PPDB', false, false, false, true, false, false],
  ['Editor Konten', false, false, false, false, true, false],
];

export default function PenggunaManager({
  users,
  currentAdminId,
}: {
  users: AdminUserRow[];
  currentAdminId: number;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    const formEl = e.currentTarget;
    const fd = new FormData(formEl);

    try {
      const res = await fetch('/api/admin/pengguna', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama_lengkap: fd.get('nama_lengkap'),
          username: fd.get('username'),
          password: fd.get('password'),
          role: fd.get('role'),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal menambahkan akun.');
      } else {
        setMessage('Akun baru berhasil ditambahkan.');
        formEl.reset();
        router.refresh();
      }
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  }

  async function handleToggle(user: AdminUserRow) {
    setError('');
    setMessage('');
    const res = await fetch(`/api/admin/pengguna/${user.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle' }),
    });
    const data = await res.json();
    if (res.ok) {
      setMessage('Status aktif akun berhasil diperbarui.');
      router.refresh();
    } else {
      setError(data.error || 'Gagal memperbarui status.');
    }
  }

  async function handleResetPass(e: React.FormEvent<HTMLFormElement>, user: AdminUserRow) {
    e.preventDefault();
    setError('');
    setMessage('');
    const formEl = e.currentTarget;
    const fd = new FormData(formEl);
    const res = await fetch(`/api/admin/pengguna/${user.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'reset_password',
        new_password: fd.get('new_password'),
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setMessage(`Password akun @${user.username} berhasil diubah.`);
      formEl.reset();
    } else {
      setError(data.error || 'Gagal mengubah password.');
    }
  }

  async function handleDelete(user: AdminUserRow) {
    if (!confirm(`Hapus akun @${user.username} secara permanen?`)) return;
    setError('');
    setMessage('');
    const res = await fetch(`/api/admin/pengguna/${user.id}`, { method: 'DELETE' });
    const data = await res.json();
    if (res.ok) {
      setMessage('Akun berhasil dihapus.');
      router.refresh();
    } else {
      setError(data.error || 'Gagal menghapus akun.');
    }
  }

  return (
    <>
      {error ? <div className="alert alert-danger">{error}</div> : null}
      {message ? <div className="alert alert-success">{message}</div> : null}

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <h2>Tambah Akun &amp; Role Login</h2>
          <p style={{ color: 'var(--slate-500)', marginTop: 0 }}>
            Khusus Super Admin: tambahkan pengguna baru sesuai peran (Super Admin, Admin Sekolah,
            Panitia PPDB, atau Editor Konten).
          </p>

          <form onSubmit={handleCreate}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="nama_lengkap">
                  Nama Lengkap <span className="req">*</span>
                </label>
                <input
                  type="text"
                  id="nama_lengkap"
                  name="nama_lengkap"
                  className="form-control"
                  required
                  placeholder="Contoh: Ibu Rina Panitia PPDB"
                />
              </div>
              <div className="form-group">
                <label htmlFor="username">
                  Username <span className="req">*</span>
                </label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  className="form-control"
                  required
                  placeholder="Contoh: rina_ppdb"
                />
              </div>
              <div className="form-group">
                <label htmlFor="password">
                  Password <span className="req">*</span>
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  className="form-control"
                  required
                  minLength={6}
                  placeholder="Minimal 6 karakter"
                />
              </div>
              <div className="form-group">
                <label htmlFor="role">
                  Role Login <span className="req">*</span>
                </label>
                <select id="role" name="role" className="form-control">
                  <option value="admin">
                    Admin Sekolah (Profil, Berita, Galeri, PPDB, Pesan)
                  </option>
                  <option value="panitia_ppdb">Panitia PPDB (Khusus Data &amp; Verifikasi PPDB)</option>
                  <option value="editor">Editor Konten (Khusus Berita &amp; Galeri)</option>
                  <option value="superadmin">
                    Super Admin (Akses Penuh: Buat Akun, Log &amp; Backup DB/Web)
                  </option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Menambahkan...' : 'Tambah Akun Admin'}
              </button>
            </div>
          </form>
        </div>

        <div className="card">
          <h2>Daftar Akun Terdaftar</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nama &amp; Username</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.nama_lengkap}</strong>
                      <br />
                      <small style={{ color: 'var(--slate-500)' }}>@{u.username}</small>
                    </td>
                    <td>
                      <span className="badge badge-blue">{roleLabel(u.role)}</span>
                    </td>
                    <td>
                      <span className={`badge ${u.is_active ? 'badge-success' : 'badge-danger'}`}>
                        {u.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td>
                      <div className="action-group">
                        {u.id !== currentAdminId ? (
                          <>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleToggle(u)}
                            >
                              {u.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDelete(u)}
                            >
                              Hapus
                            </button>
                          </>
                        ) : (
                          <small style={{ color: 'var(--slate-500)' }}>Sedang login</small>
                        )}
                      </div>
                      <form
                        onSubmit={(e) => handleResetPass(e, u)}
                        style={{ display: 'flex', gap: 6, marginTop: 8 }}
                      >
                        <input
                          type="password"
                          name="new_password"
                          className="form-control"
                          style={{ padding: '6px 8px', fontSize: '.8rem' }}
                          placeholder="Password baru..."
                          required
                          minLength={6}
                        />
                        <button type="submit" className="btn btn-primary btn-sm">
                          Ubah
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 24 }}>
        <h2 style={{ marginBottom: 6 }}>Pembagian Hak Akses Role</h2>
        <p style={{ marginTop: 0, color: 'var(--slate-500)', fontSize: '.9rem' }}>
          Hanya role <strong>Super Admin</strong> yang dapat membuat akun, melihat log aktivitas, dan
          mengunduh backup database/website. <strong>Admin Sekolah</strong> mengelola operasional
          sekolah tanpa akses Buat Akun maupun Log &amp; Backup.
        </p>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Role</th>
                <th style={{ textAlign: 'center' }}>Buat Akun</th>
                <th style={{ textAlign: 'center' }}>Profil, Logo &amp; Foto</th>
                <th style={{ textAlign: 'center' }}>Log &amp; Backup DB/Web</th>
                <th style={{ textAlign: 'center' }}>Data PPDB</th>
                <th style={{ textAlign: 'center' }}>Berita &amp; Galeri</th>
                <th style={{ textAlign: 'center' }}>Pesan Kontak</th>
              </tr>
            </thead>
            <tbody>
              {ROLE_MATRIX.map((rm) => (
                <tr key={rm[0]}>
                  <td>
                    <strong>{rm[0]}</strong>
                  </td>
                  {rm.slice(1).map((allowed, idx) => (
                    <td key={idx} style={{ textAlign: 'center' }}>
                      <span
                        className={`badge ${allowed ? 'badge-success' : 'badge-danger'}`}
                        style={{ minWidth: 64, justifyContent: 'center' }}
                      >
                        {allowed ? 'Ya' : 'Tidak'}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
