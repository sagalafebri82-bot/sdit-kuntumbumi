'use client';

import Link from 'next/link';
import { useState } from 'react';
import { formatWhatsappUrl, PengaturanPPDB, ProfilSekolah } from '@/lib/helpers';
import SchoolLogo from './SchoolLogo';

export default function PublicLayout({
  profil,
  ppdbInfo,
  activeNav,
  children,
}: {
  profil: ProfilSekolah;
  ppdbInfo: PengaturanPPDB;
  activeNav: string;
  children: React.ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const waLink = formatWhatsappUrl(
    profil.whatsapp,
    `Assalamualaikum Admin ${profil.nama_sekolah}, saya ingin mendapatkan informasi sekolah.`
  );
  const jamList = (profil.jam_operasional || '')
    .split('|')
    .map((j) => j.trim())
    .filter(Boolean);

  return (
    <>
      <div className="topbar">
        <div className="container topbar-inner">
          <div className="topbar-info">
            <span>
              {profil.jenjang} • {profil.alamat}
            </span>
          </div>
          <div className="topbar-links">
            <a href={waLink} target="_blank" rel="noopener noreferrer">
              WA: {profil.whatsapp}
            </a>
            <span className="sep">|</span>
            <a href={`mailto:${profil.email}`}>{profil.email}</a>
            <span className="sep">|</span>
            <Link href="/admin/login">Admin</Link>
          </div>
        </div>
      </div>

      <header className="site-header">
        <div className="container header-inner">
          <Link href="/" className="brand">
            <SchoolLogo profil={profil} className="brand-logo" />
            <span className="brand-text">
              <strong>{profil.nama_sekolah}</strong>
              <small>
                {profil.subjudul_brand || `Jenjang ${profil.jenjang} • Akreditasi Unggul`}
              </small>
            </span>
          </Link>

          <button
            type="button"
            className="nav-toggle"
            aria-expanded={menuOpen}
            aria-label="Buka Menu Navigasi"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span />
            <span />
            <span />
          </button>

          <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Navigasi Utama">
            <ul className="nav-list" onClick={() => setMenuOpen(false)}>
              <li>
                <Link href="/" className={activeNav === 'beranda' ? 'is-active' : ''}>
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/profil" className={activeNav === 'profil' ? 'is-active' : ''}>
                  Profil
                </Link>
              </li>
              <li>
                <Link href="/profil#program">Program</Link>
              </li>
              <li>
                <Link href="/berita" className={activeNav === 'berita' ? 'is-active' : ''}>
                  Berita
                </Link>
              </li>
              <li>
                <Link href="/galeri" className={activeNav === 'galeri' ? 'is-active' : ''}>
                  Galeri
                </Link>
              </li>
              <li>
                <Link href="/kontak" className={activeNav === 'kontak' ? 'is-active' : ''}>
                  Kontak
                </Link>
              </li>
              <li className="nav-cta-wrap">
                <Link
                  href="/ppdb"
                  className={`btn btn-primary btn-sm ${activeNav === 'ppdb' ? 'is-current' : ''}`}
                >
                  PPDB {ppdbInfo.tahun_ajaran}
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      <main>{children}</main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-col footer-about">
            <div className="brand brand-footer">
              <SchoolLogo profil={profil} className="brand-logo" />
              <div className="brand-text">
                <strong>{profil.nama_sekolah}</strong>
                <small>Jenjang {profil.jenjang}</small>
              </div>
            </div>
            <p>{profil.deskripsi_singkat}</p>
            <p className="footer-tagline">&ldquo;{profil.tagline}&rdquo;</p>
          </div>

          <div className="footer-col">
            <h3>Kontak Resmi</h3>
            <ul className="footer-contact">
              <li>
                <strong>WhatsApp:</strong>
                <br />
                <a href={waLink} target="_blank" rel="noopener noreferrer">
                  {profil.whatsapp}
                </a>
              </li>
              <li>
                <strong>Email:</strong>
                <br />
                <a href={`mailto:${profil.email}`}>{profil.email}</a>
              </li>
              <li>
                <strong>Instagram:</strong>
                <br />
                {profil.instagram}
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>Jam Layanan</h3>
            <ul className="footer-contact">
              {jamList.map((jam, idx) => (
                <li key={idx}>{jam}</li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h3>Alamat</h3>
            <ul className="footer-contact">
              <li>{profil.alamat}</li>
              {profil.telepon ? (
                <li>
                  <strong>Telepon:</strong>
                  <br />
                  {profil.telepon}
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="container footer-bottom-inner">
            <p>
              &copy; {new Date().getFullYear()} {profil.nama_sekolah}. Seluruh hak cipta dilindungi.
            </p>
            <p>
              Portal Sekolah &amp; PPDB Online • <Link href="/admin/login">Area Admin</Link>
            </p>
          </div>
        </div>
      </footer>

      <a
        href={waLink}
        target="_blank"
        rel="noopener noreferrer"
        className="floating-wa"
        aria-label="Chat WhatsApp Sekolah"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.68-1.41 1.31-1.95 1.39-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.8-4.18-4.95-4.37-.14-.2-1.18-1.57-1.18-3 0-1.43.75-2.13 1.01-2.42.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.59.82 2.02.9 2.16.07.15.12.32.02.52-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.29.76 1.26 1.64 2.04 1.13 1 2.08 1.31 2.37 1.46.29.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.29.39-.25.66-.15.27.1 1.72.81 2.02.96.29.15.49.22.56.34.07.12.07.7-.17 1.38z" />
        </svg>
        <span>WhatsApp Sekolah</span>
      </a>
    </>
  );
}
