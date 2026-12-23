import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentSession } from "@/lib/session-server";
import { isAdminSession } from "@/lib/admin";
import { getAllPaketLatihan, getSoalLatihanByPaket } from "@/lib/latihan";
import { AdminLatihan } from "@/components/admin-latihan";

export const metadata: Metadata = { title: "Panel Latihan" };
export const dynamic = "force-dynamic";

export default async function AdminLatihanPage() {
  const session = await currentSession();
  if (!session) redirect("/login?next=/admin/latihan");
  if (!(await isAdminSession(session))) redirect("/dashboard");

  const paket = await getAllPaketLatihan();
  // Muat soal tiap paket sekaligus (jumlah paket latihan kecil).
  const soalPerPaket: Record<string, Awaited<ReturnType<typeof getSoalLatihanByPaket>>> = {};
  for (const p of paket) {
    soalPerPaket[p.id] = await getSoalLatihanByPaket(p.id);
  }

  return <AdminLatihan paket={paket} soalPerPaket={soalPerPaket} />;
}
