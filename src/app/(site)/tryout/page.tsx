import type { Metadata } from "next";
import {
  Container,
  Card,
  SectionHeading,
} from "@/components/ui";
import { IconInfo } from "@/components/icons";
import { SKD_TOTAL_SOAL } from "@/lib/skd";
import { getAllPaket } from "@/lib/paket";
import { getAksesUser, getPendingPaketUser } from "@/lib/transaksi";
import { getInfoPembayaran } from "@/lib/pengaturan";
import { currentSession } from "@/lib/session-server";
import { isAdminSession } from "@/lib/admin";
import { PaketPicker, type PaketKartu } from "@/components/paket-picker";

export const metadata: Metadata = {
  title: "Simulasi CAT",
  description:
    "Mulai simulasi SKD CPNS dengan sistem CAT: timer, navigasi soal bebas, dan penilaian passing grade otomatis.",
};

export const dynamic = "force-dynamic";

export default async function TryoutPage() {
  const paketList = (await getAllPaket()).filter((p) => p.aktif && p.total > 0);
  const total = SKD_TOTAL_SOAL;

  // Hak akses per paket untuk pengguna saat ini.
  const session = await currentSession();
  const admin = await isAdminSession(session);
  const [aksesSet, pendingSet, infoBayar] = session
    ? await Promise.all([
        getAksesUser(session.sub),
        getPendingPaketUser(session.sub),
        getInfoPembayaran(),
      ])
    : [new Set<string>(), new Set<string>(), await getInfoPembayaran()];

  const kartu: PaketKartu[] = paketList.map((p) => {
    const bisaAkses = admin || p.harga <= 0 || aksesSet.has(p.id);
    // Kunci hanya berlaku untuk paket gratis (bimbel); admin selalu bisa mulai (untuk menguji).
    const terkunci = p.harga === 0 && p.terkunci && !admin;
    return {
      id: p.id,
      nama: p.nama,
      deskripsi: p.deskripsi,
      harga: p.harga,
      jumlah: p.jumlah,
      total: p.total,
      bisaAkses,
      terkunci,
      menunggu: !bisaAkses && pendingSet.has(p.id),
    };
  });

  return (
    <>
      <Container wide className="py-16 lg:py-20">
        {/* ===== Pilih Paket ===== */}
        <div id="pilih-paket" className="scroll-mt-24">
          <SectionHeading
            title="Pilih paket simulasi"
            desc="Setiap paket berisi satu set soal lengkap. Pilih satu untuk masuk ruang ujian."
          />

          {kartu.length === 0 ? (
            <Card className="mt-8 flex items-center gap-4 p-6">
              <IconInfo width={22} height={22} className="shrink-0 text-brand-600" />
              <p className="text-sm text-slate">
                Belum ada paket yang siap dikerjakan. Admin dapat menambahkan paket &amp; soal
                dari panel admin.
              </p>
            </Card>
          ) : (
            <PaketPicker paket={kartu} infoBayar={infoBayar} totalTarget={total} />
          )}
        </div>
      </Container>
    </>
  );
}
