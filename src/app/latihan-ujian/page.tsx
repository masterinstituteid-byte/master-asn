import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getPaketLatihanById, getSoalLatihanUntukUjian } from "@/lib/latihan";
import { currentSession } from "@/lib/session-server";
import { isAdminSession } from "@/lib/admin";
import { pinGateAktif, verifyPinPass, pinCookieName } from "@/lib/latihan-pin";
import { LatihanRunner } from "@/components/latihan-runner";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Latihan Terfokus" };

export default async function LatihanUjianPage({
  searchParams,
}: {
  searchParams: Promise<{ paket?: string }>;
}) {
  const { paket: paketId } = await searchParams;
  if (!paketId) redirect("/latihan");

  const paket = await getPaketLatihanById(paketId);
  if (!paket || !paket.aktif) redirect("/latihan");

  // Gerbang PIN: bila aktif & peserta (non-admin) belum lolos verifikasi PIN
  // (tak ada cookie bukti lolos), akses langsung via URL ditolak.
  const session = await currentSession();
  const admin = await isAdminSession(session);
  if (!admin) {
    const gate = {
      pinMulai: paket.pinMulai,
      pinAktif: paket.pinAktif,
      pinBerlakuSampai: paket.pinBerlakuSampai,
    };
    if (pinGateAktif(gate)) {
      const token = (await cookies()).get(pinCookieName(paket.id))?.value;
      if (!(await verifyPinPass(token, paket.id))) redirect("/latihan");
    }
  }

  const soal = await getSoalLatihanUntukUjian(paket.id);
  if (soal.length === 0) redirect("/latihan");

  return (
    <LatihanRunner
      soal={soal}
      paketLatihanId={paket.id}
      paketNama={paket.nama}
      subtes={paket.subtes}
      durasiDetik={paket.durasiDetik}
    />
  );
}
