import {
  Container,
  ButtonLink,
  Badge,
  SectionHeading,
  Card,
} from "@/components/ui";
import {
  IconArrowRight,
  IconClock,
  IconPlay,
  IconShield,
  IconTarget,
  IconChart,
  IconBrain,
  IconCheckCircle,
  IconStar,
  IconQuote,
  IconSparkle,
  IconUsers,
  IconCheck,
} from "@/components/icons";
import { SUBTES, SUBTES_ORDER } from "@/lib/skd";
import { BANK_SOAL } from "@/data/questions";
import { RotatingWord } from "@/components/rotating-word";
import { Faq } from "@/components/faq";
import { formatRupiah } from "@/lib/format";
import { Reveal } from "@/components/reveal";
import { getTestimoniAktif, type TestimoniRingkas } from "@/lib/testimoni";
import { getPaketHargaAktif, type PaketHargaRingkas } from "@/lib/paket-harga";
import Link from "next/link";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [testimoni, plans] = await Promise.all([
    getTestimoniAktif(),
    getPaketHargaAktif(),
  ]);

  return (
    <div className="bg-gradient-to-b from-brand-50 via-brand-50/50 to-brand-50/80">
      {/* Layar pertama: hero + strip kepercayaan mengisi satu layar penuh,
          sehingga seksi berikutnya baru muncul saat di-scroll. */}
      <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col">
        <HeroFoto />
        <TrustStrip />
      </div>
      <Reveal><SubtesSection /></Reveal>
      <Reveal><ProdukPreview /></Reveal>
      <Reveal id="testimoni" className="scroll-mt-24"><TestimonialSection items={testimoni} /></Reveal>
      <Reveal id="paket" className="scroll-mt-24"><PricingSection plans={plans} /></Reveal>
      <Reveal id="faq" className="scroll-mt-24"><FaqSection /></Reveal>
      <Reveal><FinalCTA /></Reveal>
    </div>
  );
}

/* ============================== HERO ============================== */
function Hero() {
  return (
    <section className="grain relative flex flex-1 items-center overflow-hidden">
      {/* backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-grid mask-fade-b opacity-60" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-brand-200/40 blur-[120px] animate-glow-center" />
      <div className="pointer-events-none absolute right-1/4 top-52 h-80 w-80 rounded-full bg-gold-100/50 blur-[110px] animate-glow-float" />

      <Container wide className="relative z-[2] py-8 lg:py-11">
        <div className="mx-auto max-w-3xl text-center">
          <span className="animate-rise mb-5 inline-flex items-center gap-2 rounded-full border border-gold-100 bg-gold-50 px-4 py-1.5 text-xs font-bold text-gold-700 shadow-sm">
            <IconSparkle width={13} height={13} />
            Persiapan CPNS · PPPK · SEKDIN
          </span>
          <h1 className="animate-rise stagger-1 font-poppins text-4xl font-extrabold leading-[1.05] tracking-tight text-heading sm:text-5xl lg:text-[3.6rem] text-balance">
            Siap lulus seleksi{" "}
            <RotatingWord words={["CPNS", "PPPK", "SEKDIN"]} />
            <br className="hidden sm:block" /> tanpa kejutan di hari-H.
          </h1>
          <p className="animate-rise stagger-2 font-poppins mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate">
            Materi terstruktur TWK · TIU · TKP, lalu uji di simulasi CAT sepresisi
            BKN — timer, penilaian <strong className="text-heading">passing grade</strong> resmi,
            dan analitik yang menunjukkan persis apa yang harus kamu naikkan.
          </p>

          <div className="animate-rise stagger-3 mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ButtonLink href="/tryout" size="lg" className="btn-sheen">
              <IconPlay width={18} height={18} />
              Mulai Simulasi Gratis
            </ButtonLink>
            <ButtonLink href="/login" size="lg" variant="outline">
              Masuk / Daftar
              <IconArrowRight width={18} height={18} />
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ============================== HERO (FOTO) ============================== */
function HeroFoto() {
  return (
    <section className="relative flex flex-1 items-center overflow-hidden">
      {/* Foto latar penuh — nyatu ke seluruh hero */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/hero-belajar.jpg"
        alt="Belajar untuk persiapan CAT CPNS"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      {/* Veil putih tipis: foto tetap terlihat di seluruh hero, tapi terang (bukan gelap) */}
      <div className="pointer-events-none absolute inset-0 bg-white/35" />
      {/* Sisi teks (kiri) lebih terang agar terbaca; kanan foto lebih jelas */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/85 via-white/45 to-white/5" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white/55 via-transparent to-white/25" />
      {/* aksen emas lembut */}
      <div className="pointer-events-none absolute -bottom-20 left-0 h-72 w-72 rounded-full bg-gold-100/40 blur-[110px]" />

      <Container wide className="relative z-[2] py-8 lg:py-11">
        <div className="max-w-3xl">
          <span className="animate-rise mb-5 inline-flex items-center gap-2 rounded-full border border-gold-100 bg-gold-50 px-4 py-1.5 text-xs font-bold text-gold-700 shadow-sm">
            <IconSparkle width={13} height={13} />
            Persiapan CPNS · PPPK · SEKDIN
          </span>
          <h1 className="animate-rise stagger-1 font-poppins text-4xl font-extrabold leading-[1.08] tracking-tight text-heading sm:text-5xl lg:text-[3.35rem] [text-shadow:0_1px_16px_rgb(255_255_255/0.7)]">
            <span className="sm:whitespace-nowrap">
              Siap lulus seleksi{" "}
              <RotatingWord words={["CPNS", "PPPK", "SEKDIN"]} />
            </span>
            <br className="hidden sm:block" /> tanpa kejutan di hari-H.
          </h1>
          <p className="animate-rise stagger-2 font-poppins mt-6 max-w-xl text-lg leading-relaxed text-slate">
            Materi terstruktur TWK · TIU · TKP, lalu uji di simulasi CAT sepresisi
            BKN — timer, penilaian <strong className="text-heading">passing grade</strong> resmi,
            dan analitik yang menunjukkan persis apa yang harus kamu naikkan.
          </p>
          <div className="animate-rise stagger-3 mt-7 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/tryout" size="lg" className="btn-sheen">
              <IconPlay width={18} height={18} />
              Mulai Simulasi Gratis
            </ButtonLink>
            <ButtonLink href="/login" size="lg" variant="outline">
              Masuk / Daftar
              <IconArrowRight width={18} height={18} />
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ============================== TRUST STRIP ============================== */
function TrustStrip() {
  const items = [
    { icon: IconShield, t: "Sesuai kisi-kisi", d: "Struktur SKD terbaru" },
    { icon: IconTarget, t: "Penilaian passing grade", d: "Per subtes, otomatis" },
    { icon: IconChart, t: "Analitik nilai", d: "Kelemahan per materi" },
    { icon: IconBrain, t: "Soal tipe HOTS", d: "Analisis, bukan hafalan" },
  ];
  return (
    <section className="border-t-2 border-t-gold-400">
      <Container wide className="grid gap-4 py-6 sm:grid-cols-2 lg:grid-cols-4 lg:py-7">
        {items.map((it) => (
          <div
            key={it.t}
            className="edge-light card-premium flex items-center gap-3.5 rounded-2xl border border-line bg-surface p-4"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-50 to-brand-100 text-brand-600 ring-1 ring-inset ring-brand-100">
              <it.icon width={20} height={20} />
            </span>
            <div>
              <p className="text-sm font-semibold text-heading">{it.t}</p>
              <p className="text-xs text-slate">{it.d}</p>
            </div>
          </div>
        ))}
      </Container>
    </section>
  );
}

/* ============================== SUBTES ============================== */
function SubtesSection() {
  return (
    <section className="py-8 lg:py-11">
      <Container wide>
        <SectionHeading
          eyebrow="Tiga Subtes SKD"
          title="Kuasai setiap subtes dengan target yang jelas"
          desc="Setiap subtes punya passing grade sendiri. Kamu harus lolos ketiganya — kami bantu petakan dari materi sampai simulasi."
        />
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {SUBTES_ORDER.map((key, i) => {
            const s = SUBTES[key];
            const jumlahBankSoal = BANK_SOAL.filter((q) => q.subtes === key).length;
            const accentText =
              s.accent === "gold"
                ? "text-gold-600"
                : s.accent === "success"
                  ? "text-success"
                  : "text-brand-600";
            const accentBg =
              s.accent === "gold"
                ? "bg-gold-50"
                : s.accent === "success"
                  ? "bg-success-50"
                  : "bg-brand-50";
            const Icon = [IconShield, IconBrain, IconUsers][i];
            return (
              <Card
                key={key}
                className="group edge-light card-premium relative flex flex-col overflow-hidden p-7"
              >
                <div className="flex items-center justify-between">
                  <span className={`grid h-12 w-12 place-items-center rounded-2xl ${accentBg} ${accentText}`}>
                    <Icon width={24} height={24} />
                  </span>
                  <span className="tnum text-5xl font-extrabold text-muted transition-colors group-hover:text-line-strong">
                    {key === "TWK" ? "01" : key === "TIU" ? "02" : "03"}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-bold text-heading">
                  {key} · {s.nama}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate">
                  {s.deskripsi}
                </p>
                <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-line pt-5 text-center">
                  <div>
                    <dt className="tnum text-lg font-bold text-heading">{s.jumlahSoal}</dt>
                    <dd className="text-xs text-slate-400">soal</dd>
                  </div>
                  <div>
                    <dt className={`tnum text-lg font-bold ${accentText}`}>{s.passingGrade}</dt>
                    <dd className="text-xs text-slate-400">passing grade</dd>
                  </div>
                  <div>
                    <dt className="tnum text-lg font-bold text-heading">{s.nilaiMaks}</dt>
                    <dd className="text-xs text-slate-400">nilai maks</dd>
                  </div>
                </dl>
                <Link
                  href="/belajar"
                  className={`mt-6 inline-flex items-center gap-1.5 text-sm font-semibold ${accentText}`}
                >
                  Pelajari {key}
                  <IconArrowRight width={16} height={16} className="transition-transform group-hover:translate-x-0.5" />
                </Link>
                <span className="text-[11px] text-slate-400">
                  {jumlahBankSoal} contoh soal tersedia
                </span>
              </Card>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

/* ============================== FAQ ============================== */
function FaqSection() {
  return (
    <section className="py-8 lg:py-11">
      <Container wide>
        <SectionHeading
          align="center"
          eyebrow="FAQ"
          title="Pertanyaan yang sering muncul"
          desc="Hal-hal yang biasa ditanyakan sebelum mulai berlatih."
          className="mx-auto"
        />
        <Faq />
      </Container>
    </section>
  );
}

/* ============================== EXPERIENCE / HOW ============================== */
/* ============================== PRODUK PREVIEW ============================== */
function BrowserFrame({
  addr,
  title,
  desc,
  children,
  className = "",
}: {
  addr: string;
  title: string;
  desc: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`edge-light tilt3d overflow-hidden rounded-2xl border border-line bg-surface shadow-float ${className}`}>
      <div className="flex items-center gap-2 border-b border-line bg-muted/50 px-3.5 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-gold-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-success/70" />
        <span className="ml-2 flex-1 truncate rounded-md border border-line bg-surface px-2.5 py-1 text-[0.7rem] text-slate-400">
          {addr}
        </span>
      </div>
      <div className="bg-bg">{children}</div>
      <div className="border-t border-line px-4 py-3.5">
        <p className="font-semibold text-heading">{title}</p>
        <p className="mt-0.5 text-sm leading-relaxed text-slate">{desc}</p>
      </div>
    </div>
  );
}

const PREVIEW_OPSI = [
  { k: "A", t: "Menetapkan lokasi sendiri agar cepat selesai." },
  { k: "B", t: "Mengikuti suara terbanyak tanpa musyawarah." },
  { k: "C", t: "Memfasilitasi musyawarah hingga tercapai mufakat.", sel: true },
  { k: "D", t: "Menunda sampai ada perintah dari kecamatan." },
  { k: "E", t: "Menyerahkan sepenuhnya kepada panitia." },
];

function SimulasiPreview() {
  return (
    <div className="p-3">
      {/* bilah atas: nomor soal + timer */}
      <div className="mb-3 flex items-center justify-between rounded-xl border border-line bg-surface px-3 py-2">
        <span className="tnum text-xs font-semibold text-heading">Soal 12 dari 110</span>
        <span className="tnum inline-flex items-center gap-1.5 rounded-lg border border-gold-100 bg-gold-50 px-2.5 py-1 text-xs font-bold text-navy">
          <IconClock width={13} height={13} />
          01:39:57
        </span>
      </div>

      <div className="grid grid-cols-[auto_1fr] gap-3">
        {/* navigator soal — kelas sama seperti aplikasi */}
        <div className="w-[96px] shrink-0 self-start rounded-xl border border-line bg-surface p-2">
          <div className="grid grid-cols-5 gap-1">
            {Array.from({ length: 20 }, (_, i) => {
              const n = i + 1;
              const state = n === 12 ? "cur" : n < 12 ? "done" : "todo";
              return (
                <span
                  key={n}
                  className={`tnum grid aspect-square place-items-center rounded-md text-[0.6rem] font-bold ${
                    state === "cur"
                      ? "bg-navy text-white ring-2 ring-gold-400 ring-offset-1"
                      : state === "done"
                        ? "bg-success text-white"
                        : "bg-danger text-white"
                  }`}
                >
                  {n}
                </span>
              );
            })}
          </div>
        </div>

        {/* kartu soal */}
        <div className="rounded-2xl border border-line bg-surface p-3.5">
          <div className="flex gap-2.5">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-success text-xs font-bold text-white">
              12
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap gap-1.5">
                <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[0.68rem] font-semibold text-brand-700 ring-1 ring-inset ring-brand-100">
                  TWK · Wawasan Kebangsaan
                </span>
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-[0.68rem] font-medium text-slate">
                  Pancasila
                </span>
              </div>
              <p className="mt-2.5 text-sm font-medium leading-relaxed text-heading">
                Sebuah desa mengadakan rapat menentukan lokasi posyandu. Sikap kepala
                desa yang paling mencerminkan pengamalan sila ke-4 adalah…
              </p>
              <div className="mt-3 space-y-1.5">
                {PREVIEW_OPSI.map((o) => (
                  <div
                    key={o.k}
                    className={`flex items-center gap-2.5 rounded-lg border px-2.5 py-1.5 text-xs leading-snug ${
                      o.sel
                        ? "border-brand-600 bg-brand-50 font-semibold text-brand-700"
                        : "border-line text-slate"
                    }`}
                  >
                    <span
                      className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[0.65rem] font-bold ${
                        o.sel
                          ? "border-brand-600 bg-brand-600 text-white"
                          : "border-line-strong text-slate-400"
                      }`}
                    >
                      {o.k}
                    </span>
                    <span className="flex-1">{o.t}</span>
                    {o.sel && <IconCheck width={13} height={13} className="shrink-0 text-brand-600" />}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* aksi — lurus dengan opsi, seperti di aplikasi */}
          <div className="mt-3.5 flex flex-wrap gap-2 pl-[2.375rem]">
            <span className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#eab308] px-3 text-xs font-semibold text-[#3a2c05]">
              Lewatkan <IconArrowRight width={13} height={13} />
            </span>
            <span className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-success px-3 text-xs font-semibold text-white">
              Simpan &amp; lanjutkan <IconCheck width={13} height={13} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

const PREVIEW_TREN = [58, 66, 61, 78, 84, 92];
const PREVIEW_SUBTES = [
  { k: "TWK · Wawasan Kebangsaan", nilai: "78", pg: "65", pct: 78, pgPct: 65, lulus: true },
  { k: "TIU · Intelegensia Umum", nilai: "71", pg: "80", pct: 71, pgPct: 80, lulus: false },
  { k: "TKP · Karakteristik Pribadi", nilai: "182", pg: "166", pct: 88, pgPct: 75, lulus: true },
];

function DashboardPreview() {
  return (
    <div className="space-y-3 p-3">
      {/* kartu statistik */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { l: "Tertinggi", v: "383", up: false },
          { l: "Rata-rata", v: "351", up: false },
          { l: "Lulus", v: "4/6", up: true },
        ].map((s) => (
          <div key={s.l} className="rounded-xl border border-line bg-surface px-3 py-2.5">
            <p className="text-[0.62rem] font-semibold uppercase tracking-wide text-slate-400">{s.l}</p>
            <p className={`tnum mt-1 text-xl font-extrabold leading-none ${s.up ? "text-success" : "text-heading"}`}>
              {s.v}
            </p>
          </div>
        ))}
      </div>

      {/* tren nilai */}
      <div className="rounded-2xl border border-line bg-surface p-3.5">
        <p className="text-xs font-bold text-heading">Tren nilai</p>
        <div className="mt-3 flex h-20 items-end gap-2">
          {PREVIEW_TREN.map((h, i) => (
            <div
              key={i}
              className={`flex-1 rounded-t-md ${i >= 4 ? "bg-success" : "bg-brand-500"}`}
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </div>

      {/* penguasaan per subtes */}
      <div className="rounded-2xl border border-line bg-surface p-3.5">
        <p className="text-xs font-bold text-heading">Penguasaan per subtes</p>
        <div className="mt-3 space-y-3">
          {PREVIEW_SUBTES.map((s) => (
            <div key={s.k}>
              <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
                <span className="truncate font-semibold text-heading">{s.k}</span>
                <span className="tnum shrink-0 text-[0.68rem] text-slate-400">
                  {s.nilai} / PG {s.pg}
                </span>
              </div>
              <div className="relative h-2 overflow-hidden rounded-full border border-line bg-muted">
                <div
                  className={`h-full rounded-full ${s.lulus ? "bg-brand-600" : "bg-gold-500"}`}
                  style={{ width: `${s.pct}%` }}
                />
                <span
                  className="absolute -top-0.5 bottom-[-2px] w-px bg-navy/60"
                  style={{ left: `${s.pgPct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProdukPreview() {
  return (
    <section className="py-8 lg:py-11">
      <Container wide>
        <SectionHeading
          align="center"
          eyebrow="Di dalam produk"
          title="Bukan janji — lihat sendiri ruang latihannya"
          desc="Ruang simulasi CAT yang meniru sistem BKN, plus analitik yang menunjukkan persis di mana kamu harus menaikkan nilai."
        />
        <div className="relative mt-10">
          {/* cahaya panggung di belakang bingkai (kesan showcase) */}
          <div className="pointer-events-none absolute inset-x-0 -top-8 bottom-2 mx-auto max-w-4xl rounded-[3rem] bg-gradient-to-tr from-brand-200/25 via-transparent to-gold-100/40 blur-3xl" />
          <div className="stage-3d relative grid items-start gap-6 lg:grid-cols-[1.35fr_1fr]">
            <BrowserFrame
              className="tilt3d-l"
              addr="masterasn.com/simulasi"
              title="Ruang Simulasi CAT"
              desc="Timer mundur, navigasi bebas antar soal (hijau = terjawab), dan auto-submit saat waktu habis — persis suasana ujian BKN."
            >
              <SimulasiPreview />
            </BrowserFrame>
            <BrowserFrame
              className="tilt3d-r"
              addr="masterasn.com/dashboard"
              title="Dashboard Analitik"
              desc="Nilai per subtes vs passing grade, tren dari waktu ke waktu, dan rekomendasi fokus belajar — tahu persis apa yang harus dinaikkan."
            >
              <DashboardPreview />
            </BrowserFrame>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ============================== TESTIMONIALS ============================== */
const TESTIMONI_CONTOH: TestimoniRingkas[] = [
  { id: "c1", nama: "Rani Puspitasari", peran: "Peserta SKD · ilustrasi", pesan: "Simulasinya benar-benar seperti CAT asli. Pas hari-H saya tidak kaget dengan timer dan navigasi soalnya.", rating: 5, aktif: true, urutan: 0 },
  { id: "c2", nama: "Bagas Hartono", peran: "Peserta SKD · ilustrasi", pesan: "Pembahasan per materi bikin saya sadar TIU deret angka saya lemah. Setelah fokus latihan, terasa jauh lebih siap.", rating: 5, aktif: true, urutan: 0 },
  { id: "c3", nama: "Siti Maulida", peran: "Peserta SKD · ilustrasi", pesan: "Pembahasan TKP-nya paling membantu. Akhirnya paham pola jawaban poin 5, bukan sekadar menghafal.", rating: 5, aktif: true, urutan: 0 },
];

function TestimonialSection({ items }: { items: TestimoniRingkas[] }) {
  const pakaiContoh = items.length === 0;
  const data = pakaiContoh ? TESTIMONI_CONTOH : items;
  // Bagi jadi 2 baris berselang-seling bila cukup banyak, agar dinding terasa penuh.
  const rows =
    data.length >= 6
      ? [data.filter((_, i) => i % 2 === 0), data.filter((_, i) => i % 2 === 1)]
      : [data];

  return (
    <section className="overflow-hidden py-8 lg:py-11">
      <Container wide>
        <SectionHeading
          align="center"
          eyebrow="Kata Mereka"
          title="Dipercaya para pejuang SKD"
          desc={
            pakaiContoh
              ? "Cuplikan di bawah hanya contoh ilustrasi — akan otomatis berganti begitu kamu menambah testimoni di panel admin."
              : "Cerita nyata dari peserta yang telah berlatih bersama kami."
          }
        />
        {pakaiContoh && (
          <div className="mt-5 flex justify-center">
            <Badge tone="neutral">Contoh ilustrasi</Badge>
          </div>
        )}
      </Container>

      <div className="mt-12 flex flex-col gap-6">
        {rows.map((row, i) => (
          <MarqueeRow key={i} items={row} reverse={i % 2 === 1} />
        ))}
      </div>
    </section>
  );
}

function MarqueeRow({ items, reverse }: { items: TestimoniRingkas[]; reverse?: boolean }) {
  if (items.length === 0) return null;
  // Penuhi lebar minimal agar loop mulus, lalu gandakan (dua paruh identik).
  let base = items;
  while (base.length < 6) base = [...base, ...items];
  const seq = [...base, ...base];
  const durasi = Math.max(24, base.length * 5); // detik; makin banyak kartu makin lama (kecepatan tetap)

  return (
    <div className="marquee">
      <div
        className={`marquee-track${reverse ? " reverse" : ""}`}
        style={{ "--marquee-duration": `${durasi}s` } as CSSProperties}
      >
        {seq.map((t, i) => (
          <TestiCard key={i} t={t} aria-hidden={i >= base.length} />
        ))}
      </div>
    </div>
  );
}

function TestiCard({
  t,
  ...rest
}: { t: TestimoniRingkas } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...rest}
      className="edge-light mr-6 flex h-52 w-[19rem] shrink-0 flex-col rounded-2xl border border-line bg-surface p-6 shadow-float sm:w-[22rem]"
    >
      <div className="flex items-center justify-between">
        <IconQuote width={26} height={26} className="text-brand-200" />
        <span className="flex items-center gap-0.5 text-gold-500">
          {Array.from({ length: t.rating }).map((_, i) => (
            <IconStar key={i} width={13} height={13} />
          ))}
        </span>
      </div>
      <p className="mt-3 line-clamp-3 text-[0.9rem] leading-relaxed text-heading">
        “{t.pesan}”
      </p>
      <div className="mt-auto flex items-center gap-3 border-t border-line pt-4">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy text-sm font-bold text-white">
          {t.nama.charAt(0)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-heading">{t.nama}</p>
          {t.peran && <p className="truncate text-xs text-slate-400">{t.peran}</p>}
        </div>
      </div>
    </div>
  );
}

/* ============================== PRICING ============================== */
function PricingSection({ plans }: { plans: PaketHargaRingkas[] }) {
  const plansToShow = plans;
  const kosong = plansToShow.length === 0;
  return (
    <section className="border-t border-line bg-surface py-8 lg:py-11">
      <Container wide>
        <SectionHeading
          align="center"
          eyebrow="Harga"
          title={kosong ? "Paket belajar segera hadir" : "Pilih paket, mulai berlatih"}
          desc={
            kosong
              ? "Kami sedang menyiapkan paket & soal terbaik untukmu. Sementara itu, kamu sudah bisa mencoba simulasi gratisnya."
              : "Pilih paket sesuai kebutuhanmu — makin lengkap, makin siap menghadapi hari-H."
          }
        />

        {kosong ? (
          <div className="mt-8 flex justify-center">
            <ButtonLink href="/tryout" size="lg">
              <IconPlay width={18} height={18} />
              Coba Simulasi Gratis
            </ButtonLink>
          </div>
        ) : (
          <div className="mx-auto mt-8 grid max-w-5xl items-start gap-6 lg:grid-cols-3">
          {plansToShow.map((p) => {
            const gratis = p.harga <= 0;
            const pop = p.populer;
            return (
              <div
                key={p.id}
                className={`edge-light relative flex flex-col rounded-3xl border p-7 ${
                  pop
                    ? "border-brand-600 bg-brand-600 text-white shadow-float lg:-mt-4 lg:mb-4"
                    : "card-premium border-line bg-surface"
                }`}
              >
                {pop && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge tone="gold">
                      <IconStar width={12} height={12} />
                      Paling populer
                    </Badge>
                  </span>
                )}
                <h3 className={`text-lg font-bold ${pop ? "text-white" : "text-heading"}`}>
                  {p.nama}
                </h3>
                {p.deskripsi && (
                  <p className={`mt-1 text-sm ${pop ? "text-white/80" : "text-slate"}`}>
                    {p.deskripsi}
                  </p>
                )}
                <div className="mt-5 flex items-end gap-1.5">
                  <span
                    className={`text-4xl font-extrabold tracking-tight ${
                      pop ? "text-white" : "text-heading"
                    }`}
                  >
                    {formatRupiah(p.harga)}
                  </span>
                  {!gratis && (
                    <span className={`mb-1 text-sm ${pop ? "text-white/70" : "text-slate-400"}`}>
                      / paket
                    </span>
                  )}
                </div>
                {p.jumlahPaketSoal > 0 && (
                  <p
                    className={`tnum mt-2 text-sm font-semibold ${
                      pop ? "text-gold-400" : "text-brand-700"
                    }`}
                  >
                    Berisi {p.jumlahPaketSoal} paket soal
                  </p>
                )}
                <ButtonLink
                  href="/login?daftar=1"
                  variant={pop ? "primary" : "outline"}
                  size="md"
                  className={`mt-5 w-full ${
                    pop ? "!bg-white !text-brand-700 hover:!bg-white/90" : ""
                  }`}
                >
                  {gratis ? "Mulai Gratis" : "Pilih Paket"}
                </ButtonLink>
                {p.fasilitas.length > 0 && (
                  <ul
                    className={`mt-7 space-y-3 border-t pt-6 ${
                      pop ? "border-white/20" : "border-line"
                    }`}
                  >
                    {p.fasilitas.map((f, i) => (
                      <li
                        key={i}
                        className={`flex items-start gap-2.5 text-sm ${
                          pop ? "text-white/90" : "text-slate"
                        }`}
                      >
                        <span
                          className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                            pop ? "bg-white/15 text-white" : "bg-brand-50 text-brand-600"
                          }`}
                        >
                          <IconCheck width={12} height={12} />
                        </span>
                        {f}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
          </div>
        )}
      </Container>
    </section>
  );
}

/* ============================== FINAL CTA ============================== */
function FinalCTA() {
  return (
    <section className="py-8 lg:py-11">
      <Container wide>
        <div className="relative overflow-hidden rounded-3xl bg-navy px-8 py-12 text-center shadow-[0_30px_70px_-28px_rgba(10,20,45,0.7)] ring-1 ring-inset ring-white/10 sm:px-16 lg:py-16">
          <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-gold-400/70 to-transparent" />
          <div className="pointer-events-none absolute inset-0 bg-dots opacity-[0.15]" />
          <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-brand-600/30 blur-[90px]" />
          <div className="pointer-events-none absolute -bottom-24 -right-10 h-72 w-72 rounded-full bg-gold-500/20 blur-[90px]" />
          <div className="relative mx-auto max-w-2xl">
            <Badge tone="gold" className="mb-6">
              <IconSparkle width={14} height={14} />
              Gratis untuk paket pertama
            </Badge>
            <h2 className="text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl text-balance">
              Hari-H hanya sekali. Bersiaplah seolah kamu sudah pernah menjalaninya.
            </h2>
            <p className="mt-5 text-lg text-slate-400">
              Masuk ruang simulasi CAT sekarang dan lihat di mana posisimu terhadap
              passing grade.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink href="/tryout" size="lg" variant="gold">
                <IconPlay width={18} height={18} />
                Mulai Simulasi Sekarang
              </ButtonLink>
              <ButtonLink
                href="/belajar"
                size="lg"
                variant="outline"
                className="border-white/20 bg-white/5 text-white hover:border-white/40 hover:bg-white/10"
              >
                Lihat Materi Dulu
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
