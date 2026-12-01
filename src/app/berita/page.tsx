import Link from 'next/link';
import PublicLayout from '@/components/PublicLayout';
import {
  formatTanggal,
  getPengaturanPPDB,
  getProfilSekolah,
  resolveMediaUrl,
} from '@/lib/helpers';
import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function BeritaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim() : '';
  const kategori = typeof sp.kategori === 'string' ? sp.kategori.trim() : '';

  const profil = await getProfilSekolah();
  const ppdbInfo = await getPengaturanPPDB();

  let beritaList: Array<{
    id: number;
    judul: string;
    slug: string;
    kategori: string;
    ringkasan: string;
    gambar: string | null;
    tanggal_publikasi: string;
  }> = [];
  let categories: string[] = [];

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    let query = supabase
      .from('berita')
      .select('id, judul, slug, kategori, ringkasan, gambar, tanggal_publikasi')
      .eq('status', 'publish')
      .order('tanggal_publikasi', { ascending: false })
      .order('id', { ascending: false });

    if (kategori) {
      query = query.eq('kategori', kategori);
    }
    if (q) {
      query = query.or(`judul.ilike.%${q}%,ringkasan.ilike.%${q}%,isi.ilike.%${q}%`);
    }

    const [listRes, catRes] = await Promise.all([
      query,
      supabase.from('berita').select('kategori').eq('status', 'publish'),
    ]);

    beritaList = listRes.data || [];
    categories = Array.from(new Set((catRes.data || []).map((c) => c.kategori))).sort();
  }

  return (
    <PublicLayout profil={profil} ppdbInfo={ppdbInfo} activeNav="berita">
      <section className="page-banner">
        <div className="container">
          <span className="badge badge-light">Informasi Sekolah</span>
          <h1>Berita &amp; Pengumuman</h1>
          <p>
            Kumpulan informasi resmi, prestasi siswa, dan agenda terbaru {profil.nama_sekolah}.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <form method="get" className="card" style={{ marginBottom: 28 }}>
            <div className="form-grid form-grid-2" style={{ alignItems: 'end' }}>
              <div className="form-group">
                <label htmlFor="q">Cari Berita</label>
                <input
                  type="text"
                  id="q"
                  name="q"
                  className="form-control"
                  placeholder="Kata kunci judul atau isi berita..."
                  defaultValue={q}
                />
              </div>
              <div className="form-group">
                <label htmlFor="kategori">Kategori</label>
                <div style={{ display: 'flex', gap: 10 }}>
                  <select id="kategori" name="kategori" className="form-control" defaultValue={kategori}>
                    <option value="">Semua Kategori</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Filter
                  </button>
                  {q || kategori ? (
                    <Link href="/berita" className="btn btn-secondary btn-sm">
                      Reset
                    </Link>
                  ) : null}
                </div>
              </div>
            </div>
          </form>

          {beritaList.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 42 }}>
              <h3>Berita tidak ditemukan</h3>
              <p>Belum ada berita yang sesuai dengan kata kunci atau kategori yang Anda pilih.</p>
              <Link href="/berita" className="btn btn-primary btn-sm">
                Tampilkan Semua Berita
              </Link>
            </div>
          ) : (
            <div className="grid-3">
              {beritaList.map((b) => (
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
                      Baca Selengkapnya
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
