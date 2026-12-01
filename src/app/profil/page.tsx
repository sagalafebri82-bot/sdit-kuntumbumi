import Link from 'next/link';
import PublicLayout from '@/components/PublicLayout';
import {
  getPengaturanPPDB,
  getProfilSekolah,
  parseStructuredLines,
  resolveMediaUrl,
} from '@/lib/helpers';

export const dynamic = 'force-dynamic';

export default async function ProfilPage() {
  const profil = await getProfilSekolah();
  const ppdbInfo = await getPengaturanPPDB();

  const programs = parseStructuredLines(profil.program_unggulan);
  const fasilitas = parseStructuredLines(profil.fasilitas);
  const ekskul = parseStructuredLines(profil.ekstrakurikuler);
  const misiList = (profil.misi || '')
    .split(/\r\n|\r|\n/)
    .map((m) => m.trim())
    .filter(Boolean);

  return (
    <PublicLayout profil={profil} ppdbInfo={ppdbInfo} activeNav="profil">
      <section className="page-banner">
        <div className="container">
          <span className="badge badge-light">Profil Resmi Sekolah</span>
          <h1>Tentang {profil.nama_sekolah}</h1>
          <p>
            {profil.tagline} — Jenjang {profil.jenjang}
          </p>
        </div>
      </section>

      <section className="section section-white" id="tentang">
        <div className="container grid-2" style={{ alignItems: 'center' }}>
          <div>
            <span className="badge badge-blue">Tentang Sekolah</span>
            <h2 style={{ marginTop: 10 }}>Sekolah Modern Berkarakter Islami</h2>
            <div style={{ whiteSpace: 'pre-line' }}>{profil.tentang_sekolah}</div>
            <div style={{ marginTop: 20, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <Link href="/ppdb#form-ppdb" className="btn btn-primary">
                Daftar PPDB {ppdbInfo.tahun_ajaran}
              </Link>
              <Link href="/kontak" className="btn btn-secondary">
                Hubungi Sekolah
              </Link>
            </div>
          </div>
          <div className="card" style={{ padding: 14 }}>
            <img
              src={resolveMediaUrl(profil.foto_sekolah, '/uploads/galeri/gedung-sekolah.svg')}
              alt={`Gedung ${profil.nama_sekolah}`}
              style={{ borderRadius: 12 }}
            />
          </div>
        </div>
      </section>

      <section className="section" id="sambutan">
        <div className="container sambutan-wrap">
          <div className="kepsek-frame">
            <img
              src={resolveMediaUrl(profil.foto_kepsek, '/uploads/profil/kepala-sekolah.svg')}
              alt={profil.nama_kepsek}
            />
            <div className="kepsek-name">{profil.nama_kepsek}</div>
            <div className="kepsek-role">Kepala Sekolah {profil.nama_sekolah}</div>
          </div>
          <div className="card">
            <span className="badge badge-blue">Sambutan Kepala Sekolah</span>
            <h2 style={{ marginTop: 10 }}>Pesan &amp; Harapan Kepala Sekolah</h2>
            <div className="quote-box">{profil.sambutan_kepsek}</div>
          </div>
        </div>
      </section>

      <section className="section section-white" id="visi-misi">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-blue">Visi &amp; Misi</span>
            <h2>Visi dan Misi {profil.nama_sekolah}</h2>
          </div>
          <div className="grid-2">
            <div className="card card-navy">
              <h3>Visi</h3>
              <p style={{ color: 'rgba(255,255,255,.92)', fontSize: '1.08rem', marginBottom: 0 }}>
                {profil.visi}
              </p>
            </div>
            <div className="card">
              <h3>Misi</h3>
              <ul className="info-list">
                {misiList.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="program">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-blue">Program / Jurusan</span>
            <h2>Program Unggulan Pendidikan</h2>
            <p>Setiap peserta didik dibina sesuai potensi akademik, literasi, dan pembiasaan karakter.</p>
          </div>
          <div className="grid-2">
            {programs.map((p, idx) => (
              <div key={idx} className="card card-hover">
                <div className="icon-box">0{idx + 1}</div>
                <h3>{p.title}</h3>
                <p style={{ marginBottom: 0 }}>{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-white" id="fasilitas">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-blue">Sarana Prasarana</span>
            <h2>Fasilitas Sekolah</h2>
            <p>Fasilitas terawat dan ramah anak untuk menunjang kegiatan belajar sehari-hari.</p>
          </div>
          <div className="grid-3">
            {fasilitas.map((f, idx) => (
              <div key={idx} className="card card-hover">
                <div className="icon-box">F{idx + 1}</div>
                <h3>{f.title}</h3>
                <p style={{ marginBottom: 0 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="ekstrakurikuler">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-blue">Pengembangan Diri</span>
            <h2>Kegiatan Ekstrakurikuler</h2>
            <p>Wadah penyaluran bakat, olahraga, teknologi, seni, dan kepemimpinan siswa.</p>
          </div>
          <div className="grid-3">
            {ekskul.map((item, idx) => (
              <div key={idx} className="card card-hover">
                <div className="icon-box">E{idx + 1}</div>
                <h3>{item.title}</h3>
                <p style={{ marginBottom: 0 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
