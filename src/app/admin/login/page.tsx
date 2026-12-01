import Link from 'next/link';
import { redirect } from 'next/navigation';
import LoginForm from '@/components/admin/LoginForm';
import SchoolLogo from '@/components/SchoolLogo';
import { getCurrentAdmin } from '@/lib/auth';
import { getProfilSekolah } from '@/lib/helpers';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage() {
  const session = await getCurrentAdmin();
  if (session) {
    redirect('/admin');
  }

  const profil = await getProfilSekolah();

  return (
    <div className="login-page">
      <div className="login-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <SchoolLogo profil={profil} className="brand-logo" />
          <div>
            <h1 style={{ margin: 0, fontSize: '1.25rem' }}>Panel Admin Sekolah</h1>
            <div style={{ fontSize: '.84rem', color: 'var(--slate-500)' }}>
              {profil.nama_sekolah}
            </div>
          </div>
        </div>

        <LoginForm />

        <div
          style={{
            marginTop: 20,
            paddingTop: 16,
            borderTop: '1px solid var(--slate-200)',
            fontSize: '.83rem',
            color: 'var(--slate-500)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <span>
            Akun default: <code>admin</code> / <code>admin123</code>
          </span>
          <Link href="/">&larr; Website</Link>
        </div>
      </div>
    </div>
  );
}
