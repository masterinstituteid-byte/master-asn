"use server";

import { currentSession } from "@/lib/session-server";
import { simpanHasil, simpanReview, getPeringkat, type Peringkat } from "@/lib/hasil";
import type { HasilSubtes } from "@/lib/skd";

export interface HasilPayload {
  paketId: string | null;
  paketNama: string;
  nilaiTotal: number;
  nilaiMaksTotal: number;
  lulusSemua: boolean;
  perSubtes: HasilSubtes[];
  jumlahSoal: number;
  waktuTerpakaiDetik: number;
}

/**
 * Simpan RINGKASAN hasil (nilai per subtes) ke database — payload kecil, andal.
 * Mengembalikan { ok, id }; `id` dipakai untuk mengisi snapshot pembahasan
 * secara terpisah lewat simpanReviewAction. Bila sesi tidak valid, dilewati
 * (hasil tetap ada di localStorage peserta melalui halaman /hasil).
 */
export async function simpanHasilAction(
  payload: HasilPayload,
): Promise<{ ok: boolean; id: string | null }> {
  const s = await currentSession();
  if (!s?.sub) return { ok: false, id: null };
  try {
    const id = await simpanHasil({ userId: s.sub, ...payload });
    return { ok: true, id };
  } catch (e) {
    console.error("[simpanHasil] gagal menyimpan ringkasan hasil:", e);
    return { ok: false, id: null };
  }
}

/**
 * Isi snapshot pembahasan (review) pada baris hasil yang sudah tersimpan.
 * Dipanggil terpisah setelah simpanHasilAction; payload besar. Kegagalannya
 * TIDAK memengaruhi ringkasan yang sudah tercatat (nilai tetap muncul di admin).
 */
export async function simpanReviewAction(id: string, review: string): Promise<boolean> {
  const s = await currentSession();
  if (!s?.sub) return false;
  try {
    await simpanReview(id, s.sub, review);
    return true;
  } catch (e) {
    console.error("[simpanReview] gagal menyimpan snapshot pembahasan:", e);
    return false;
  }
}

/** Peringkat/persentil sebuah nilai pada satu paket (untuk halaman hasil). */
export async function getPeringkatAction(
  paketId: string,
  nilaiTotal: number,
): Promise<Peringkat | null> {
  const s = await currentSession();
  if (!s?.sub) return null;
  try {
    return await getPeringkat(paketId, nilaiTotal);
  } catch {
    return null;
  }
}
