'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AdminRole, AdminSession, roleLabel } from '@/lib/auth';
import { ProfilSekolah } from '@/lib/helpers';
import SchoolLogo from './SchoolLogo';

const MENUS: Array<{
  key: string;
  label: string;
  href: string;
  roles: AdminRole[];
}> = [
  { key: 'dashboard', label: 'Dashboard', href: '/admin', roles: ['superadmin', 'admin', 'panitia_ppdb', 'editor'] },
  { key: 'ppdb', label: 'Data PPDB', href: '/admin/ppdb', roles: ['superadmin', 'admin', 'panitia_ppdb'] },
  { key: 'berita', label: 'Kelola Berita', href: '/admin/berita', roles: ['superadmin', 'admin', 'editor'] },
  { key: 'galeri', label: 'Kelola Galeri', href: '/admin/galeri', roles: ['superadmin', 'admin', 'editor'] },
  { key: 'profil', label: 'Profil Sekolah', href: '/admin/profil', roles: ['superadmin', 'admin'] },
  { key: 'pesan', label: 'Pesan Kontak', href: '/admin/pesan', roles: ['superadmin', 'admin'] },
  { key: 'pengguna', label: 'Akun & Role Login', href: '/admin/pengguna', roles: ['superadmin'] },
  { key: 'backup', label: 'Backup & Log', href: '/admin/backup', roles: ['superadmin'] },
];

export default function AdminLayout({
  session,
  profil,
  pageTitle,
  activeMenu,
  children,
}: {
  session: AdminSession;
  profil: ProfilSekolah;
  pageTitle: string;
  activeMenu: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);

  async function handleLogout() {
    if (!confirm('Yakin ingin keluar dari panel admin?')) return;
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  }

  return (
    <div className="admin-body">
      <div className="admin-shell">
        <aside className={`admin-sidebar ${drawerOpen ? 'is-open' : ''}`}>
          <div className="admin-brand">
            <SchoolLogo profil={profil} className="brand-mark" />
            <div>
              <div className="brand-name">{profil.nama_sekolah}</div>
              <div className="brand-sub">Panel Administrasi</div>
            </div>
            <button
              type="button"
              className="admin-close-btn"
              aria-label="Tutup Menu"
              onClick={() => setDrawerOpen(false)}
            >
              &times;
            </button>
          </div>

          <nav className="admin-nav" aria-label="Menu Admin">
            {MENUS.filter((m) => m.roles.includes(session.role)).map((menu) => (
              <Link
                key={menu.key}
                href={menu.href}
                className={`admin-nav-link ${activeMenu === menu.key ? 'is-active' : ''}`}
                onClick={() => setDrawerOpen(false)}
              >
                <span>{menu.label}</span>
              </Link>
            ))}
          </nav>

          <div className="admin-sidebar-footer">
            <Link href="/" target="_blank" className="admin-nav-link">
              <span>Lihat Website Publik</span>
            </Link>
            <button
              type="button"
              className="admin-nav-link is-danger"
              onClick={handleLogout}
            >
              <span>Logout</span>
            </button>
          </div>
        </aside>

        <div
          className={`admin-backdrop ${drawerOpen ? 'is-open' : ''}`}
          onClick={() => setDrawerOpen(false)}
        />

        <div className="admin-main">
          <header className="admin-topbar">
            <div className="admin-topbar-left">
              <button
                type="button"
                className="admin-menu-btn"
                aria-label="Buka Menu"
                onClick={() => setDrawerOpen(true)}
              >
                <span />
                <span />
                <span />
              </button>
              <h1 className="admin-page-title">{pageTitle}</h1>
            </div>
            <div className="admin-user-pill">
              <div className="admin-user-avatar">
                {session.nama_lengkap.slice(0, 1).toUpperCase()}
              </div>
              <div className="admin-user-meta">
                <strong>{session.nama_lengkap}</strong>
                <span>{roleLabel(session.role)}</span>
              </div>
            </div>
          </header>

          <main className="admin-content">{children}</main>
        </div>
      </div>
    </div>
  );
}
