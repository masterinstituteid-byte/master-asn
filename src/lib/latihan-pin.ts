import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "@/lib/db";

// ============================================================
// Gerbang PIN untuk paket LATIHAN (4 angka, diatur admin per paket,
// bisa diaktifkan & diberi masa berlaku). Terpisah dari PIN simulasi.
// ============================================================

/** Masa berlaku "bukti lolos PIN" (cookie) setelah PIN benar: 3 jam. */
export const PIN_PASS_TTL = 60 * 60 * 3;

/** Nama cookie bukti lolos PIN untuk sebuah paket latihan. */
export function pinCookieName(paketLatihanId: string): string {
  return `masterasn_pinlat_${paketLatihanId}`;
}

export interface PinGateLatihan {
  pinMulai: string | null;
  pinAktif: boolean;
  pinBerlakuSampai: string | null; // ISO string | null
}

/** Ambil hanya digit, maksimal 4. */
export function normalisasiPin(raw: string): string {
  return (raw ?? "").replace(/\D/g, "").slice(0, 4);
}

/** Gerbang TERPASANG: PIN aktif & berisi 4 angka (mengabaikan masa berlaku). */
export function pinGateAktif(p: PinGateLatihan): boolean {
  return p.pinAktif && normalisasiPin(p.pinMulai ?? "").length === 4;
}

/** PIN masih dalam masa berlaku (true bila tanpa batas waktu atau belum lewat). */
export function pinMasihBerlaku(p: PinGateLatihan, now: number = Date.now()): boolean {
  if (!p.pinBerlakuSampai) return true;
  const sampai = new Date(p.pinBerlakuSampai).getTime();
  if (Number.isNaN(sampai)) return true;
  return now <= sampai;
}

/** Gerbang terpasang DAN masih berlaku (status "Aktif" untuk tampilan admin). */
export function pinGateBerlaku(p: PinGateLatihan, now: number = Date.now()): boolean {
  return pinGateAktif(p) && pinMasihBerlaku(p, now);
}

/** Ambil data gerbang PIN sebuah paket latihan dari DB. */
export async function getPinGate(paketLatihanId: string): Promise<PinGateLatihan | null> {
  const p = await prisma.paketLatihan.findUnique({
    where: { id: paketLatihanId },
    select: { pinMulai: true, pinAktif: true, pinBerlakuSampai: true },
  });
  if (!p) return null;
  return {
    pinMulai: p.pinMulai ?? null,
    pinAktif: p.pinAktif,
    pinBerlakuSampai: p.pinBerlakuSampai ? p.pinBerlakuSampai.toISOString() : null,
  };
}

function secretKey(): Uint8Array {
  const s = process.env.AUTH_SECRET;
  if (!s) throw new Error("AUTH_SECRET belum diset di .env");
  return new TextEncoder().encode(s);
}

/** Terbitkan token "bukti lolos PIN" untuk paket latihan ini. */
export async function signPinPass(paketLatihanId: string): Promise<string> {
  return new SignJWT({ p: paketLatihanId })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(`pinlat:${paketLatihanId}`)
    .setIssuedAt()
    .setExpirationTime(`${PIN_PASS_TTL}s`)
    .sign(secretKey());
}

/** Verifikasi token bukti lolos PIN cocok untuk paket latihan ini. */
export async function verifyPinPass(
  token: string | undefined,
  paketLatihanId: string,
): Promise<boolean> {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return payload.sub === `pinlat:${paketLatihanId}` && payload.p === paketLatihanId;
  } catch {
    return false;
  }
}
