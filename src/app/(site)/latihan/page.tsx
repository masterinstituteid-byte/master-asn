import type { Metadata } from "next";
import { Container, ButtonLink, Eyebrow } from "@/components/ui";
import { IconArrowRight, IconLayers } from "@/components/icons";
import { getPaketLatihanAktif } from "@/lib/latihan";
import { currentSession } from "@/lib/session-server";
import { isAdminSession } from "@/lib/admin";
import { pinGateAktif } from "@/lib/latihan-pin";
import { LatihanPicker, type LatihanKartu } from "@/components/latihan-picker";

export const metadata: Metadata = { title: "Latihan Terfokus" };
export const dynamic = "force-dynamic";

export default async function LatihanPage() {
  const [paket, session] = await Promise.all([getPaketLatihanAktif(), currentSession()]);
  const admin = await isAdminSession(session);

  const kartu: LatihanKartu[] = paket.map((p) => ({
    id: p.id,
    nama: p.nama,
    deskripsi: p.deskripsi,
    subtes: p.subtes,
    durasiDetik: p.durasiDetik,
    jumlahSoal: p.jumlahSoal,
    // Admin selalu bisa langsung masuk (bypass PIN) untuk menguji.
    perluPin:
      !admin &&
      pinGateAktif({
        pinMulai: p.pinMulai,
        pinAktif: p.pinAktif,
        pinBerlakuSampai: p.pinBerlakuSampai,
      }),
  }));

  return (
    <Container wide className="py-10 sm:py-14">
      <div className="max-w-2xl">
        <Eyebrow>Latihan Terfokus</Eyebrow>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-heading sm:text-4xl">
          Latih manajemen waktu per subtes
        </h1>
        <p className="mt-3 text-slate">
          Drill satu subtes dengan timer ketat, lalu lihat <b className="text-heading">rapor waktu</b>:
          rata-rata per soal, soal yang menyita waktu, dan ritmemu — supaya tidak panik saat tes asli.
        </p>
      </div>

      {kartu.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-line bg-surface p-12 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-muted text-slate-400">
            <IconLayers width={28} height={28} />
          </span>
          <h2 className="mt-5 font-display text-xl font-bold text-heading">Latihan segera hadir</h2>
          <p className="mx-auto mt-2 max-w-sm text-slate">
            Paket latihan belum tersedia. Pengajar sedang menyiapkannya. Sementara itu kamu bisa
            mencoba simulasi lengkap.
          </p>
          <ButtonLink href="/tryout" size="lg" className="mt-6">
            Ke Simulasi
            <IconArrowRight width={18} height={18} />
          </ButtonLink>
        </div>
      ) : (
        <div className="mt-10">
          <LatihanPicker paket={kartu} />
        </div>
      )}
    </Container>
  );
}
