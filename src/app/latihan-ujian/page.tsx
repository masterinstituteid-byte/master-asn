import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getPaketLatihanById, getSoalLatihanUntukUjian } from "@/lib/latihan";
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
