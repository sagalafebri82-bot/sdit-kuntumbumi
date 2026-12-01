# Website Sekolah & PPDB Online — SDIT Kuntum Bumi (Next.js + Supabase + Vercel)

Aplikasi portal sekolah dan PPDB Online lengkap berbasis **Next.js 15 (App Router + TypeScript)**, **Supabase (PostgreSQL + Storage)**, serta siap di-push ke **GitHub** dan di-deploy otomatis ke **Vercel**.

> Proyek PHP Native + MySQL (XAMPP) sebelumnya di folder `website-sekolah` tetap aman dan tidak tersentuh.

---

## Fitur Utama

- **Halaman Publik:** Beranda, Profil Sekolah (`/profil`), Sambutan Kepala Sekolah, Visi & Misi, Program Unggulan, Fasilitas, Ekstrakurikuler, Berita Sekolah (`/berita`, `/berita/[slug]`), Galeri Foto + Lightbox (`/galeri`), Kontak + Denah Lokasi (`/kontak`), dan PPDB Online (`/ppdb`, `/ppdb/sukses`, `/ppdb/cetak`).
- **PPDB Online:** Kuota 180 siswa, biaya pendaftaran Rp150.000, 5 jalur pendaftaran, nomor pendaftaran otomatis (`PPDB-2027-XXXX`), upload berkas opsional ke Supabase Storage, cek status pendaftaran, dan cetak bukti pendaftaran.
- **Panel Admin (`/admin`):**
  - **Super Admin (`superadmin`):** Akses penuh termasuk **Buat Akun & Role**, **Log Aktivitas**, **Backup Database (.sql)** & **Backup Lengkap (.zip)** otomatis terunduh di browser, serta seluruh modul sekolah.
  - **Admin Sekolah (`admin`):** Kelola Profil, Logo, Foto Sekolah/Denah, Berita, Galeri, PPDB, dan Pesan Kontak (tanpa akses Buat Akun maupun Log & Backup).
  - **Panitia PPDB (`panitia_ppdb`):** Khusus melihat & memverifikasi Data PPDB.
  - **Editor Konten (`editor`):** Khusus mengelola Berita & Galeri.

---

## Langkah Setup & Deploy ke GitHub + Vercel

### 1. Siapkan Database & Storage di Supabase (Gratis)
1. Buat proyek baru di [supabase.com](https://supabase.com).
2. Buka menu **SQL Editor** → salin seluruh isi file `supabase/schema.sql` → klik **Run**.
3. Buka **Project Settings → API** dan catat:
   - `Project URL` (`NEXT_PUBLIC_SUPABASE_URL`)
   - `service_role` key (`SUPABASE_SERVICE_ROLE_KEY`) — *jangan dibagikan ke publik*.

### 2. Jalankan Secara Lokal (Opsional)
```bash
npm install
cp .env.example .env.local
# Isi NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, AUTH_SECRET di .env.local
npm run dev
```
Buka `http://localhost:3000`.

### 3. Push ke GitHub & Deploy ke Vercel
1. Buat repository baru di GitHub, lalu push folder `website-sekolah-nextjs`:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Website Sekolah Next.js + Supabase"
   git branch -M main
   git remote add origin https://github.com/USERNAME/website-sekolah-nextjs.git
   git push -u origin main
   ```
2. Buka [vercel.com](https://vercel.com) → **Add New Project** → pilih repo GitHub Anda.
3. Pada bagian **Environment Variables**, tambahkan 4 variabel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SUPABASE_STORAGE_BUCKET` = `school-media`
   - `AUTH_SECRET` = *(string acak minimal 32 karakter)*
4. Klik **Deploy**.

---

## Akun Admin Default
- **Login Admin:** `/admin/login`
- **Super Admin:** Username `admin` | Password `admin123`
- **Panitia PPDB:** Username `panitia` | Password `panitia123`
