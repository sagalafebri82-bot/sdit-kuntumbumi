import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SDIT Kuntum Bumi — Portal Resmi & PPDB Online',
  description:
    'Sekolah modern yang mengutamakan pendidikan karakter, akademik unggul, kegiatan ekstrakurikuler, dan pembinaan siswa secara terarah.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
