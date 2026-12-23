import "server-only";
import { prisma } from "@/lib/db";
import type { Soal, Opsi, Subtes } from "@/lib/skd";
import type { SoalInput } from "@/lib/soal";

// ---- Konversi baris DB <-> tipe aplikasi ----
interface SoalLatihanRow {
  id: string;
  nomor: number;
  subtes: string;
  materi: string;
  pertanyaan: string;
  gambar: string | null;
  opsi: string;
  kunci: string | null;
  pembahasan: string;
  tingkat: string;
}

function toApp(row: SoalLatihanRow): Soal {
  return {
    id: row.id,
    subtes: row.subtes as Subtes,
    materi: row.materi,
    pertanyaan: row.pertanyaan,
    gambar: row.gambar,
    opsi: JSON.parse(row.opsi) as Opsi[],
    kunci: row.kunci ?? undefined,
    pembahasan: row.pembahasan,
    tingkat: row.tingkat as Soal["tingkat"],
    paketId: null,
  };
}

// ---- Tipe ringkas untuk daftar ----
export interface PaketLatihanRingkas {
  id: string;
  nama: string;
  deskripsi: string;
  subtes: Subtes;
  durasiDetik: number;
  aktif: boolean;
  urutan: number;
  jumlahSoal: number;
  createdAt: string;
  // Gerbang PIN
  pinMulai: string | null;
  pinAktif: boolean;
  pinBerlakuSampai: string | null; // ISO | null
}

export interface PaketLatihanInput {
  nama: string;
  deskripsi?: string;
  subtes: Subtes;
  durasiDetik: number;
  aktif?: boolean;
  urutan?: number;
  pinMulai?: string | null;
  pinAktif?: boolean;
  pinBerlakuSampai?: string | null; // ISO | null
}

/** Normalisasi PIN: ambil digit, maks 4; kurang dari 4 → null (tanpa PIN). */
function rapihkanPin(raw: string | null | undefined): string | null {
  const d = (raw ?? "").replace(/\D/g, "").slice(0, 4);
  return d.length === 4 ? d : null;
}

// ---- Query PaketLatihan ----
export async function getAllPaketLatihan(): Promise<PaketLatihanRingkas[]> {
  const rows = await prisma.paketLatihan.findMany({
    orderBy: [{ urutan: "asc" }, { createdAt: "asc" }],
    include: { _count: { select: { soal: { where: { aktif: true } } } } },
  });
  return rows.map((p) => ({
    id: p.id,
    nama: p.nama,
    deskripsi: p.deskripsi,
    subtes: p.subtes as Subtes,
    durasiDetik: p.durasiDetik,
    aktif: p.aktif,
    urutan: p.urutan,
    jumlahSoal: p._count.soal,
    createdAt: p.createdAt.toISOString(),
    pinMulai: p.pinMulai ?? null,
    pinAktif: p.pinAktif,
    pinBerlakuSampai: p.pinBerlakuSampai ? p.pinBerlakuSampai.toISOString() : null,
  }));
}

/** Paket latihan yang tampil ke peserta: aktif & punya minimal 1 soal. */
export async function getPaketLatihanAktif(): Promise<PaketLatihanRingkas[]> {
  const all = await getAllPaketLatihan();
  return all.filter((p) => p.aktif && p.jumlahSoal > 0);
}

export async function getPaketLatihanById(
  id: string,
): Promise<PaketLatihanRingkas | null> {
  const p = await prisma.paketLatihan.findUnique({
    where: { id },
    include: { _count: { select: { soal: { where: { aktif: true } } } } },
  });
  if (!p) return null;
  return {
    id: p.id,
    nama: p.nama,
    deskripsi: p.deskripsi,
    subtes: p.subtes as Subtes,
    durasiDetik: p.durasiDetik,
    aktif: p.aktif,
    urutan: p.urutan,
    jumlahSoal: p._count.soal,
    createdAt: p.createdAt.toISOString(),
    pinMulai: p.pinMulai ?? null,
    pinAktif: p.pinAktif,
    pinBerlakuSampai: p.pinBerlakuSampai ? p.pinBerlakuSampai.toISOString() : null,
  };
}

// ---- Mutasi PaketLatihan ----
export async function createPaketLatihan(
  input: PaketLatihanInput,
): Promise<string> {
  const agg = await prisma.paketLatihan.aggregate({ _max: { urutan: true } });
  const p = await prisma.paketLatihan.create({
    data: {
      nama: input.nama,
      deskripsi: input.deskripsi ?? "",
      subtes: input.subtes,
      durasiDetik: Math.max(60, Math.round(input.durasiDetik)),
      aktif: input.aktif ?? true,
      urutan: input.urutan ?? (agg._max.urutan ?? 0) + 1,
    },
  });
  return p.id;
}

export async function updatePaketLatihan(
  id: string,
  data: Partial<PaketLatihanInput>,
): Promise<void> {
  await prisma.paketLatihan.update({
    where: { id },
    data: {
      ...(data.nama !== undefined ? { nama: data.nama } : {}),
      ...(data.deskripsi !== undefined ? { deskripsi: data.deskripsi } : {}),
      ...(data.subtes !== undefined ? { subtes: data.subtes } : {}),
      ...(data.durasiDetik !== undefined
        ? { durasiDetik: Math.max(60, Math.round(data.durasiDetik)) }
        : {}),
      ...(data.aktif !== undefined ? { aktif: data.aktif } : {}),
      ...(data.urutan !== undefined ? { urutan: data.urutan } : {}),
      ...(data.pinMulai !== undefined ? { pinMulai: rapihkanPin(data.pinMulai) } : {}),
      ...(data.pinAktif !== undefined ? { pinAktif: data.pinAktif } : {}),
      ...(data.pinBerlakuSampai !== undefined
        ? { pinBerlakuSampai: data.pinBerlakuSampai ? new Date(data.pinBerlakuSampai) : null }
        : {}),
    },
  });
}

export async function deletePaketLatihan(id: string): Promise<void> {
  // Soal ikut terhapus via onDelete: Cascade.
  await prisma.paketLatihan.delete({ where: { id } });
}

// ---- Query SoalLatihan ----
/** Soal sebuah paket latihan untuk diedit admin (urut nomor). */
export async function getSoalLatihanByPaket(
  paketLatihanId: string,
): Promise<Soal[]> {
  const rows = await prisma.soalLatihan.findMany({
    where: { paketLatihanId, aktif: true },
    orderBy: [{ nomor: "asc" }, { createdAt: "asc" }],
  });
  return rows.map(toApp);
}

/** Soal untuk dikerjakan peserta — apa adanya sesuai kurasi admin. */
export async function getSoalLatihanUntukUjian(
  paketLatihanId: string,
): Promise<Soal[]> {
  return getSoalLatihanByPaket(paketLatihanId);
}

// ---- Mutasi SoalLatihan ----
export async function createSoalLatihan(
  paketLatihanId: string,
  input: SoalInput,
): Promise<Soal> {
  let nomor = input.nomor;
  if (nomor === undefined) {
    const agg = await prisma.soalLatihan.aggregate({
      where: { paketLatihanId },
      _max: { nomor: true },
    });
    nomor = (agg._max.nomor ?? 0) + 1;
  }
  const row = await prisma.soalLatihan.create({
    data: {
      paketLatihanId,
      subtes: input.subtes,
      materi: input.materi,
      pertanyaan: input.pertanyaan,
      gambar: input.gambar ?? null,
      opsi: JSON.stringify(input.opsi),
      kunci: input.kunci ?? null,
      pembahasan: input.pembahasan,
      tingkat: input.tingkat,
      nomor,
    },
  });
  return toApp(row);
}

export async function updateSoalLatihan(
  id: string,
  input: SoalInput,
): Promise<Soal> {
  const row = await prisma.soalLatihan.update({
    where: { id },
    data: {
      subtes: input.subtes,
      materi: input.materi,
      pertanyaan: input.pertanyaan,
      gambar: input.gambar ?? null,
      opsi: JSON.stringify(input.opsi),
      kunci: input.kunci ?? null,
      pembahasan: input.pembahasan,
      tingkat: input.tingkat,
      ...(input.nomor !== undefined ? { nomor: input.nomor } : {}),
    },
  });
  return toApp(row);
}

export async function deleteSoalLatihan(id: string): Promise<void> {
  await prisma.soalLatihan.delete({ where: { id } });
}

/**
 * Impor massal soal ke paket latihan (dari unggahan Excel).
 * Subtes tiap soal DIPAKSA mengikuti subtes paket (latihan fokus satu subtes).
 * mode "ganti" menghapus soal lama dulu; "tambah" menyambung di belakang.
 */
export async function importSoalLatihan(
  paketLatihanId: string,
  inputs: SoalInput[],
  mode: "ganti" | "tambah" = "ganti",
): Promise<number> {
  const paket = await prisma.paketLatihan.findUnique({
    where: { id: paketLatihanId },
    select: { subtes: true },
  });
  if (!paket) throw new Error("Paket latihan tidak ditemukan.");

  if (mode === "ganti") {
    await prisma.soalLatihan.deleteMany({ where: { paketLatihanId } });
  }
  const mulai =
    mode === "tambah"
      ? await prisma.soalLatihan.count({ where: { paketLatihanId } })
      : 0;

  const data = inputs.map((input, i) => ({
    paketLatihanId,
    subtes: paket.subtes, // dipaksa ke subtes paket
    materi: input.materi,
    pertanyaan: input.pertanyaan,
    gambar: input.gambar ?? null,
    opsi: JSON.stringify(input.opsi),
    kunci: input.kunci ?? null,
    pembahasan: input.pembahasan,
    tingkat: input.tingkat,
    nomor: mulai + i + 1,
  }));

  await prisma.soalLatihan.createMany({ data });
  return data.length;
}
