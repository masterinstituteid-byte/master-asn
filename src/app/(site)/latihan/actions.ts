"use server";

import { cookies } from "next/headers";
import {
  getPinGate,
  pinGateAktif,
  pinMasihBerlaku,
  normalisasiPin,
  signPinPass,
  pinCookieName,
  PIN_PASS_TTL,
} from "@/lib/latihan-pin";

/**
 * Verifikasi PIN paket latihan. Bila benar & masih berlaku, pasang cookie
 * "bukti lolos" agar peserta boleh membuka halaman ujian latihan.
 */
export async function verifikasiPinLatihanAction(
  paketLatihanId: string,
  pin: string,
): Promise<{ ok: boolean; error?: string }> {
  const gate = await getPinGate(paketLatihanId);
  if (!gate || !pinGateAktif(gate)) {
    // Tidak ada gerbang PIN → langsung boleh.
    return { ok: true };
  }
  if (!pinMasihBerlaku(gate)) {
    return { ok: false, error: "PIN untuk latihan ini sudah kedaluwarsa. Minta PIN baru ke pengajar." };
  }
  if (normalisasiPin(pin) !== normalisasiPin(gate.pinMulai ?? "")) {
    return { ok: false, error: "PIN salah. Coba lagi." };
  }
  const token = await signPinPass(paketLatihanId);
  (await cookies()).set(pinCookieName(paketLatihanId), token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: PIN_PASS_TTL,
  });
  return { ok: true };
}
