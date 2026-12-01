import AdminLayout from '@/components/AdminLayout';
import BackupManager, { LogRow } from '@/components/admin/BackupManager';
import { requireAdminPage } from '@/lib/auth';
import { getProfilSekolah } from '@/lib/helpers';
import { getSupabaseAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function AdminBackupPage() {
  const session = await requireAdminPage(['superadmin']);
  const profil = await getProfilSekolah();
  const supabase = getSupabaseAdmin();

  const { data } = await supabase
    .from('activity_logs')
    .select('*')
    .order('id', { ascending: false })
    .limit(100);

  return (
    <AdminLayout
      session={session}
      profil={profil}
      pageTitle="Backup Sistem & Log Aktivitas"
      activeMenu="backup"
    >
      <BackupManager logs={(data as LogRow[]) || []} />
    </AdminLayout>
  );
}
