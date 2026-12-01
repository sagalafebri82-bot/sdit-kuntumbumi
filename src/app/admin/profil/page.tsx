import AdminLayout from '@/components/AdminLayout';
import ProfilForm from '@/components/admin/ProfilForm';
import { requireAdminPage } from '@/lib/auth';
import { getProfilSekolah } from '@/lib/helpers';

export const dynamic = 'force-dynamic';

export default async function AdminProfilPage() {
  const session = await requireAdminPage(['superadmin', 'admin']);
  const profil = await getProfilSekolah();

  return (
    <AdminLayout session={session} profil={profil} pageTitle="Kelola Profil Sekolah" activeMenu="profil">
      <ProfilForm profil={profil} />
    </AdminLayout>
  );
}
