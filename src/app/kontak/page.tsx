import Link from 'next/link';
import KontakForm from '@/components/KontakForm';
import PublicLayout from '@/components/PublicLayout';
import {
  formatWhatsappUrl,
  getPengaturanPPDB,
  getProfilSekolah,
} from '@/lib/helpers';

export const dynamic = 'force-dynamic';

export default async function KontakPage() {
  const profil = await getProfilSekolah();
  const ppdbInfo = await getPengaturanPPDB();

  const waLink = formatWhatsappUrl(
    profil.whatsapp,
    `Assalamualaikum Admin ${profil.nama_sekolah}, saya ingin berkonsultasi.`
  );
  const mapsUrl =
    profil.link_maps ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${profil.nama_sekolah} ${profil.alamat}`
    )}`;

  return (
    <PublicLayout profil={profil} ppdbInfo={ppdbInfo} activeNav="kontak">
      <section className="page-banner">
        <div className="container">
          <span className="badge badge-light">Hubungi Kami</span>
          <h1>Kontak {profil.nama_sekolah}</h1>
          <p>
            Silakan hubungi kami melalui formulir pesan, WhatsApp resmi, atau berkunjung langsung
            ke kampus sekolah.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container grid-2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="card card-navy">
              <span className="badge badge-light">Informasi Kontak</span>
              <h2 style={{ marginTop: 12 }}>{profil.nama_sekolah}</h2>
              <p style={{ color: 'rgba(255,255,255,.85)' }}>{profil.deskripsi_singkat}</p>

              <ul className="footer-contact" style={{ marginTop: 16 }}>
                <li>
                  <strong>Alamat Sekolah:</strong>
                  <br />
                  {profil.alamat}
                </li>
                <li>
                  <strong>WhatsApp:</strong>
                  <br />
                  {profil.whatsapp}
                </li>
                <li>
                  <strong>Telepon Kantor:</strong>
                  <br />
                  {profil.telepon}
                </li>
                <li>
                  <strong>Email:</strong>
                  <br />
                  {profil.email}
                </li>
                <li>
                  <strong>Instagram:</strong>
                  <br />
                  {profil.instagram}
                </li>
                <li>
                  <strong>Jam Operasional:</strong>
                  <br />
                  {profil.jam_operasional}
                </li>
              </ul>

              <div style={{ marginTop: 20, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-accent"
                >
                  Chat WhatsApp Sekarang
                </a>
                <Link href="/ppdb" className="btn btn-outline-light">
                  Halaman PPDB Online
                </Link>
              </div>
            </div>

            <div className="card">
              <h3>Denah Lokasi Kampus</h3>
              <p style={{ marginBottom: 12 }}>{profil.alamat}</p>
              {profil.foto_denah ? (
                <a
                  href={profil.foto_denah}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'block',
                    borderRadius: 14,
                    overflow: 'hidden',
                    border: '1px solid var(--blue-100)',
                  }}
                >
                  <img
                    src={profil.foto_denah}
                    alt={`Denah Lokasi ${profil.nama_sekolah}`}
                    style={{
                      width: '100%',
                      maxHeight: 320,
                      objectFit: 'contain',
                      background: 'var(--blue-50)',
                    }}
                  />
                </a>
              ) : (
                <div
                  style={{
                    background: 'linear-gradient(160deg,#eff6ff 0%,#dbeafe 100%)',
                    border: '1px solid var(--blue-100)',
                    borderRadius: 14,
                    padding: 18,
                    textAlign: 'center',
                  }}
                >
                  <svg
                    viewBox="0 0 360 115"
                    width="100%"
                    height="105"
                    role="img"
                    aria-label="Ilustrasi Pin Lokasi Sekolah"
                  >
                    <rect width="360" height="115" rx="12" fill="#eff6ff" />
                    <path
                      d="M0 78 Q120 55 210 82 T360 66"
                      stroke="#bfdbfe"
                      strokeWidth="14"
                      fill="none"
                    />
                    <path d="M125 0 L150 115" stroke="#dbeafe" strokeWidth="10" fill="none" />
                    <circle cx="180" cy="58" r="26" fill="#2563eb" opacity="0.16" />
                    <path
                      d="M180 24 C166 24 155 35 155 49 C155 68 180 92 180 92 C180 92 205 68 205 49 C205 35 194 24 180 24 Z"
                      fill="#0f2444"
                    />
                    <circle cx="180" cy="49" r="9" fill="#fbbf24" />
                  </svg>
                  <div
                    style={{
                      marginTop: 8,
                      background: '#ffffff',
                      border: '1px solid var(--slate-200)',
                      borderRadius: 10,
                      padding: '10px 14px',
                      fontSize: '.88rem',
                      color: 'var(--navy-900)',
                      lineHeight: 1.45,
                    }}
                  >
                    <strong>{profil.nama_sekolah}</strong>
                    <br />
                    <span>{profil.alamat}</span>
                  </div>
                </div>
              )}
              <div style={{ marginTop: 12 }}>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  Buka di Google Maps
                </a>
              </div>
            </div>
          </div>

          <div className="card">
            <span className="badge badge-blue">Formulir Pesan</span>
            <h2 style={{ marginTop: 10 }}>Kirim Pesan ke Sekolah</h2>
            <p>
              Pertanyaan mengenai PPDB, jadwal kunjungan sekolah, maupun kerja sama akan kami
              respons secepatnya.
            </p>
            <KontakForm />
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
