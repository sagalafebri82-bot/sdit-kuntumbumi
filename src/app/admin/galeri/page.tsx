import AdminLayout from '@/components/AdminLayout';
import GaleriManager from '@/components/admin/GaleriManager';
import { GaleriItem } from '@/components/GalleryGrid';
import { requireAdminPage } from '@/lib/auth';
import { getProfilSekolah } from '@/lib/helpers';
import { getSupabaseAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function AdminGaleriPage() {
  const session = await requireAdminPage(['superadmin', 'admin', 'editor']);
  const profil = await getProfilSekolah();
  const supabase = getSupabaseAdmin();

  const { data } = await supabase
    .from('galeri')
    .select('*')
    .order('tanggal_kegiatan', { ascending: false })
    .order('id', { ascending: false });

  return (
    <AdminLayout
      session={session}
      profil={profil}
      pageTitle="Kelola Galeri Foto"
      activeMenu="galeri"
    >
      <GaleriManager items={(data as GaleriItem[]) || []} />
    </AdminLayout>
  );
}
