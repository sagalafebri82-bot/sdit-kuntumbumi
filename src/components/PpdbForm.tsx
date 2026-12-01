'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

const JALUR_OPTIONS = [
  'Reguler',
  'Prestasi Akademik',
  'Prestasi Non-Akademik',
  'Afirmasi',
  'Pindahan',
];

export default function PpdbForm({
  programOptions,
  isOpen,
}: {
  programOptions: string[];
  isOpen: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');

    const formEl = e.currentTarget;
    const formData = new FormData(formEl);

    const waSiswa = String(formData.get('no_wa') ?? '').replace(/[^0-9]/g, '');
    const waOrtu = String(formData.get('no_wa_ortu') ?? '').replace(/[^0-9]/g, '');
    if (waSiswa.length < 9 || waOrtu.length < 9) {
      setError('Nomor WhatsApp siswa dan orang tua minimal 9 digit angka.');
      return;
    }

    const file = formData.get('berkas_lampiran');
    if (file instanceof File && file.size > 2 * 1024 * 1024) {
      setError('Ukuran berkas lampiran maksimal 2 MB.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/ppdb', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal menyimpan pendaftaran.');
      } else {
        router.push(`/ppdb/sukses?no=${encodeURIComponent(data.nomor_pendaftaran)}`);
      }
    } catch {
      setError('Terjadi kesalahan jaringan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} encType="multipart/form-data">
      {error ? <div className="alert alert-danger">{error}</div> : null}

      <h3 className="form-section-title">A. Data Calon Siswa</h3>
      <div className="form-grid form-grid-2">
        <div className="form-group">
          <label htmlFor="nama_lengkap">
            Nama Lengkap Calon Siswa <span className="req">*</span>
          </label>
          <input
            type="text"
            id="nama_lengkap"
            name="nama_lengkap"
            className="form-control"
            required
            placeholder="Sesuai Akta Kelahiran"
          />
        </div>
        <div className="form-group">
          <label htmlFor="nisn">
            NISN / Nomor Induk TK/PAUD <span className="req">*</span>
          </label>
          <input
            type="text"
            id="nisn"
            name="nisn"
            className="form-control"
            required
            placeholder="Contoh: 0192837465"
          />
        </div>

        <div className="form-group">
          <label htmlFor="tempat_lahir">
            Tempat Lahir <span className="req">*</span>
          </label>
          <input
            type="text"
            id="tempat_lahir"
            name="tempat_lahir"
            className="form-control"
            required
            placeholder="Contoh: Bandung"
          />
        </div>
        <div className="form-group">
          <label htmlFor="tanggal_lahir">
            Tanggal Lahir <span className="req">*</span>
          </label>
          <input
            type="date"
            id="tanggal_lahir"
            name="tanggal_lahir"
            className="form-control"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="jenis_kelamin">
            Jenis Kelamin <span className="req">*</span>
          </label>
          <select id="jenis_kelamin" name="jenis_kelamin" className="form-control" required>
            <option value="Laki-laki">Laki-laki</option>
            <option value="Perempuan">Perempuan</option>
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="agama">
            Agama <span className="req">*</span>
          </label>
          <select id="agama" name="agama" className="form-control" required>
            {['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu'].map((ag) => (
              <option key={ag} value={ag}>
                {ag}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="no_wa">
            Nomor WhatsApp Siswa / Kontak Utama <span className="req">*</span>
          </label>
          <input
            type="text"
            id="no_wa"
            name="no_wa"
            className="form-control"
            required
            placeholder="0812xxxxxxxx"
          />
        </div>
        <div className="form-group">
          <label htmlFor="email">
            Alamat Email Aktif <span className="req">*</span>
          </label>
          <input
            type="email"
            id="email"
            name="email"
            className="form-control"
            required
            placeholder="ortu@email.com"
          />
        </div>
      </div>

      <div className="form-group" style={{ marginTop: 16 }}>
        <label htmlFor="alamat_lengkap">
          Alamat Lengkap <span className="req">*</span>
        </label>
        <textarea
          id="alamat_lengkap"
          name="alamat_lengkap"
          className="form-control"
          required
          placeholder="Jalan, RT/RW, Kelurahan, Kecamatan, Kota/Kabupaten"
        />
      </div>

      <h3 className="form-section-title">B. Asal Sekolah &amp; Pilihan Program</h3>
      <div className="form-grid form-grid-2">
        <div className="form-group">
          <label htmlFor="asal_sekolah">
            Asal Sekolah (TK / RA / PAUD / SD) <span className="req">*</span>
          </label>
          <input
            type="text"
            id="asal_sekolah"
            name="asal_sekolah"
            className="form-control"
            required
            placeholder="Nama TK/RA/PAUD/SD asal"
          />
        </div>
        <div className="form-group">
          <label htmlFor="tahun_lulus">
            Tahun Lulus <span className="req">*</span>
          </label>
          <input
            type="text"
            id="tahun_lulus"
            name="tahun_lulus"
            className="form-control"
            required
            defaultValue="2027"
          />
        </div>

        <div className="form-group">
          <label htmlFor="pilihan_program">
            Pilihan Jurusan / Program <span className="req">*</span>
          </label>
          <select id="pilihan_program" name="pilihan_program" className="form-control" required>
            {programOptions.map((prog) => (
              <option key={prog} value={prog}>
                {prog}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="jalur_pendaftaran">
            Jalur Pendaftaran <span className="req">*</span>
          </label>
          <select id="jalur_pendaftaran" name="jalur_pendaftaran" className="form-control" required>
            {JALUR_OPTIONS.map((jl) => (
              <option key={jl} value={jl}>
                {jl}
              </option>
            ))}
          </select>
        </div>
      </div>

      <h3 className="form-section-title">C. Data Orang Tua / Wali</h3>
      <div className="form-grid form-grid-2">
        <div className="form-group">
          <label htmlFor="nama_ayah">
            Nama Ayah <span className="req">*</span>
          </label>
          <input
            type="text"
            id="nama_ayah"
            name="nama_ayah"
            className="form-control"
            required
            placeholder="Nama lengkap ayah"
          />
        </div>
        <div className="form-group">
          <label htmlFor="pekerjaan_ayah">
            Pekerjaan Ayah <span className="req">*</span>
          </label>
          <input
            type="text"
            id="pekerjaan_ayah"
            name="pekerjaan_ayah"
            className="form-control"
            required
            placeholder="Contoh: Karyawan Swasta / Wirausaha"
          />
        </div>

        <div className="form-group">
          <label htmlFor="nama_ibu">
            Nama Ibu <span className="req">*</span>
          </label>
          <input
            type="text"
            id="nama_ibu"
            name="nama_ibu"
            className="form-control"
            required
            placeholder="Nama lengkap ibu"
          />
        </div>
        <div className="form-group">
          <label htmlFor="pekerjaan_ibu">
            Pekerjaan Ibu <span className="req">*</span>
          </label>
          <input
            type="text"
            id="pekerjaan_ibu"
            name="pekerjaan_ibu"
            className="form-control"
            required
            placeholder="Contoh: Guru / Ibu Rumah Tangga"
          />
        </div>

        <div className="form-group">
          <label htmlFor="no_wa_ortu">
            Nomor WhatsApp Orang Tua <span className="req">*</span>
          </label>
          <input
            type="text"
            id="no_wa_ortu"
            name="no_wa_ortu"
            className="form-control"
            required
            placeholder="0812xxxxxxxx"
          />
        </div>
        <div className="form-group">
          <label htmlFor="berkas_lampiran">Upload Berkas Pendukung (Opsional)</label>
          <input
            type="file"
            id="berkas_lampiran"
            name="berkas_lampiran"
            className="form-control"
            accept=".pdf,.jpg,.jpeg,.png"
          />
          <span className="form-hint">
            Format PDF/JPG/PNG maksimal 2 MB (Akta/KK/Sertifikat Prestasi).
          </span>
        </div>
      </div>

      <div className="form-group" style={{ marginTop: 16 }}>
        <label htmlFor="catatan_tambahan">Catatan Tambahan (Opsional)</label>
        <textarea
          id="catatan_tambahan"
          name="catatan_tambahan"
          className="form-control"
          placeholder="Informasi kondisi khusus, prestasi anak, atau catatan lain untuk panitia..."
        />
      </div>

      <div
        style={{
          marginTop: 24,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          alignItems: 'center',
        }}
      >
        <button type="submit" className="btn btn-primary" disabled={!isOpen || loading}>
          {loading ? 'Menyimpan Pendaftaran...' : 'Kirim Pendaftaran PPDB'}
        </button>
        <span className="form-hint">
          Status awal pendaftaran otomatis: <strong>Menunggu Verifikasi</strong>.
        </span>
      </div>
    </form>
  );
}
