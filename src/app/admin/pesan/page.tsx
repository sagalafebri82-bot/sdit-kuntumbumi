import AdminLayout from '@/components/AdminLayout';
import PesanManager, { PesanRow } from '@/components/admin/PesanManager';
import { requireAdminPage } from '@/lib/auth';
import { getProfilSekolah } from '@/lib/helpers';
import { getSupabaseAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function AdminPesanPage() {
  const session = await requireAdminPage(['superadmin', 'admin']);
  const profil = await getProfilSekolah();
  const supabase = getSupabaseAdmin();

  const { data } = await supabase
    .from('kontak_pesan')
    .select('*')
    .order('status_baca', { ascending: true })
    .order('id', { ascending: false });

  return (
    <AdminLayout
      session={session}
      profil={profil}
      pageTitle="Kelola Pesan Kontak"
      activeMenu="pesan"
    >
      <PesanManager items={(data as PesanRow[]) || []} />
    </AdminLayout>
  );
}
