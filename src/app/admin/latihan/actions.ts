"use server";

import { revalidatePath } from "next/cache";
import { currentSession } from "@/lib/session-server";
import { isAdminSession } from "@/lib/admin";
import type { SoalInput } from "@/lib/soal";
import { parseSoalExcel, type HasilParse } from "@/lib/excel";
import { bukaZipSoal } from "@/lib/gambar";
import {
  createPaketLatihan,
  updatePaketLatihan,
  deletePaketLatihan,
  createSoalLatihan,
  updateSoalLatihan,
  deleteSoalLatihan,
  importSoalLatihan,
  type PaketLatihanInput,
} from "@/lib/latihan";

async function assertAdmin() {
  const s = await currentSession();
  if (!(await isAdminSession(s))) {
    throw new Error("Tidak diizinkan.");
  }
}

function revalidate() {
  revalidatePath("/admin/latihan");
  revalidatePath("/latihan");
}

// ---- Paket Latihan ----
export async function createPaketLatihanAction(
  input: PaketLatihanInput,
): Promise<string> {
  await assertAdmin();
  const id = await createPaketLatihan(input);
  revalidate();
  return id;
}

export async function updatePaketLatihanAction(
  id: string,
  data: Partial<PaketLatihanInput>,
) {
  await assertAdmin();
  await updatePaketLatihan(id, data);
  revalidate();
}

export async function deletePaketLatihanAction(id: string) {
  await assertAdmin();
  await deletePaketLatihan(id);
  revalidate();
}

// ---- Soal Latihan ----
export async function createSoalLatihanAction(
  paketLatihanId: string,
  input: SoalInput,
) {
  await assertAdmin();
  await createSoalLatihan(paketLatihanId, input);
  revalidate();
}

export async function updateSoalLatihanAction(id: string, input: SoalInput) {
  await assertAdmin();
  await updateSoalLatihan(id, input);
  revalidate();
}

export async function deleteSoalLatihanAction(id: string) {
  await assertAdmin();
  await deleteSoalLatihan(id);
  revalidate();
}

// ---- Impor Excel / ZIP (format sama seperti paket simulasi) ----
export async function parseExcelLatihanAction(
  formData: FormData,
): Promise<HasilParse> {
  await assertAdmin();
  const file = formData.get("file");
  const kosong = { TWK: 0, TIU: 0, TKP: 0 };
  if (!(file instanceof File)) {
    return { soal: [], errors: ["Tidak ada file yang diunggah."], ringkas: kosong };
  }
  if (/\.zip$/i.test(file.name)) {
    const isi = await bukaZipSoal(await file.arrayBuffer());
    if ("error" in isi) return { soal: [], errors: [isi.error], ringkas: kosong };
    return parseSoalExcel(isi.excel, isi.resolve);
  }
  return parseSoalExcel(await file.arrayBuffer());
}

export async function importSoalLatihanAction(
  paketLatihanId: string,
  soal: SoalInput[],
  mode: "ganti" | "tambah",
): Promise<number> {
  await assertAdmin();
  const n = await importSoalLatihan(paketLatihanId, soal, mode);
  revalidate();
  return n;
}
