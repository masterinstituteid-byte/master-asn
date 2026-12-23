import type { Metadata } from "next";
import { Container, Badge, ButtonLink, Eyebrow } from "@/components/ui";
import { IconClock, IconTarget, IconArrowRight, IconLayers } from "@/components/icons";
import { SUBTES } from "@/lib/skd";
import { getPaketLatihanAktif } from "@/lib/latihan";

export const metadata: Metadata = { title: "Latihan Terfokus" };
export const dynamic = "force-dynamic";

function menit(detik: number): number {
  return Math.round(detik / 60);
}
function tone(s: string): "brand" | "gold" | "success" {
  return s === "TWK" ? "brand" : s === "TIU" ? "success" : "gold";
}

export default async function LatihanPage() {
  const paket = await getPaketLatihanAktif();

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

      {paket.length === 0 ? (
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
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {paket.map((p) => (
            <div
              key={p.id}
              className="flex flex-col rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-lift)]"
            >
              <div className="flex items-center gap-2">
                <Badge tone={tone(p.subtes)}>
                  <IconTarget width={13} height={13} /> {p.subtes} · {SUBTES[p.subtes].nama}
                </Badge>
              </div>
              <h3 className="mt-3 font-display text-lg font-bold text-heading">{p.nama}</h3>
              {p.deskripsi && <p className="mt-1 text-sm text-slate">{p.deskripsi}</p>}

              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 font-medium text-slate">
                  <IconClock width={13} height={13} /> {menit(p.durasiDetik)} menit
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 font-medium text-slate">
                  {p.jumlahSoal} soal
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 font-medium text-slate">
                  ±{p.jumlahSoal > 0 ? Math.round(p.durasiDetik / p.jumlahSoal) : 0} dtk/soal
                </span>
              </div>

              <div className="mt-6 flex-1" />
              <ButtonLink href={`/latihan-ujian?paket=${p.id}`} className="w-full">
                Mulai Latihan
                <IconArrowRight width={18} height={18} />
              </ButtonLink>
            </div>
          ))}
        </div>
      )}
    </Container>
  );
}
