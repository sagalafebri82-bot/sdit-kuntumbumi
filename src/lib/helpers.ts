import { AdminSession } from './auth';
import { getSupabaseAdmin, isSupabaseConfigured } from './supabase';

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

export const DEFAULT_PROFIL: ProfilSekolah = {
  id: 1,
  nama_sekolah: 'SDIT Kuntum Bumi',
  subjudul_brand: 'Jenjang SD / MI • Akreditasi Unggul',
  inisial_logo: 'KB',
  logo_sekolah: null,
  foto_sekolah: '/uploads/galeri/gedung-sekolah.svg',
  foto_denah: null,
  link_maps: null,
  jenjang: 'SD / MI',
  tagline: 'Mencetak Generasi Cerdas, Berakhlak, dan Siap Masa Depan',
  deskripsi_singkat:
    'Sekolah modern yang mengutamakan pendidikan karakter, akademik unggul, kegiatan ekstrakurikuler, dan pembinaan siswa secara terarah.',
  tentang_sekolah:
    'SDIT Kuntum Bumi merupakan Sekolah Dasar Islam Terpadu yang memadukan kurikulum nasional dengan nilai-nilai karakter islami.',
  sambutan_kepsek:
    "Assalamu'alaikum Warahmatullahi Wabarakatuh. Selamat datang di portal resmi SDIT Kuntum Bumi.",
  nama_kepsek: 'Ustadz H. Ahmad Fauzan, M.Pd.',
  foto_kepsek: '/uploads/profil/kepala-sekolah.svg',
  visi: 'Terwujudnya generasi SD/MI yang cerdas, berakhlak mulia, mencintai ilmu pengetahuan, mandiri, dan siap menghadapi masa depan.',
  misi: 'Menyelenggarakan pembelajaran aktif, kreatif, dan menyenangkan berbasis karakter.\nMembiasakan adab islami dan kecintaan terhadap Al-Qur\'an.',
  program_unggulan:
    'Program Tahfidz & Adab Islami|Pembiasaan ibadah harian dan hafalan Al-Qur\'an.\nProgram Sains, Matematika & STEM|Pembelajaran berbasis proyek dan eksperimen.\nProgram Bahasa & Literasi Bilingual|Penguatan Bahasa Indonesia, Inggris, dan Arab.\nKelas Reguler Terpadu|Pendampingan belajar menyeluruh.',
  fasilitas:
    'Ruang Kelas Ber-AC & Multimedia|Ruang belajar nyaman dengan proyektor interaktif.\nPerpustakaan Ramah Anak|Koleksi buku bacaan islami dan sains.',
  ekstrakurikuler:
    'Pramuka Penggalang & Siaga|Membentuk jiwa kepemimpinan dan kemandirian.\nTahfidz & Tilawah Qur\'an|Pembinaan hafalan Al-Qur\'an.',
  alamat: 'Jl. Pendidikan No. 10, Kota Bandung, Jawa Barat',
  telepon: '(022) 7654-3210',
  whatsapp: '0812-3456-7890',
  email: 'info@smaharapanbangsa.sch.id',
  instagram: '@smaharapanbangsa',
  jam_operasional: 'Senin - Jumat: 07.00 - 15.30 WIB | Sabtu: 07.30 - 12.00 WIB',
};

export const DEFAULT_PPDB: PengaturanPPDB = {
  id: 1,
  tahun_ajaran: '2027/2028',
  status_ppdb: 'Buka',
  kuota_siswa: 180,
  biaya_pendaftaran: 150000,
  info_biaya_pendidikan:
    'Biaya Formulir Pendaftaran: Rp150.000\nSPP Bulanan: Rp450.000 / bulan',
  jadwal_ppdb: 'Gelombang 1: 1 November 2026 - 31 Januari 2027',
  syarat_pendaftaran: 'Berusia minimal 6 tahun pada bulan Juli 2027',
};

export async function getProfilSekolah(): Promise<ProfilSekolah> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_PROFIL;
  }
  try {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from('profil_sekolah')
      .select('*')
      .order('id', { ascending: true })
      .limit(1)
      .maybeSingle();
    return (data as ProfilSekolah) || DEFAULT_PROFIL;
  } catch {
    return DEFAULT_PROFIL;
  }
}

export async function getPengaturanPPDB(): Promise<PengaturanPPDB> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_PPDB;
  }
  try {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from('ppdb_pengaturan')
      .select('*')
      .order('id', { ascending: true })
      .limit(1)
      .maybeSingle();
    return (data as PengaturanPPDB) || DEFAULT_PPDB;
  } catch {
    return DEFAULT_PPDB;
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

export function parseStructuredLines(rawText?: string | null): Array<{ title: string; desc: string }> {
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

export function resolveMediaUrl(path?: string | null, fallback = '/uploads/galeri/gedung-sekolah.svg'): string {
  if (!path) return fallback;
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
    return path;
  }
  return '/' + path.replace(/^\/+/, '');
}

export async function generateNomorPendaftaran(tahunAjaran = '2027/2028'): Promise<string> {
  const match = tahunAjaran.match(/(\d{4})/);
  const prefix = match ? match[1] : '2027';
  const supabase = getSupabaseAdmin();

  const { data: latest } = await supabase
    .from('ppdb_pendaftar')
    .select('id')
    .order('id', { ascending: false })
    .limit(1)
    .maybeSingle();

  let next = (latest?.id ? Number(latest.id) : 0) + 1;

  while (true) {
    const candidate = `PPDB-${prefix}-${String(next).padStart(4, '0')}`;
    const { data: exists } = await supabase
      .from('ppdb_pendaftar')
      .select('id')
      .eq('nomor_pendaftaran', candidate)
      .maybeSingle();
    if (!exists) {
      return candidate;
    }
    next++;
  }
}

export async function logActivity(
  session: AdminSession | null,
  aksi: string,
  detail = '',
  ipAddress = ''
): Promise<void> {
  if (!isSupabaseConfigured()) return;
  try {
    const supabase = getSupabaseAdmin();
    await supabase.from('activity_logs').insert({
      admin_id: session?.id ?? null,
      username: session?.username ?? 'system',
      role: session?.role ?? 'guest',
      aksi,
      detail,
      ip_address: ipAddress.slice(0, 45),
    });
  } catch {
    // Jangan menghentikan proses utama bila log gagal
  }
}
