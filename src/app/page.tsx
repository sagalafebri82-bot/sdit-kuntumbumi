import Link from 'next/link';
import GalleryGrid, { GaleriItem } from '@/components/GalleryGrid';
import PublicLayout from '@/components/PublicLayout';
import {
  formatTanggal,
  getPengaturanPPDB,
  getProfilSekolah,
  parseStructuredLines,
  resolveMediaUrl,
} from '@/lib/helpers';
import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const profil = await getProfilSekolah();
  const ppdbInfo = await getPengaturanPPDB();

  let totalPendaftar = 0;
  let beritaTerbaru: Array<{
    id: number;
    judul: string;
    slug: string;
    kategori: string;
    ringkasan: string;
    gambar: string | null;
    tanggal_publikasi: string;
  }> = [];
  let galeriTerbaru: GaleriItem[] = [];

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const [countRes, beritaRes, galeriRes] = await Promise.all([
      supabase.from('ppdb_pendaftar').select('*', { count: 'exact', head: true }),
      supabase
        .from('berita')
        .select('id, judul, slug, kategori, ringkasan, gambar, tanggal_publikasi')
        .eq('status', 'publish')
        .order('tanggal_publikasi', { ascending: false })
        .order('id', { ascending: false })
        .limit(3),
      supabase
        .from('galeri')
        .select('*')
        .order('tanggal_kegiatan', { ascending: false })
        .order('id', { ascending: false })
        .limit(6),
    ]);

    totalPendaftar = countRes.count || 0;
    beritaTerbaru = beritaRes.data || [];
    galeriTerbaru = (galeriRes.data as GaleriItem[]) || [];
  }

  const programs = parseStructuredLines(profil.program_unggulan);
  const fasilitas = parseStructuredLines(profil.fasilitas);
  const ekskul = parseStructuredLines(profil.ekstrakurikuler);
  const misiList = (profil.misi || '')
    .split(/\r\n|\r|\n/)
    .map((m) => m.trim())
    .filter(Boolean);

  return (
    <PublicLayout profil={profil} ppdbInfo={ppdbInfo} activeNav="beranda">
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-content">
            <span className="badge badge-light">
              PPDB {ppdbInfo.tahun_ajaran} •{' '}
              {ppdbInfo.status_ppdb === 'Buka' ? 'Pendaftaran Dibuka' : 'Pendaftaran Ditutup'}
            </span>
            <h1>{profil.nama_sekolah}</h1>
            <p className="hero-tagline">{profil.tagline}</p>
            <p>{profil.deskripsi_singkat}</p>

            <div className="hero-actions">
              <Link href="/ppdb#form-ppdb" className="btn btn-accent">
                Daftar Siswa Baru
              </Link>
              <Link href="/profil" className="btn btn-outline-light">
                Lihat Profil Sekolah
              </Link>
            </div>

            <div className="hero-stats">
              <div className="hero-stat">
                <strong>{ppdbInfo.kuota_siswa}</strong>
                <span>Kuota PPDB {ppdbInfo.tahun_ajaran}</span>
              </div>
              <div className="hero-stat">
                <strong>{totalPendaftar}</strong>
                <span>Calon Siswa Terdaftar</span>
              </div>
              <div className="hero-stat">
                <strong>{programs.length}</strong>
                <span>Program Unggulan</span>
              </div>
              <div className="hero-stat">
                <strong>{ekskul.length}</strong>
                <span>Ekstrakurikuler Aktif</span>
              </div>
            </div>
          </div>

          <div className="hero-card">
            <img
              src={resolveMediaUrl(profil.foto_sekolah, '/uploads/galeri/gedung-sekolah.svg')}
              alt={`Lingkungan ${profil.nama_sekolah}`}
            />
            <div className="hero-card-caption">
              <span>
                <strong>Jenjang {profil.jenjang}</strong> • {profil.alamat}
              </span>
              <Link href="/ppdb" className="badge badge-light">
                Info Biaya &amp; Kuota &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container sambutan-wrap">
          <div className="kepsek-frame">
            <img
              src={resolveMediaUrl(profil.foto_kepsek, '/uploads/profil/kepala-sekolah.svg')}
              alt={profil.nama_kepsek}
            />
            <div className="kepsek-name">{profil.nama_kepsek}</div>
            <div className="kepsek-role">Kepala Sekolah {profil.nama_sekolah}</div>
          </div>
          <div>
            <span className="badge badge-blue">Sambutan Kepala Sekolah</span>
            <h2 style={{ marginTop: 10 }}>Membangun Generasi Berilmu &amp; Berakhlak Mulia</h2>
            <div className="quote-box">
              {profil.sambutan_kepsek.length > 560
                ? `${profil.sambutan_kepsek.slice(0, 560)}...`
                : profil.sambutan_kepsek}
            </div>
            <div style={{ marginTop: 18, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <Link href="/profil#sambutan" className="btn btn-primary btn-sm">
                Baca Selengkapnya
              </Link>
              <Link href="/profil#visi-misi" className="btn btn-secondary btn-sm">
                Visi &amp; Misi Sekolah
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-blue">Arah Pendidikan</span>
            <h2>Visi &amp; Misi Sekolah</h2>
            <p>
              Komitmen kami dalam membina kecerdasan intelektual, karakter islami, dan kesiapan
              masa depan siswa.
            </p>
          </div>

          <div className="grid-2">
            <div className="card card-navy">
              <span className="badge badge-light">Visi Sekolah</span>
              <h3 style={{ marginTop: 14 }}>Visi {profil.nama_sekolah}</h3>
              <p style={{ color: 'rgba(255,255,255,.9)', fontSize: '1.05rem', marginBottom: 0 }}>
                {profil.visi}
              </p>
            </div>
            <div className="card">
              <span className="badge badge-blue">Misi Sekolah</span>
              <h3 style={{ marginTop: 14 }}>Langkah Strategis Kami</h3>
              <ul className="info-list">
                {misiList.map((m, idx) => (
                  <li key={idx}>{m}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-white" id="program">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-blue">Kurikulum &amp; Pembinaan</span>
            <h2>Program Unggulan {profil.nama_sekolah}</h2>
            <p>
              Pilihan program terarah untuk mengoptimalkan potensi akademik, keagamaan, dan
              karakter setiap anak.
            </p>
          </div>

          <div className="grid-4">
            {programs.map((prog, idx) => (
              <div key={idx} className="card card-hover">
                <div className="icon-box">0{idx + 1}</div>
                <h3>{prog.title}</h3>
                <p style={{ marginBottom: 0, fontSize: '.93rem' }}>{prog.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-blue">Sarana &amp; Minat Bakat</span>
            <h2>Fasilitas &amp; Ekstrakurikuler</h2>
            <p>
              Lingkungan belajar modern yang mendukung kenyamanan siswa di kelas maupun pengembangan
              bakat di luar kelas.
            </p>
          </div>

          <div className="grid-2">
            <div className="card">
              <h3>Fasilitas Sekolah</h3>
              <ul className="info-list">
                {fasilitas.slice(0, 6).map((item, idx) => (
                  <li key={idx}>
                    <strong>{item.title}</strong>
                    {item.desc ? ` — ${item.desc}` : ''}
                  </li>
                ))}
              </ul>
              <div style={{ marginTop: 16 }}>
                <Link href="/profil#fasilitas" className="btn btn-secondary btn-sm">
                  Lihat Semua Fasilitas
                </Link>
              </div>
            </div>

            <div className="card">
              <h3>Ekstrakurikuler Pilihan</h3>
              <ul className="info-list">
                {ekskul.slice(0, 6).map((item, idx) => (
                  <li key={idx}>
                    <strong>{item.title}</strong>
                    {item.desc ? ` — ${item.desc}` : ''}
                  </li>
                ))}
              </ul>
              <div style={{ marginTop: 16 }}>
                <Link href="/profil#ekstrakurikuler" className="btn btn-secondary btn-sm">
                  Lihat Semua Ekstrakurikuler
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-blue">Kabar Terkini</span>
            <h2>Berita &amp; Pengumuman Sekolah</h2>
            <p>
              Informasi prestasi siswa, agenda kegiatan, dan pengumuman resmi terbaru dari{' '}
              {profil.nama_sekolah}.
            </p>
          </div>

          <div className="grid-3">
            {beritaTerbaru.map((b) => (
              <article key={b.id} className="card card-hover media-card">
                <div className="media-thumb">
                  <img
                    src={resolveMediaUrl(b.gambar, '/uploads/berita/ppdb-2027.svg')}
                    alt={b.judul}
                  />
                </div>
                <div className="media-body">
                  <div className="media-meta">
                    <span className="badge badge-blue">{b.kategori}</span>
                    <span>{formatTanggal(b.tanggal_publikasi)}</span>
                  </div>
                  <h3>
                    <Link href={`/berita/${b.slug}`}>{b.judul}</Link>
                  </h3>
                  <p>{b.ringkasan}</p>
                  <Link href={`/berita/${b.slug}`} className="btn btn-secondary btn-sm">
                    Baca Berita
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: 28 }}>
            <Link href="/berita" className="btn btn-primary">
              Lihat Semua Berita
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-blue">Dokumentasi Kegiatan</span>
            <h2>Galeri Foto Sekolah</h2>
            <p>
              Potret suasana pembelajaran, fasilitas, dan kegiatan siswa di {profil.nama_sekolah}.
            </p>
          </div>

          <GalleryGrid items={galeriTerbaru} />

          <div style={{ textAlign: 'center', marginTop: 28 }}>
            <Link href="/galeri" className="btn btn-secondary">
              Jelajahi Galeri Lengkap
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
