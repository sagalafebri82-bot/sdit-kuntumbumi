import { createClient, SupabaseClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';

let adminClient: SupabaseClient | null = null;
let defaultAdminsChecked = false;
let bucketChecked = false;

export function getStorageBucket(): string {
  return process.env.SUPABASE_STORAGE_BUCKET || 'school-media';
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export function getSupabaseAdmin(): SupabaseClient {
  if (adminClient) {
    return adminClient;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      'Environment variable NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum diatur.'
    );
  }

  adminClient = createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return adminClient;
}

/**
 * Mengubah penanda password awal dari schema.sql menjadi bcrypt hash asli
 * secara otomatis saat pertama kali server berjalan.
 */
export async function ensureDefaultAdminsHashed(): Promise<void> {
  if (defaultAdminsChecked || !isSupabaseConfigured()) {
    return;
  }

  try {
    const supabase = getSupabaseAdmin();
    const defaults: Record<string, string> = {
      __INIT_ADMIN123__: 'admin123',
      __INIT_PANITIA123__: 'panitia123',
    };

    const { count, error: countErr } = await supabase
      .from('admins')
      .select('*', { count: 'exact', head: true });

    if (countErr) {
      return;
    }

    if ((count ?? 0) === 0) {
      const adminHash = await bcrypt.hash('admin123', 10);
      const panitiaHash = await bcrypt.hash('panitia123', 10);
      await supabase.from('admins').insert([
        {
          nama_lengkap: 'Administrator Utama',
          username: 'admin',
          password_hash: adminHash,
          role: 'superadmin',
          is_active: true,
        },
        {
          nama_lengkap: 'Panitia PPDB SDIT Kuntum Bumi',
          username: 'panitia',
          password_hash: panitiaHash,
          role: 'panitia_ppdb',
          is_active: true,
        },
      ]);
      defaultAdminsChecked = true;
      return;
    }

    const { data: rows, error: selErr } = await supabase
      .from('admins')
      .select('id, password_hash')
      .in('password_hash', Object.keys(defaults));

    if (selErr) {
      return;
    }

    if (rows && rows.length > 0) {
      for (const row of rows) {
        const plain = defaults[row.password_hash];
        if (plain) {
          const hashed = await bcrypt.hash(plain, 10);
          await supabase
            .from('admins')
            .update({ password_hash: hashed })
            .eq('id', row.id);
        }
      }
    }

    defaultAdminsChecked = true;
  } catch {
    defaultAdminsChecked = false;
  }
}

export async function ensureStorageBucket(): Promise<void> {
  if (bucketChecked || !isSupabaseConfigured()) {
    return;
  }
  bucketChecked = true;

  try {
    const supabase = getSupabaseAdmin();
    const bucket = getStorageBucket();
    const { data: buckets } = await supabase.storage.listBuckets();
    if (!buckets?.some((b) => b.name === bucket)) {
      await supabase.storage.createBucket(bucket, { public: true });
    }
  } catch {
    // Abaikan jika bucket sudah ada atau izin terbatas
  }
}

export async function uploadFileToStorage(
  file: File,
  folder: string,
  allowedExtensions: string[],
  maxBytes = 3 * 1024 * 1024
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  if (file.size > maxBytes) {
    const maxMb = (maxBytes / (1024 * 1024)).toFixed(1);
    return { ok: false, error: `Ukuran berkas melebihi batas maksimal ${maxMb} MB.` };
  }

  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (!allowedExtensions.includes(ext)) {
    return {
      ok: false,
      error: `Format berkas tidak diizinkan. Gunakan: ${allowedExtensions.join(', ')}`,
    };
  }

  await ensureStorageBucket();
  const supabase = getSupabaseAdmin();
  const bucket = getStorageBucket();
  const randomPart = Math.random().toString(36).slice(2, 10);
  const objectPath = `${folder}/${folder}-${Date.now()}-${randomPart}.${ext}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const { error } = await supabase.storage.from(bucket).upload(objectPath, buffer, {
    contentType: file.type || 'application/octet-stream',
    upsert: false,
  });

  if (error) {
    return { ok: false, error: `Gagal mengunggah berkas ke storage: ${error.message}` };
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(objectPath);
  return { ok: true, url: data.publicUrl };
}

export async function deleteStorageFileByUrl(publicUrl?: string | null): Promise<void> {
  if (!publicUrl || !publicUrl.startsWith('http') || !isSupabaseConfigured()) {
    return;
  }

  try {
    const bucket = getStorageBucket();
    const marker = `/storage/v1/object/public/${bucket}/`;
    const idx = publicUrl.indexOf(marker);
    if (idx === -1) {
      return;
    }
    const objectPath = decodeURIComponent(publicUrl.slice(idx + marker.length));
    const supabase = getSupabaseAdmin();
    await supabase.storage.from(bucket).remove([objectPath]);
  } catch {
    // Abaikan kegagalan hapus file lama
  }
}
