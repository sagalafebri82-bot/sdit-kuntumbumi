import JSZip from 'jszip';
import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { logActivity } from '@/lib/helpers';
import { getStorageBucket, getSupabaseAdmin } from '@/lib/supabase';

const TABLES = [
  'admins',
  'profil_sekolah',
  'berita',
  'galeri',
  'ppdb_pengaturan',
  'ppdb_pendaftar',
  'ppdb_orang_tua',
  'kontak_pesan',
  'activity_logs',
];

function escapeSqlValue(val: unknown): string {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') return String(val);
  if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
  const str = String(val).replace(/'/g, "''");
  return `'${str}'`;
}

async function buildDatabaseBackup(): Promise<{
  sql: string;
  json: string;
}> {
  const supabase = getSupabaseAdmin();
  const dumpObj: Record<string, unknown[]> = {};
  const sqlLines: string[] = [
    '-- ============================================================',
    '-- BACKUP DATABASE SUPABASE (POSTGRESQL) - SDIT KUNTUM BUMI',
    `-- Tanggal Backup: ${new Date().toISOString()}`,
    '-- ============================================================',
    '',
  ];

  for (const table of TABLES) {
    const { data } = await supabase.from(table).select('*').order('id', { ascending: true });
    const rows = data || [];
    dumpObj[table] = rows;

    sqlLines.push(`-- Tabel: ${table} (${rows.length} baris)`);
    if (rows.length > 0) {
      const cols = Object.keys(rows[0]).join(', ');
      for (const row of rows) {
        const vals = Object.values(row).map(escapeSqlValue).join(', ');
        sqlLines.push(`INSERT INTO ${table} (${cols}) VALUES (${vals}) ON CONFLICT DO NOTHING;`);
      }
    }
    sqlLines.push('');
  }

  return {
    sql: sqlLines.join('\n'),
    json: JSON.stringify(dumpObj, null, 2),
  };
}

export async function GET(request: Request) {
  const auth = await requireAdminApi(['superadmin']);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || 'db';
  const timestamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);

  if (type === 'db') {
    const { sql } = await buildDatabaseBackup();
    const filename = `backup-db-kuntumbumi-${timestamp}.sql`;
    await logActivity(auth.session, 'Backup Database', `Mengunduh ${filename}`);

    return new NextResponse(sql, {
      status: 200,
      headers: {
        'Content-Type': 'application/sql; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
    });
  }

  if (type === 'web') {
    const { sql, json } = await buildDatabaseBackup();
    const zip = new JSZip();
    const root = zip.folder('backup-website-lengkap');

    root?.file(`database-backup-${timestamp}.sql`, sql);
    root?.file(`database-backup-${timestamp}.json`, json);

    // Sertakan seluruh file media yang diunggah ke Supabase Storage
    const supabase = getSupabaseAdmin();
    const bucket = getStorageBucket();
    for (const folder of ['profil', 'berita', 'galeri', 'ppdb']) {
      const { data: files } = await supabase.storage.from(bucket).list(folder, { limit: 500 });
      if (files && files.length > 0) {
        const mediaFolder = root?.folder(`storage/${folder}`);
        for (const f of files) {
          if (!f.name || f.name.endsWith('/')) continue;
          const { data: blob } = await supabase.storage
            .from(bucket)
            .download(`${folder}/${f.name}`);
          if (blob) {
            const arr = Buffer.from(await blob.arrayBuffer());
            mediaFolder?.file(f.name, arr);
          }
        }
      }
    }

    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
    const filename = `backup-website-lengkap-${timestamp}.zip`;
    await logActivity(auth.session, 'Backup Website Lengkap', `Mengunduh ${filename}`);

    return new NextResponse(new Uint8Array(zipBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
    });
  }

  return NextResponse.json({ error: 'Tipe backup tidak valid.' }, { status: 400 });
}

export async function DELETE() {
  const auth = await requireAdminApi(['superadmin']);
  if (!auth.ok) return auth.response;

  const supabase = getSupabaseAdmin();
  await supabase.from('activity_logs').delete().neq('id', 0);
  await logActivity(auth.session, 'Bersihkan Log Aktivitas', 'Riwayat log aktivitas lama telah dibersihkan.');
  return NextResponse.json({ ok: true });
}
