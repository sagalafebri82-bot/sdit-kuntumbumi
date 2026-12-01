export type AdminRole = 'superadmin' | 'admin' | 'panitia_ppdb' | 'editor';

export interface AdminSession {
  id: number;
  username: string;
  nama_lengkap: string;
  role: AdminRole;
  exp: number;
}

export interface ProfilSekolah {
  id: number;
  nama_sekolah: string;
  subjudul_brand: string;
  inisial_logo: string;
  logo_sekolah: string | null;
  foto_sekolah: string | null;
  foto_denah: string | null;
  link_maps: string | null;
  jenjang: string;
  tagline: string;
  deskripsi_singkat: string;
  tentang_sekolah: string;
  sambutan_kepsek: string;
  nama_kepsek: string;
  foto_kepsek: string | null;
  visi: string;
  misi: string;
  program_unggulan: string;
  fasilitas: string;
  ekstrakurikuler: string;
  alamat: string;
  telepon: string;
  whatsapp: string;
  email: string;
  instagram: string;
  jam_operasional: string;
}

export interface PengaturanPPDB {
  id: number;
  tahun_ajaran: string;
  status_ppdb: 'Buka' | 'Tutup';
  kuota_siswa: number;
  biaya_pendaftaran: number;
  info_biaya_pendidikan: string;
  jadwal_ppdb: string;
  syarat_pendaftaran: string;
}

export function roleLabel(role: string): string {
  switch (role) {
    case 'superadmin':
      return 'Super Admin';
    case 'admin':
      return 'Admin Sekolah';
    case 'panitia_ppdb':
      return 'Panitia PPDB';
    case 'editor':
      return 'Editor Konten';
    default:
      return role;
  }
}

export function formatRupiah(nominal: number | string): string {
  const num = Number(nominal || 0);
  return 'Rp' + new Intl.NumberFormat('id-ID').format(num);
}

export function formatTanggal(dateStr?: string | null, withTime = false): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  const dateFormatted = new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(d);
  if (!withTime) return dateFormatted;
  const timeFormatted = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta',
  }).format(d);
  return `${dateFormatted} • ${timeFormatted} WIB`;
}

export function formatWhatsappUrl(phone: string, message = ''): string {
  let digits = (phone || '').replace(/[^0-9]/g, '');
  if (digits.startsWith('0')) {
    digits = '62' + digits.slice(1);
  } else if (digits && !digits.startsWith('62')) {
    digits = '62' + digits;
  }
  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function parseStructuredLines(
  rawText?: string | null
): Array<{ title: string; desc: string }> {
  return (rawText || '')
    .split(/\r\n|\r|\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      if (line.includes('|')) {
        const [title, ...rest] = line.split('|');
        return { title: title.trim(), desc: rest.join('|').trim() };
      }
      return { title: line, desc: '' };
    });
}

export function getProgramOptions(profil: ProfilSekolah): string[] {
  const items = parseStructuredLines(profil.program_unggulan);
  if (items.length > 0) {
    return items.map((i) => i.title);
  }
  return [
    'Program Tahfidz & Adab Islami',
    'Program Sains, Matematika & STEM',
    'Program Bahasa & Literasi Bilingual',
    'Kelas Reguler Terpadu',
  ];
}

export function ppdbStatusBadgeClass(status: string): string {
  switch (status) {
    case 'Diterima':
      return 'badge-success';
    case 'Terverifikasi':
      return 'badge-info';
    case 'Ditolak':
      return 'badge-danger';
    default:
      return 'badge-warning';
  }
}

export function createSlug(text: string): string {
  const slug = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || `berita-${Date.now()}`;
}

export function resolveMediaUrl(
  path?: string | null,
  fallback = '/uploads/galeri/gedung-sekolah.svg'
): string {
  if (!path) return fallback;
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
    return path;
  }
  return '/' + path.replace(/^\/+/, '');
}
