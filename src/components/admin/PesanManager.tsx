'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { formatTanggal, formatWhatsappUrl } from '@/lib/helpers';

export interface PesanRow {
  id: number;
  nama: string;
  email: string;
  no_wa: string | null;
  subjek: string;
  pesan: string;
  status_baca: 'Belum Dibaca' | 'Sudah Dibaca';
  created_at: string;
}

export default function PesanManager({ items }: { items: PesanRow[] }) {
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function markRead(id: number) {
    setError('');
    setMessage('');
    const res = await fetch(`/api/admin/pesan/${id}`, { method: 'PATCH' });
    if (res.ok) {
      setMessage('Pesan ditandai sudah dibaca.');
      router.refresh();
    } else {
      setError('Gagal memperbarui status pesan.');
    }
  }

  async function removePesan(id: number) {
    if (!confirm('Hapus pesan kontak ini?')) return;
    setError('');
    setMessage('');
    const res = await fetch(`/api/admin/pesan/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setMessage('Pesan kontak berhasil dihapus.');
      router.refresh();
    } else {
      setError('Gagal menghapus pesan.');
    }
  }

  return (
    <div className="card">
      <h2 style={{ marginBottom: 6 }}>Kotak Pesan Masuk</h2>
      <p style={{ marginTop: 0, color: 'var(--slate-500)' }}>
        Pesan dan pertanyaan dari formulir halaman Kontak website sekolah.
      </p>

      {error ? <div className="alert alert-danger">{error}</div> : null}
      {message ? <div className="alert alert-success">{message}</div> : null}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Pengirim</th>
              <th>Subjek &amp; Pesan</th>
              <th>Status</th>
              <th>Tanggal</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center' }}>
                  Belum ada pesan kontak masuk.
                </td>
              </tr>
            ) : (
              items.map((m) => (
                <tr key={m.id}>
                  <td>
                    <strong>{m.nama}</strong>
                    <br />
                    <small style={{ color: 'var(--slate-500)' }}>{m.email}</small>
                    {m.no_wa ? (
                      <>
                        <br />
                        <small style={{ color: 'var(--slate-500)' }}>WA: {m.no_wa}</small>
                      </>
                    ) : null}
                  </td>
                  <td>
                    <strong>{m.subjek}</strong>
                    <p
                      style={{
                        margin: '4px 0 0',
                        fontSize: '.86rem',
                        color: 'var(--slate-600)',
                        whiteSpace: 'pre-line',
                      }}
                    >
                      {m.pesan}
                    </p>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        m.status_baca === 'Belum Dibaca' ? 'badge-warning' : 'badge-success'
                      }`}
                    >
                      {m.status_baca}
                    </span>
                  </td>
                  <td>{formatTanggal(m.created_at, true)}</td>
                  <td>
                    <div className="action-group">
                      {m.status_baca === 'Belum Dibaca' ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => markRead(m.id)}
                        >
                          Tandai Dibaca
                        </button>
                      ) : null}
                      {m.no_wa ? (
                        <a
                          href={formatWhatsappUrl(
                            m.no_wa,
                            `Halo ${m.nama}, terima kasih telah menghubungi SDIT Kuntum Bumi.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-success btn-sm"
                        >
                          Balas WA
                        </a>
                      ) : null}
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => removePesan(m.id)}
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
  );
}
