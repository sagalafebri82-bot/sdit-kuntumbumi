import AdminLayout from '@/components/AdminLayout';
import PpdbManager, { PpdbListRow } from '@/components/admin/PpdbManager';
import { requireAdminPage } from '@/lib/auth';
import { getPengaturanPPDB, getProfilSekolah } from '@/lib/helpers';
import { getSupabaseAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function AdminPpdbPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireAdminPage(['superadmin', 'admin', 'panitia_ppdb']);
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim() : '';
  const status = typeof sp.status === 'string' ? sp.status.trim() : '';
  const jalur = typeof sp.jalur === 'string' ? sp.jalur.trim() : '';

  const profil = await getProfilSekolah();
  const ppdbInfo = await getPengaturanPPDB();
  const supabase = getSupabaseAdmin();

  let query = supabase
    .from('ppdb_pendaftar')
    .select('*, ppdb_orang_tua(no_wa_ortu)')
    .order('id', { ascending: false });

  if (status) query = query.eq('status_pendaftaran', status);
  if (jalur) query = query.eq('jalur_pendaftaran', jalur);
  if (q) {
    query = query.or(
      `nomor_pendaftaran.ilike.%${q}%,nama_lengkap.ilike.%${q}%,nisn.ilike.%${q}%,asal_sekolah.ilike.%${q}%`
    );
  }

  const { data } = await query;

  return (
    <AdminLayout
      session={session}
      profil={profil}
      pageTitle="Kelola Data PPDB"
      activeMenu="ppdb"
    >
      <PpdbManager
        items={(data as PpdbListRow[]) || []}
        ppdbInfo={ppdbInfo}
        filters={{ q, status, jalur }}
      />
    </AdminLayout>
  );
}
