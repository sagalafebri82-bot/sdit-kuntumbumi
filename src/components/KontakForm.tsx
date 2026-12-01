'use client';

import { useState } from 'react';

export default function KontakForm() {
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [noWa, setNoWa] = useState('');
  const [subjek, setSubjek] = useState('');
  const [pesan, setPesan] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const res = await fetch('/api/kontak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nama, email, no_wa: noWa, subjek, pesan }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal mengirim pesan.');
      } else {
        setSuccess(
          'Terima kasih! Pesan Anda telah kami terima dan akan segera ditindaklanjuti oleh admin sekolah.'
        );
        setNama('');
        setEmail('');
        setNoWa('');
        setSubjek('');
        setPesan('');
      }
    } catch {
      setError('Terjadi gangguan jaringan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {error ? <div className="alert alert-danger">{error}</div> : null}
      {success ? <div className="alert alert-success">{success}</div> : null}

      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="nama">
            Nama Lengkap <span className="req">*</span>
          </label>
          <input
            type="text"
            id="nama"
            className="form-control"
            required
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Masukkan nama Anda"
          />
        </div>

        <div className="form-grid form-grid-2">
          <div className="form-group">
            <label htmlFor="email">
              Alamat Email <span className="req">*</span>
            </label>
            <input
              type="email"
              id="email"
              className="form-control"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
            />
          </div>
          <div className="form-group">
            <label htmlFor="no_wa">Nomor WhatsApp</label>
            <input
              type="text"
              id="no_wa"
              className="form-control"
              value={noWa}
              onChange={(e) => setNoWa(e.target.value)}
              placeholder="0812xxxxxxxx"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="subjek">
            Subjek Pesan <span className="req">*</span>
          </label>
          <input
            type="text"
            id="subjek"
            className="form-control"
            required
            value={subjek}
            onChange={(e) => setSubjek(e.target.value)}
            placeholder="Contoh: Informasi Pendaftaran PPDB 2027/2028"
          />
        </div>

        <div className="form-group">
          <label htmlFor="pesan">
            Isi Pesan <span className="req">*</span>
          </label>
          <textarea
            id="pesan"
            className="form-control"
            required
            value={pesan}
            onChange={(e) => setPesan(e.target.value)}
            placeholder="Tuliskan pertanyaan atau pesan Anda secara jelas..."
          />
        </div>

        <div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Mengirim...' : 'Kirim Pesan Sekarang'}
          </button>
        </div>
      </div>
    </form>
  );
}
