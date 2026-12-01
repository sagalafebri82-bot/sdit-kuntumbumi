'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { roleLabel } from '@/lib/auth';
import { formatTanggal } from '@/lib/helpers';

export interface LogRow {
  id: number;
  username: string;
  role: string;
  aksi: string;
  detail: string | null;
  ip_address: string | null;
  created_at: string;
}

export default function BackupManager({ logs }: { logs: LogRow[] }) {
  const router = useRouter();
  const [message, setMessage] = useState('');

  async function handleClearLogs() {
    if (!confirm('Bersihkan seluruh riwayat log aktivitas lama?')) return;
    const res = await fetch('/api/admin/backup', { method: 'DELETE' });
    if (res.ok) {
      setMessage('Riwayat log aktivitas lama berhasil dibersihkan.');
      router.refresh();
    }
  }

  return (
    <>
      {message ? <div className="alert alert-success">{message}</div> : null}

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card card-navy">
          <span className="badge badge-light">Khusus Super Admin</span>
          <h2 style={{ marginTop: 10, marginBottom: 6 }}>Backup Database (.sql)</h2>
          <p style={{ color: 'rgba(255,255,255,.85)' }}>
            Ekspor seluruh tabel dan isi data database PostgreSQL dalam format <code>.sql</code>.
            File otomatis terunduh di browser Anda.
          </p>
          <a href="/api/admin/backup?type=db" className="btn btn-accent">
            Unduh Backup Database (.sql)
          </a>
        </div>

        <div className="card">
          <span className="badge badge-blue">Khusus Super Admin</span>
          <h2 style={{ marginTop: 10, marginBottom: 6 }}>Backup Website Lengkap (.zip)</h2>
          <p style={{ color: 'var(--slate-600)' }}>
            Unduh satu paket arsip <code>.zip</code> berisi seluruh file upload media dari Supabase
            Storage serta file dump database <code>.sql</code> &amp; <code>.json</code> terbaru.
          </p>
          <a href="/api/admin/backup?type=web" className="btn btn-primary">
            Unduh Backup Lengkap (.zip)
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
            <h2 style={{ marginBottom: 4 }}>Log Aktivitas Sistem (100 Terbaru)</h2>
            <p style={{ margin: 0, color: 'var(--slate-500)', fontSize: '.9rem' }}>
              Catatan aktivitas login, perubahan data, akun, dan proses backup sistem.
            </p>
          </div>
          <button type="button" className="btn btn-danger btn-sm" onClick={handleClearLogs}>
            Bersihkan Log Lama
          </button>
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
                <th>IP</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center' }}>
                    Belum ada catatan aktivitas.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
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
                    <td>
                      <small style={{ color: 'var(--slate-500)' }}>{log.ip_address || '-'}</small>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
