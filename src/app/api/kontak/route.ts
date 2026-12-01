import { NextResponse } from 'next/server';
import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Konfigurasi Supabase belum diatur.' }, { status: 500 });
  }

  try {
    const body = await request.json();
    const nama = String(body.nama ?? '').trim();
    const email = String(body.email ?? '').trim();
    const noWa = String(body.no_wa ?? '').trim();
    const subjek = String(body.subjek ?? '').trim();
    const pesan = String(body.pesan ?? '').trim();

    if (!nama || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !subjek || pesan.length < 10) {
      return NextResponse.json(
        { error: 'Nama, email valid, subjek, dan isi pesan (minimal 10 karakter) wajib diisi.' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('kontak_pesan').insert({
      nama,
      email,
      no_wa: noWa || null,
      subjek,
      pesan,
      status_baca: 'Belum Dibaca',
    });

    if (error) {
      return NextResponse.json({ error: 'Gagal menyimpan pesan.' }, { status: 500 });
    }

    return NextResponse.json({ ok: true, message: 'Pesan berhasil dikirim.' });
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }
}
