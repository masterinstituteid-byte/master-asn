import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { prisma } from "@/lib/db";

// Gambar soal disimpan di luar folder public (akses lewat route bergerbang login).
const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const IMG_DIR = path.join(DATA_DIR, "uploads", "gambar");

export const MIME_GAMBAR = ["image/png", "image/jpeg", "image/webp", "image/gif"];

export function gambarPath(id: string): string {
  return path.join(IMG_DIR, id);
}

export async function simpanGambar(bytes: ArrayBuffer, mime: string): Promise<string> {
  const buffer = Buffer.from(bytes);
  const g = await prisma.gambar.create({ data: { mime, ukuran: buffer.length } });
  await fs.mkdir(IMG_DIR, { recursive: true });
  await fs.writeFile(gambarPath(g.id), buffer);
  return g.id;
}

export async function getGambarMeta(id: string): Promise<{ mime: string } | null> {
  const g = await prisma.gambar.findUnique({ where: { id } });
  return g ? { mime: g.mime } : null;
}

// ---------------------------------------------------------------------------
// Unggah ZIP (Excel + gambar) — gambar dinormalkan di server seperti unggahan manual
// (sisi terpanjang maks 1000 px, WebP kualitas tinggi; GIF dibiarkan apa adanya).
// ---------------------------------------------------------------------------
const MAKS_SISI = 1000;
const MAKS_BYTE_GAMBAR = 5 * 1024 * 1024;
const MAKS_BYTE_ZIP_TOTAL = 60 * 1024 * 1024;
const MIME_EKSTENSI: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
};

async function normalkanGambar(buf: Buffer, mime: string): Promise<{ buf: Buffer; mime: string }> {
  if (mime === "image/gif") return { buf, mime };
  const sharp = (await import("sharp")).default;
  const out = await sharp(buf)
    .rotate()
    .resize({ width: MAKS_SISI, height: MAKS_SISI, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 90 })
    .toBuffer();
  return { buf: out, mime: "image/webp" };
}

export interface IsiZip {
  excel: ArrayBuffer;
  /** Pemetaan nama file gambar (huruf kecil, tanpa folder) → id Gambar tersimpan (lazy). */
  resolve: (nama: string) => Promise<string | null>;
}

/**
 * Buka ZIP berisi satu file .xlsx + gambar. Gambar baru disimpan saat dirujuk
 * Excel (resolve), dan tiap file hanya disimpan sekali walau dirujuk berulang.
 */
export async function bukaZipSoal(data: ArrayBuffer): Promise<IsiZip | { error: string }> {
  const JSZip = (await import("jszip")).default;
  let zip: InstanceType<typeof JSZip>;
  try {
    zip = await JSZip.loadAsync(data);
  } catch {
    return { error: "File ZIP rusak atau tidak terbaca." };
  }

  const entri = Object.values(zip.files).filter(
    (f) => !f.dir && !f.name.startsWith("__MACOSX/") && !path.basename(f.name).startsWith("."),
  );
  const excel = entri.filter((f) => /\.xlsx$/i.test(f.name) && !path.basename(f.name).startsWith("~$"));
  if (excel.length !== 1) {
    return {
      error: excel.length === 0
        ? "Di dalam ZIP tidak ada file Excel (.xlsx)."
        : "Di dalam ZIP ada lebih dari satu file Excel. Sisakan satu saja.",
    };
  }

  const gambar = new Map<string, (typeof entri)[number]>();
  for (const f of entri) {
    const ext = path.extname(f.name).slice(1).toLowerCase();
    if (MIME_EKSTENSI[ext]) gambar.set(path.basename(f.name).toLowerCase(), f);
  }

  let total = 0;
  const tersimpan = new Map<string, Promise<string | null>>();
  const resolve = (nama: string) => {
    const key = path.basename(nama.trim()).toLowerCase();
    if (!tersimpan.has(key)) {
      tersimpan.set(
        key,
        (async () => {
          const f = gambar.get(key);
          if (!f) return null;
          const buf = await f.async("nodebuffer");
          total += buf.length;
          if (buf.length > MAKS_BYTE_GAMBAR || total > MAKS_BYTE_ZIP_TOTAL) return null;
          const mime = MIME_EKSTENSI[path.extname(key).slice(1)];
          try {
            const n = await normalkanGambar(buf, mime);
            return await simpanGambar(n.buf.buffer.slice(n.buf.byteOffset, n.buf.byteOffset + n.buf.length) as ArrayBuffer, n.mime);
          } catch {
            return null;
          }
        })(),
      );
    }
    return tersimpan.get(key)!;
  };

  const excelBuf = await excel[0].async("arraybuffer");
  return { excel: excelBuf, resolve };
}
