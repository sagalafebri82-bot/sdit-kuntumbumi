import AdminLayout from '@/components/AdminLayout';
import BeritaManager, { BeritaRow } from '@/components/admin/BeritaManager';
import { requireAdminPage } from '@/lib/auth';
import { getProfilSekolah } from '@/lib/helpers';
import { getSupabaseAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function AdminBeritaPage() {
  const session = await requireAdminPage(['superadmin', 'admin', 'editor']);
  const profil = await getProfilSekolah();
  const supabase = getSupabaseAdmin();

  const { data } = await supabase
    .from('berita')
    .select('*')
    .order('tanggal_publikasi', { ascending: false })
    .order('id', { ascending: false });

  return (
    <AdminLayout
      session={session}
      profil={profil}
      pageTitle="Kelola Berita Sekolah"
      activeMenu="berita"
    >
      <BeritaManager items={(data as BeritaRow[]) || []} />
    </AdminLayout>
  );
}
