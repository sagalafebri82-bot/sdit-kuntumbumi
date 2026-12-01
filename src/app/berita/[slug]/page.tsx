import Link from 'next/link';
import { notFound } from 'next/navigation';
import PublicLayout from '@/components/PublicLayout';
import { getCurrentAdmin } from '@/lib/auth';
import {
  formatTanggal,
  getPengaturanPPDB,
  getProfilSekolah,
  resolveMediaUrl,
} from '@/lib/helpers';
import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function DetailBeritaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const profil = await getProfilSekolah();
  const ppdbInfo = await getPengaturanPPDB();
  const admin = await getCurrentAdmin();

  if (!isSupabaseConfigured()) {
    notFound();
  }

  const supabase = getSupabaseAdmin();
  let query = supabase
    .from('berita')
    .select('*, admins(nama_lengkap)')
    .eq('slug', slug);

  if (!admin) {
    query = query.eq('status', 'publish');
  }

  const { data: berita } = await query.maybeSingle();
  if (!berita) {
    notFound();
  }

  await supabase
    .from('berita')
    .update({ views: Number(berita.views || 0) + 1 })
    .eq('id', berita.id);

  const { data: beritaLain } = await supabase
    .from('berita')
    .select('id, judul, slug, kategori, tanggal_publikasi')
    .eq('status', 'publish')
    .neq('id', berita.id)
    .order('tanggal_publikasi', { ascending: false })
    .limit(4);

  const penulis =
    (berita.admins as { nama_lengkap?: string } | null)?.nama_lengkap ||
    'Tim Redaksi Sekolah';

  return (
    <PublicLayout profil={profil} ppdbInfo={ppdbInfo} activeNav="berita">
      <section className="page-banner">
        <div className="container">
          <span className="badge badge-light">{berita.kategori}</span>
          <h1>{berita.judul}</h1>
          <p>
            Dipublikasikan pada {formatTanggal(berita.tanggal_publikasi)} • Oleh {penulis} •
            Dibaca {Number(berita.views || 0) + 1}x
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 26 }}>
          <article className="card" style={{ padding: 28 }}>
            <img
              src={resolveMediaUrl(berita.gambar, '/uploads/berita/ppdb-2027.svg')}
              alt={berita.judul}
              style={{
                width: '100%',
                maxHeight: 430,
                objectFit: 'cover',
                borderRadius: 14,
                marginBottom: 22,
                background: 'var(--slate-100)',
              }}
            />

            <p style={{ fontWeight: 600, color: 'var(--navy-900)', fontSize: '1.06rem' }}>
              {berita.ringkasan}
            </p>
            <div style={{ whiteSpace: 'pre-line', color: 'var(--slate-700)', marginTop: 14 }}>
              {berita.isi}
            </div>

            <div
              style={{
                marginTop: 28,
                paddingTop: 18,
                borderTop: '1px solid var(--slate-200)',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <Link href="/berita" className="btn btn-secondary btn-sm">
                &larr; Kembali ke Daftar Berita
              </Link>
              <Link href="/ppdb#form-ppdb" className="btn btn-primary btn-sm">
                Daftar PPDB {ppdbInfo.tahun_ajaran}
              </Link>
            </div>
          </article>

          {beritaLain && beritaLain.length > 0 ? (
            <div className="card">
              <h3>Berita Lainnya</h3>
              <div className="grid-2">
                {beritaLain.map((lain) => (
                  <div
                    key={lain.id}
                    style={{
                      padding: 12,
                      border: '1px solid var(--slate-200)',
                      borderRadius: 12,
                    }}
                  >
                    <span className="badge badge-blue">{lain.kategori}</span>
                    <h4 style={{ margin: '8px 0 4px' }}>
                      <Link href={`/berita/${lain.slug}`}>{lain.judul}</Link>
                    </h4>
                    <small style={{ color: 'var(--slate-500)' }}>
                      {formatTanggal(lain.tanggal_publikasi)}
                    </small>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </PublicLayout>
  );
}
