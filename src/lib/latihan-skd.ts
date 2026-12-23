// ============================================================
// FITUR LATIHAN — tipe & perhitungan hasil (client-safe, murni)
// Terpisah dari simulasi. Memakai ulang HANYA fungsi skoring murni
// `skorSoal` dari skd.ts (tanpa database), sesuai keputusan isolasi.
// ============================================================
import { SUBTES, skorSoal, type Soal, type Subtes } from "@/lib/skd";

/** Ambang "terlalu cepat" — soal dijawab <15 dtk ⇒ indikasi menebak/terburu. */
export const LATIHAN_CEPAT_DETIK = 15;
/** Ambang "kelamaan" — soal menyita >90 dtk. */
export const LATIHAN_LAMA_DETIK = 90;
/** Kunci localStorage untuk hasil latihan terakhir (dibaca halaman hasil). */
export const LATIHAN_HASIL_STORAGE_KEY = "masterasn:latihan:hasil-terakhir";
/** Prefix kunci localStorage progres latihan (tahan refresh). */
export function latihanProgresKey(paketLatihanId: string): string {
  return `masterasn:latihan:progres:${paketLatihanId}`;
}

/** Snapshot hasil yang disimpan ke localStorage setelah latihan selesai. */
export interface HasilLatihanTersimpan {
  paketLatihanId: string;
  paketNama: string;
  subtes: Subtes;
  durasiDetik: number;
  soal: Soal[];
  jawaban: Record<string, string | null>;
  /** id soal -> detik yang dihabiskan di soal itu. */
  waktuPerSoal: Record<string, number>;
  waktuTerpakaiDetik: number;
  selesaiPada: number; // epoch ms
}

export interface RincianMateri {
  materi: string;
  benar: number;
  total: number;
  persen: number; // 0-100
}

export interface RaporLatihan {
  // Skor
  nilai: number;
  nilaiMaks: number;
  benar: number;
  total: number;
  dijawab: number;
  kosong: number;
  rataRataPoin: number; // rata-rata poin per soal (0-5)
  // Waktu
  durasiDetik: number;
  waktuTerpakaiDetik: number;
  rataRataDetik: number; // rata-rata detik per soal dijawab
  idealDetik: number; // patokan ideal detik/soal
  soalTerlama: { nomor: number; detik: number } | null;
  jumlahCepat: number; // soal dijawab <15 dtk
  nomorCepat: number[];
  nomorLama: number[];
  kehabisanWaktu: boolean;
  // Rincian
  perMateri: RincianMateri[];
}

/** Benar jika TKP: poin ≥4; selain itu: poin = 5 (jawaban kunci). */
function soalDinilaiBenar(soal: Soal, skor: number): boolean {
  return soal.subtes === "TKP" ? skor >= 4 : skor === 5;
}

/**
 * Hitung rapor latihan lengkap (skor + manajemen waktu + rincian sub-materi).
 * Semua input sudah berbasis snapshot soal yang dikerjakan.
 */
export function hitungRaporLatihan(args: {
  soal: Soal[];
  jawaban: Record<string, string | null>;
  waktuPerSoal: Record<string, number>;
  durasiDetik: number;
  waktuTerpakaiDetik: number;
}): RaporLatihan {
  const { soal, jawaban, waktuPerSoal, durasiDetik, waktuTerpakaiDetik } = args;
  const total = soal.length;

  let nilai = 0;
  let nilaiMaks = 0;
  let benar = 0;
  let dijawab = 0;

  // Waktu
  let totalDetikDijawab = 0;
  let soalTerlama: { nomor: number; detik: number } | null = null;
  const nomorCepat: number[] = [];
  const nomorLama: number[] = [];

  // Rincian per sub-materi
  const materiMap = new Map<string, { benar: number; total: number }>();

  for (let i = 0; i < soal.length; i++) {
    const s = soal[i];
    const nomor = i + 1;
    const j = jawaban[s.id] ?? null;
    const skor = skorSoal(s, j);
    nilai += skor;
    nilaiMaks += 5; // tiap soal maksimal 5 (TWK/TIU benar=5; TKP poin tertinggi=5)

    const materi = s.materi || "Lainnya";
    const rec = materiMap.get(materi) ?? { benar: 0, total: 0 };
    rec.total += 1;

    if (j) {
      dijawab += 1;
      if (soalDinilaiBenar(s, skor)) {
        benar += 1;
        rec.benar += 1;
      }
      const detik = Math.max(0, Math.round(waktuPerSoal[s.id] ?? 0));
      totalDetikDijawab += detik;
      if (!soalTerlama || detik > soalTerlama.detik) soalTerlama = { nomor, detik };
      if (detik > 0 && detik < LATIHAN_CEPAT_DETIK) nomorCepat.push(nomor);
      if (detik > LATIHAN_LAMA_DETIK) nomorLama.push(nomor);
    }
    materiMap.set(materi, rec);
  }

  const kosong = total - dijawab;
  const rataRataDetik = dijawab > 0 ? Math.round(totalDetikDijawab / dijawab) : 0;
  const idealDetik = total > 0 ? Math.round(durasiDetik / total) : 0;
  // Kehabisan waktu: waktu terpakai mepet durasi (≥99%) DAN masih ada soal kosong.
  const kehabisanWaktu = waktuTerpakaiDetik >= durasiDetik * 0.99 && kosong > 0;

  const perMateri: RincianMateri[] = [...materiMap.entries()]
    .map(([materi, v]) => ({
      materi,
      benar: v.benar,
      total: v.total,
      persen: v.total > 0 ? Math.round((v.benar / v.total) * 100) : 0,
    }))
    .sort((a, b) => a.persen - b.persen); // terlemah dulu (fokus perbaikan)

  return {
    nilai,
    nilaiMaks,
    benar,
    total,
    dijawab,
    kosong,
    rataRataPoin: total > 0 ? Math.round((nilai / total) * 10) / 10 : 0,
    durasiDetik,
    waktuTerpakaiDetik,
    rataRataDetik,
    idealDetik,
    soalTerlama: soalTerlama && soalTerlama.detik > 0 ? soalTerlama : null,
    jumlahCepat: nomorCepat.length,
    nomorCepat,
    nomorLama,
    kehabisanWaktu,
    perMateri,
  };
}

/** Label subtes lengkap (mis. "TKP · Karakteristik Pribadi"). */
export function labelSubtes(subtes: Subtes): string {
  const cfg = SUBTES[subtes];
  return `${subtes} · ${cfg.nama}`;
}
