-- ============================================================
-- SUPABASE (POSTGRESQL) SCHEMA: WEBSITE SEKOLAH SDIT KUNTUM BUMI
-- Jalankan isi file ini di Supabase -> SQL Editor -> Run
-- ============================================================

-- 1. Tabel admins
CREATE TABLE IF NOT EXISTS admins (
  id BIGSERIAL PRIMARY KEY,
  nama_lengkap VARCHAR(100) NOT NULL,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'admin' CHECK (role IN ('superadmin', 'admin', 'panitia_ppdb', 'editor')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Penanda __INIT_ADMIN123__ dan __INIT_PANITIA123__ otomatis di-hash bcrypt
-- saat login / pemuatan pertama oleh server Next.js.
INSERT INTO admins (nama_lengkap, username, password_hash, role, is_active) VALUES
('Administrator Utama', 'admin', '__INIT_ADMIN123__', 'superadmin', TRUE),
('Panitia PPDB SDIT Kuntum Bumi', 'panitia', '__INIT_PANITIA123__', 'panitia_ppdb', TRUE)
ON CONFLICT (username) DO NOTHING;

-- 2. Tabel profil_sekolah
CREATE TABLE IF NOT EXISTS profil_sekolah (
  id BIGSERIAL PRIMARY KEY,
  nama_sekolah VARCHAR(150) NOT NULL,
  subjudul_brand VARCHAR(120) NOT NULL DEFAULT 'Jenjang SD / MI • Akreditasi Unggul',
  inisial_logo VARCHAR(10) NOT NULL DEFAULT 'KB',
  logo_sekolah TEXT NULL,
  foto_sekolah TEXT NULL,
  foto_denah TEXT NULL,
  link_maps TEXT NULL,
  jenjang VARCHAR(50) NOT NULL,
  tagline VARCHAR(255) NOT NULL,
  deskripsi_singkat TEXT NOT NULL,
  tentang_sekolah TEXT NOT NULL,
  sambutan_kepsek TEXT NOT NULL,
  nama_kepsek VARCHAR(120) NOT NULL,
  foto_kepsek TEXT NULL,
  visi TEXT NOT NULL,
  misi TEXT NOT NULL,
  program_unggulan TEXT NOT NULL,
  fasilitas TEXT NOT NULL,
  ekstrakurikuler TEXT NOT NULL,
  alamat VARCHAR(255) NOT NULL,
  telepon VARCHAR(40) NOT NULL,
  whatsapp VARCHAR(40) NOT NULL,
  email VARCHAR(120) NOT NULL,
  instagram VARCHAR(100) NOT NULL,
  jam_operasional VARCHAR(180) NOT NULL DEFAULT 'Senin - Jumat: 07.00 - 15.30 WIB | Sabtu: 07.30 - 12.00 WIB',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO profil_sekolah (
  id, nama_sekolah, subjudul_brand, inisial_logo, logo_sekolah, foto_sekolah, foto_denah, link_maps,
  jenjang, tagline, deskripsi_singkat, tentang_sekolah, sambutan_kepsek, nama_kepsek, foto_kepsek,
  visi, misi, program_unggulan, fasilitas, ekstrakurikuler,
  alamat, telepon, whatsapp, email, instagram, jam_operasional
) VALUES (
  1,
  'SDIT Kuntum Bumi',
  'Jenjang SD / MI • Akreditasi Unggul',
  'KB',
  NULL,
  '/uploads/galeri/gedung-sekolah.svg',
  NULL,
  NULL,
  'SD / MI',
  'Mencetak Generasi Cerdas, Berakhlak, dan Siap Masa Depan',
  'Sekolah modern yang mengutamakan pendidikan karakter, akademik unggul, kegiatan ekstrakurikuler, dan pembinaan siswa secara terarah.',
  E'SDIT Kuntum Bumi merupakan Sekolah Dasar Islam Terpadu yang memadukan kurikulum nasional berbasis merdeka belajar dengan penguatan nilai-nilai karakter islami, literasi sains, dan kecakapan abad ke-21.\n\nDidukung oleh tenaga pendidik profesional, lingkungan belajar yang aman dan asri, serta pendampingan personal untuk setiap peserta didik, kami berkomitmen menumbuhkan potensi akademik maupun non-akademik siswa sejak dini secara seimbang dan menyenangkan.',
  E'Assalamu''alaikum Warahmatullahi Wabarakatuh.\n\nPuji syukur ke hadirat Allah SWT atas segala limpahan rahmat-Nya. Selamat datang di portal resmi SDIT Kuntum Bumi. Kehadiran website ini merupakan wujud komitmen kami dalam menghadirkan informasi pendidikan yang transparan, cepat, dan mudah diakses oleh orang tua siswa maupun masyarakat luas.\n\nDi SDIT Kuntum Bumi, kami percaya bahwa setiap anak adalah bintang dengan keunikan potensi masing-masing. Melalui sinergi antara guru, orang tua, dan lingkungan belajar yang positif, kami bertekad mencetak generasi yang cerdas secara intelektual, mulia dalam akhlak, cinta Al-Qur''an, serta siap menghadapi tantangan masa depan.\n\nMari bergabung bersama keluarga besar SDIT Kuntum Bumi pada Tahun Ajaran 2027/2028.\n\nWassalamu''alaikum Warahmatullahi Wabarakatuh.',
  'Ustadz H. Ahmad Fauzan, M.Pd.',
  '/uploads/profil/kepala-sekolah.svg',
  'Terwujudnya generasi SD/MI yang cerdas, berakhlak mulia, mencintai ilmu pengetahuan, mandiri, dan siap menghadapi masa depan.',
  E'Menyelenggarakan pembelajaran aktif, kreatif, dan menyenangkan berbasis karakter.\nMembiasakan adab islami, kedisiplinan, dan kecintaan terhadap Al-Qur''an dalam keseharian siswa.\nMengembangkan potensi akademik, literasi digital, dan numerasi secara terarah.\nMemfasilitasi bakat serta minat siswa melalui program ekstrakurikuler yang beragam.\nMembangun kemitraan harmonis antara sekolah, orang tua, dan masyarakat.',
  E'Program Tahfidz & Adab Islami|Pembiasaan ibadah harian, hafalan juz 30 & 29 secara bertahap, serta pembinaan karakter akhlakul karimah.\nProgram Sains, Matematika & STEM|Pembelajaran berbasis proyek dan eksperimen untuk melatih logika, kreativitas, dan kesiapan olimpiade.\nProgram Bahasa & Literasi Bilingual|Penguatan kemampuan Bahasa Indonesia, Bahasa Inggris aktif, dan Bahasa Arab dasar dalam suasana komunikatif.\nKelas Reguler Terpadu|Pendampingan belajar menyeluruh dengan rasio guru dan siswa yang ideal serta laporan perkembangan berkala.',
  E'Ruang Kelas Ber-AC & Multimedia|Ruang belajar nyaman dengan proyektor interaktif, pencahayaan alami, dan kapasitas maksimal 28 siswa.\nPerpustakaan Ramah Anak|Koleksi ribuan buku bacaan islami, ensiklopedia sains, dan pojok literasi digital.\nLaboratorium Komputer & Sains|Perangkat komputer edukatif dan alat peraga IPA lengkap untuk praktik siswa.\nMasjid Sekolah Nyaman|Pusat pembinaan ibadah berjamaah, tahfidz, dan kegiatan keagamaan siswa.\nLapangan Olahraga & Taman Bermain|Area futsal, basket mini, dan taman bermain aman dengan pengawasan guru.\nUKS & Kantin Sehat|Layanan kesehatan dasar terstandar serta kantin higienis tanpa pengawet.',
  E'Pramuka Penggalang & Siaga|Membentuk jiwa kepemimpinan, kemandirian, dan kepedulian sosial.\nTahfidz & Tilawah Qur''an|Pembinaan hafalan Al-Qur''an dan seni baca Al-Qur''an bersama pembimbing bersertifikat.\nRobotic & Coding Kids|Pengenalan logika pemrograman dasar dan perakitan robotika sederhana untuk anak SD.\nFutsal & Panahan|Melatih kebugaran jasmani, sportivitas, fokus, dan kerja sama tim.\nSeni Lukis, Kaligrafi & Hadroh|Menyalurkan kreativitas seni rupa dan seni musik islami siswa.\nEnglish & Science Club|Klub minat bakat untuk persiapan kompetisi tingkat kota hingga nasional.',
  'Jl. Pendidikan No. 10, Kota Bandung, Jawa Barat',
  '(022) 7654-3210',
  '0812-3456-7890',
  'info@smaharapanbangsa.sch.id',
  '@smaharapanbangsa',
  'Senin - Jumat: 07.00 - 15.30 WIB | Sabtu: 07.30 - 12.00 WIB'
)
ON CONFLICT (id) DO NOTHING;

-- 3. Tabel berita
CREATE TABLE IF NOT EXISTS berita (
  id BIGSERIAL PRIMARY KEY,
  judul VARCHAR(200) NOT NULL,
  slug VARCHAR(220) NOT NULL UNIQUE,
  kategori VARCHAR(60) NOT NULL DEFAULT 'Berita Sekolah',
  ringkasan TEXT NOT NULL,
  isi TEXT NOT NULL,
  gambar TEXT NULL,
  penulis_id BIGINT NULL REFERENCES admins(id) ON DELETE SET NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'publish' CHECK (status IN ('publish', 'draft')),
  views INTEGER NOT NULL DEFAULT 0,
  tanggal_publikasi DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO berita (judul, slug, kategori, ringkasan, isi, gambar, penulis_id, status, views, tanggal_publikasi) VALUES
(
  'Pembukaan Pendaftaran Siswa Baru (PPDB) SDIT Kuntum Bumi Tahun Ajaran 2027/2028',
  'pembukaan-ppdb-sdit-kuntum-bumi-2027-2028',
  'Pengumuman',
  'SDIT Kuntum Bumi resmi membuka pendaftaran peserta didik baru tahun ajaran 2027/2028 dengan kuota 180 siswa dan 5 pilihan jalur pendaftaran.',
  E'SDIT Kuntum Bumi resmi membuka Penerimaan Peserta Didik Baru (PPDB) untuk Tahun Ajaran 2027/2028. Orang tua calon siswa kini dapat melakukan pendaftaran secara daring melalui halaman PPDB Online di website resmi sekolah.\n\nPada tahun ajaran ini, sekolah menyediakan kuota sebanyak 180 siswa yang terbagi dalam lima jalur pendaftaran, yakni Jalur Reguler, Prestasi Akademik, Prestasi Non-Akademik, Afirmasi, dan Pindahan.\n\nCalon siswa dapat memilih program unggulan sesuai minat, mulai dari Program Tahfidz & Adab Islami, Sains Matematika & STEM, Bahasa & Literasi Bilingual, hingga Kelas Reguler Terpadu.',
  '/uploads/berita/ppdb-2027.svg',
  1, 'publish', 148, '2026-11-18'
),
(
  'Siswa SDIT Kuntum Bumi Raih Medali Emas Olimpiade Sains & Matematika Tingkat Kota',
  'siswa-raih-medali-emas-olimpiade-sains',
  'Prestasi',
  'Tim Olimpiade Sains SDIT Kuntum Bumi berhasil membawa pulang 2 medali emas dan 1 medali perak pada ajang kompetisi pelajar SD/MI.',
  E'Kabar membanggakan datang dari tim pembinaan prestasi SDIT Kuntum Bumi. Dalam ajang Kompetisi Sains dan Matematika Pelajar SD/MI, tiga siswa kelas V berhasil menorehkan prestasi gemilang dengan meraih 2 medali emas dan 1 medali perak.\n\nKeberhasilan ini menjadi bukti bahwa pembinaan terarah melalui kelas unggulan STEM dan ekstrakurikuler Science Club mampu mendorong peserta didik berprestasi optimal tanpa meninggalkan pembiasaan akhlak mulia.',
  '/uploads/berita/prestasi-sains.svg',
  1, 'publish', 96, '2026-11-10'
),
(
  'Kegiatan Market Day & Gelar Karya Proyek Karakter Menumbuhkan Jiwa Wirausaha Sejak Dini',
  'market-day-dan-gelar-karya-proyek-karakter',
  'Kegiatan',
  'Suasana semarak menyelimuti halaman sekolah saat siswa menampilkan produk kreatif dan makanan sehat dalam acara tahunan Market Day.',
  E'Ratusan siswa dan orang tua memadati lapangan utama SDIT Kuntum Bumi dalam agenda tahunan Market Day dan Gelar Karya Proyek Penguatan Karakter. Setiap kelas berkolaborasi merancang stan bazar kreatif yang menjajakan makanan sehat buatan sendiri hingga kerajinan karya siswa.\n\nMelalui kegiatan ini, siswa belajar mempraktikkan kejujuran dalam bertransaksi, berhitung cepat, dan kerja sama tim.',
  '/uploads/berita/market-day.svg',
  1, 'publish', 74, '2026-11-02'
),
(
  'Wisuda Tahfidz Juz 30 Angkatan Ke-8 Diikuti 65 Peserta Didik dengan Khidmat',
  'wisuda-tahfidz-juz-30-angkatan-ke-8',
  'Keagamaan',
  'Sebanyak 65 siswa berhasil menuntaskan hafalan Juz 30 dan mengikuti prosesi uji publik serta wisuda tahfidz bersama orang tua.',
  E'SDIT Kuntum Bumi sukses menyelenggarakan Wisuda Tahfidz Juz 30 Angkatan Ke-8 di Masjid Sekolah. Sebanyak 65 peserta didik dari kelas III hingga kelas VI dinyatakan lulus uji munaqosah hafalan Al-Qur''an dengan predikat baik dan mumtaz.',
  '/uploads/berita/wisuda-tahfidz.svg',
  1, 'publish', 112, '2026-10-24'
)
ON CONFLICT (slug) DO NOTHING;

-- 4. Tabel galeri
CREATE TABLE IF NOT EXISTS galeri (
  id BIGSERIAL PRIMARY KEY,
  judul VARCHAR(160) NOT NULL,
  kategori VARCHAR(60) NOT NULL DEFAULT 'Kegiatan',
  deskripsi TEXT NULL,
  gambar TEXT NOT NULL,
  tanggal_kegiatan DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO galeri (judul, kategori, deskripsi, gambar, tanggal_kegiatan) VALUES
('Gedung Utama & Halaman Asri SDIT Kuntum Bumi', 'Fasilitas', 'Lingkungan sekolah yang bersih, hijau, aman, dan ramah anak.', '/uploads/galeri/gedung-sekolah.svg', '2026-10-05'),
('Suasana Belajar Interaktif di Kelas Multimedia', 'Akademik', 'Pembelajaran aktif berbasis diskusi kelompok dan media visual di ruang kelas ber-AC.', '/uploads/galeri/kelas-multimedia.svg', '2026-10-14'),
('Praktikum Sains & Robotika Dasar', 'Akademik', 'Siswa mengeksplorasi eksperimen IPA dan merakit modul robotika edukatif bersama pembimbing.', '/uploads/galeri/lab-sains.svg', '2026-10-21'),
('Wisuda Tahfidz & Pembinaan Akhlak', 'Keagamaan', 'Momen khidmat uji hafalan Al-Qur''an dan pembiasaan adab islami siswa.', '/uploads/galeri/kegiatan-tahfidz.svg', '2026-10-24'),
('Ekstrakurikuler Pramuka & Kepemimpinan', 'Ekstrakurikuler', 'Latihan kepramukaan rutin untuk membangun kemandirian, disiplin, dan kerja sama tim.', '/uploads/galeri/ekskul-pramuka.svg', '2026-11-04'),
('Pojok Baca & Perpustakaan Ramah Anak', 'Fasilitas', 'Kegiatan literasi pagi siswa di ruang perpustakaan sekolah dengan koleksi buku beragam.', '/uploads/galeri/perpustakaan.svg', '2026-11-12');

-- 5. Tabel ppdb_pengaturan
CREATE TABLE IF NOT EXISTS ppdb_pengaturan (
  id BIGSERIAL PRIMARY KEY,
  tahun_ajaran VARCHAR(30) NOT NULL,
  status_ppdb VARCHAR(15) NOT NULL DEFAULT 'Buka' CHECK (status_ppdb IN ('Buka', 'Tutup')),
  kuota_siswa INTEGER NOT NULL DEFAULT 180,
  biaya_pendaftaran INTEGER NOT NULL DEFAULT 150000,
  info_biaya_pendidikan TEXT NOT NULL,
  jadwal_ppdb TEXT NOT NULL,
  syarat_pendaftaran TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO ppdb_pengaturan (
  id, tahun_ajaran, status_ppdb, kuota_siswa, biaya_pendaftaran,
  info_biaya_pendidikan, jadwal_ppdb, syarat_pendaftaran
) VALUES (
  1,
  '2027/2028',
  'Buka',
  180,
  150000,
  E'Biaya Formulir Pendaftaran: Rp150.000 (dibayarkan saat verifikasi berkas)\nDana Pengembangan Pendidikan (Uang Pangkal): Rp4.500.000 (dapat diangsur 3x, tersedia potongan jalur prestasi & afirmasi)\nSPP Bulanan: Rp450.000 / bulan (sudah termasuk kegiatan ekstrakurikuler reguler & pembinaan tahfidz)\nPaket Seragam & Buku Paket Tahun Pertama: Rp1.250.000',
  E'Gelombang 1 (Pendaftaran Dini): 1 November 2026 - 31 Januari 2027\nGelombang 2 (Reguler): 1 Februari 2027 - 30 April 2027\nObservasi & Pemetaan Kesiapan Belajar: Setiap hari Sabtu pukul 08.00 - 11.00 WIB\nPengumuman Hasil Seleksi: Maksimal 7 hari kerja setelah observasi',
  E'Berusia minimal 6 tahun pada bulan Juli 2027 (atau melampirkan rekomendasi psikolog untuk usia 5,5 tahun)\nMengisi formulir PPDB Online dengan data lengkap dan valid\nFotokopi Akta Kelahiran dan Kartu Keluarga (dibawa saat verifikasi)\nPas foto terbaru ukuran 3x4 sebanyak 2 lembar\nSurat keterangan asal sekolah TK/RA/PAUD atau surat pindah resmi untuk jalur pindahan'
)
ON CONFLICT (id) DO NOTHING;

-- 6. Tabel ppdb_pendaftar
CREATE TABLE IF NOT EXISTS ppdb_pendaftar (
  id BIGSERIAL PRIMARY KEY,
  nomor_pendaftaran VARCHAR(40) NOT NULL UNIQUE,
  nama_lengkap VARCHAR(120) NOT NULL,
  nisn VARCHAR(30) NOT NULL,
  tempat_lahir VARCHAR(80) NOT NULL,
  tanggal_lahir DATE NOT NULL,
  jenis_kelamin VARCHAR(20) NOT NULL CHECK (jenis_kelamin IN ('Laki-laki', 'Perempuan')),
  agama VARCHAR(30) NOT NULL DEFAULT 'Islam',
  alamat_lengkap TEXT NOT NULL,
  no_wa VARCHAR(30) NOT NULL,
  email VARCHAR(120) NOT NULL,
  asal_sekolah VARCHAR(120) NOT NULL,
  tahun_lulus VARCHAR(10) NOT NULL,
  pilihan_program VARCHAR(100) NOT NULL,
  jalur_pendaftaran VARCHAR(40) NOT NULL DEFAULT 'Reguler' CHECK (jalur_pendaftaran IN ('Reguler', 'Prestasi Akademik', 'Prestasi Non-Akademik', 'Afirmasi', 'Pindahan')),
  berkas_lampiran TEXT NULL,
  catatan_tambahan TEXT NULL,
  status_pendaftaran VARCHAR(30) NOT NULL DEFAULT 'Menunggu Verifikasi' CHECK (status_pendaftaran IN ('Menunggu Verifikasi', 'Terverifikasi', 'Diterima', 'Ditolak')),
  catatan_admin TEXT NULL,
  tanggal_daftar TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Tabel ppdb_orang_tua
CREATE TABLE IF NOT EXISTS ppdb_orang_tua (
  id BIGSERIAL PRIMARY KEY,
  pendaftar_id BIGINT NOT NULL UNIQUE REFERENCES ppdb_pendaftar(id) ON DELETE CASCADE,
  nama_ayah VARCHAR(120) NOT NULL,
  pekerjaan_ayah VARCHAR(100) NOT NULL,
  nama_ibu VARCHAR(120) NOT NULL,
  pekerjaan_ibu VARCHAR(100) NOT NULL,
  no_wa_ortu VARCHAR(30) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO ppdb_pendaftar (
  id, nomor_pendaftaran, nama_lengkap, nisn, tempat_lahir, tanggal_lahir,
  jenis_kelamin, agama, alamat_lengkap, no_wa, email, asal_sekolah,
  tahun_lulus, pilihan_program, jalur_pendaftaran, berkas_lampiran,
  catatan_tambahan, status_pendaftaran, catatan_admin, tanggal_daftar
) VALUES
(1, 'PPDB-2027-0001', 'Muhammad Rayyan Alfarizi', '0192837461', 'Bandung', '2020-05-14', 'Laki-laki', 'Islam', 'Jl. Melati Indah No. 22', '081322445566', 'hendra.alfarizi@example.com', 'TKIT Cahaya Permata', '2027', 'Program Tahfidz & Adab Islami', 'Reguler', NULL, 'Sudah mengenal huruf hijaiyah dengan baik.', 'Diterima', 'Berkas lengkap dan lulus observasi.', '2026-11-20T09:15:00+07:00'),
(2, 'PPDB-2027-0002', 'Aisyah Humaira Putri', '0192837462', 'Bandung', '2020-08-03', 'Perempuan', 'Islam', 'Komp. Bumi Asri Blok C4', '081299887766', 'siti.aisyah.ortu@example.com', 'RA Al-Falah', '2027', 'Program Bahasa & Literasi Bilingual', 'Prestasi Akademik', NULL, 'Juara 1 Lomba Hafalan Surat Pendek.', 'Terverifikasi', 'Menunggu jadwal observasi hari Sabtu.', '2026-11-24T13:40:00+07:00'),
(3, 'PPDB-2027-0003', 'Naufal Zaki Pratama', '0192837463', 'Cimahi', '2020-03-19', 'Laki-laki', 'Islam', 'Jl. Sukajadi No. 88', '085711223344', 'pratama.family@example.com', 'TK Harapan Mulia', '2027', 'Program Sains, Matematika & STEM', 'Reguler', NULL, 'Tertarik dengan eksperimen sains.', 'Menunggu Verifikasi', NULL, '2026-11-28T10:05:00+07:00')
ON CONFLICT (nomor_pendaftaran) DO NOTHING;

SELECT setval(pg_get_serial_sequence('ppdb_pendaftar', 'id'), COALESCE((SELECT MAX(id) FROM ppdb_pendaftar), 1));
SELECT setval(pg_get_serial_sequence('profil_sekolah', 'id'), COALESCE((SELECT MAX(id) FROM profil_sekolah), 1));
SELECT setval(pg_get_serial_sequence('ppdb_pengaturan', 'id'), COALESCE((SELECT MAX(id) FROM ppdb_pengaturan), 1));

INSERT INTO ppdb_orang_tua (pendaftar_id, nama_ayah, pekerjaan_ayah, nama_ibu, pekerjaan_ibu, no_wa_ortu) VALUES
(1, 'Hendra Wijaya', 'Karyawan Swasta', 'Nadia Rahmawati', 'Guru PAUD', '081322445566'),
(2, 'Rizky Ramadhan', 'Wirausaha', 'Siti Nurhaliza', 'Ibu Rumah Tangga', '081299887766'),
(3, 'Budi Pratama', 'Pegawai Negeri Sipil', 'Dewi Anggraini', 'Akuntan', '085711223344')
ON CONFLICT (pendaftar_id) DO NOTHING;

-- 8. Tabel kontak_pesan
CREATE TABLE IF NOT EXISTS kontak_pesan (
  id BIGSERIAL PRIMARY KEY,
  nama VARCHAR(120) NOT NULL,
  email VARCHAR(120) NOT NULL,
  no_wa VARCHAR(30) NULL,
  subjek VARCHAR(160) NOT NULL,
  pesan TEXT NOT NULL,
  status_baca VARCHAR(20) NOT NULL DEFAULT 'Belum Dibaca' CHECK (status_baca IN ('Belum Dibaca', 'Sudah Dibaca')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO kontak_pesan (nama, email, no_wa, subjek, pesan, status_baca) VALUES
('Ibu Ratna Kusuma', 'ratna.kusuma@example.com', '081233445500', 'Jadwal Kunjungan Sekolah (School Tour)', 'Assalamu''alaikum admin, apakah orang tua bisa berkunjung hari Jumat pagi untuk melihat fasilitas kelas?', 'Belum Dibaca'),
('Bapak Dedi Setiawan', 'dedi.setiawan@example.com', '085677889911', 'Informasi Jalur Pindahan Kelas 3', 'Selamat pagi, saya berencana memindahkan putra saya ke kelas 3 pada semester baru.', 'Sudah Dibaca');

-- 9. Tabel activity_logs
CREATE TABLE IF NOT EXISTS activity_logs (
  id BIGSERIAL PRIMARY KEY,
  admin_id BIGINT NULL REFERENCES admins(id) ON DELETE SET NULL,
  username VARCHAR(50) NOT NULL,
  role VARCHAR(30) NOT NULL,
  aksi VARCHAR(100) NOT NULL,
  detail TEXT NULL,
  ip_address VARCHAR(45) NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Storage Bucket untuk upload logo, foto, galeri, denah, dan berkas PPDB
INSERT INTO storage.buckets (id, name, public)
VALUES ('school-media', 'school-media', TRUE)
ON CONFLICT (id) DO NOTHING;
