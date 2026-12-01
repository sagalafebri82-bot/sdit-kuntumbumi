import GalleryGrid, { GaleriItem } from '@/components/GalleryGrid';
import PublicLayout from '@/components/PublicLayout';
import { getPengaturanPPDB, getProfilSekolah } from '@/lib/helpers';
import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function GaleriPage() {
  const profil = await getProfilSekolah();
  const ppdbInfo = await getPengaturanPPDB();

  let galeriList: GaleriItem[] = [];
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from('galeri')
      .select('*')
      .order('tanggal_kegiatan', { ascending: false })
      .order('id', { ascending: false });
    galeriList = (data as GaleriItem[]) || [];
  }

  return (
    <PublicLayout profil={profil} ppdbInfo={ppdbInfo} activeNav="galeri">
      <section className="page-banner">
        <div className="container">
          <span className="badge badge-light">Dokumentasi Sekolah</span>
          <h1>Galeri Kegiatan &amp; Fasilitas</h1>
          <p>
            Klik foto untuk melihat detail dokumentasi kegiatan siswa dan fasilitas{' '}
            {profil.nama_sekolah}.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <GalleryGrid items={galeriList} showFilter />
        </div>
      </section>
    </PublicLayout>
  );
}
