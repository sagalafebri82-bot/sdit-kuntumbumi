import AdminLayout from '@/components/AdminLayout';
import PenggunaManager, { AdminUserRow } from '@/components/admin/PenggunaManager';
import { requireAdminPage } from '@/lib/auth';
import { getProfilSekolah } from '@/lib/helpers';
import { getSupabaseAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function AdminPenggunaPage() {
  const session = await requireAdminPage(['superadmin']);
  const profil = await getProfilSekolah();
  const supabase = getSupabaseAdmin();

  const { data } = await supabase
    .from('admins')
    .select('id, nama_lengkap, username, role, is_active, last_login')
    .order('id', { ascending: true });

  return (
    <AdminLayout
      session={session}
      profil={profil}
      pageTitle="Kelola Akun & Role Login"
      activeMenu="pengguna"
    >
      <PenggunaManager
        users={(data as AdminUserRow[]) || []}
        currentAdminId={session.id}
      />
    </AdminLayout>
  );
}
