"use client";

import { Container, Badge, Button, ButtonLink } from "@/components/ui";
import {
  IconClock,
  IconArrowRight,
  IconArrowLeft,
  IconRefresh,
  IconWarning,
  IconTarget,
  IconCheck,
} from "@/components/icons";
import { TeksSoal, TeksInline } from "@/components/teks-soal";
import { SUBTES, skorSoal, formatWaktu, type Soal } from "@/lib/skd";
import {
  hitungRaporLatihan,
  labelSubtes,
  LATIHAN_CEPAT_DETIK,
  LATIHAN_LAMA_DETIK,
  type HasilLatihanTersimpan,
} from "@/lib/latihan-skd";

function tone(s: string): "brand" | "gold" | "success" {
  return s === "TWK" ? "brand" : s === "TIU" ? "success" : "gold";
}

export function LatihanHasilView({ hasil }: { hasil: HasilLatihanTersimpan }) {
  const { soal, jawaban, waktuPerSoal, durasiDetik, waktuTerpakaiDetik, subtes, paketNama } = hasil;
  const isTKP = subtes === "TKP";
  const rapor = hitungRaporLatihan({ soal, jawaban, waktuPerSoal, durasiDetik, waktuTerpakaiDetik });

  const pctWaktu = Math.min(100, Math.round((waktuTerpakaiDetik / durasiDetik) * 100));
  const perSoalDetik = soal.map((s) => Math.max(0, Math.round(waktuPerSoal[s.id] ?? 0)));
  const maxDetik = Math.max(1, ...perSoalDetik);

  // Catatan ritme dinamis
  const catatan: string[] = [];
  if (rapor.kehabisanWaktu)
    catatan.push(
      `Waktu nyaris habis dan masih ada ${rapor.kosong} soal kosong — latih kecepatan, jangan terpaku pada satu soal.`,
    );
  if (rapor.soalTerlama && rapor.soalTerlama.detik > LATIHAN_LAMA_DETIK)
    catatan.push(
      `Soal no. ${rapor.soalTerlama.nomor} menyita ${formatWaktu(rapor.soalTerlama.detik)}. Jika stuck, lewati dulu lalu kembali di akhir.`,
    );
  if (rapor.jumlahCepat > 0)
    catatan.push(
      `${rapor.jumlahCepat} soal dijawab <${LATIHAN_CEPAT_DETIK} dtk — pastikan bukan karena terburu/menebak.`,
    );
  if (catatan.length === 0)
    catatan.push(`Ritme waktumu stabil (±${rapor.rataRataDetik} dtk/soal). Pertahankan dan tingkatkan akurasi.`);

  return (
    <Container wide className="py-10 sm:py-12">
      {/* Judul */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-heading sm:text-3xl">Hasil Latihan</h1>
          <p className="mt-1 text-sm text-slate">{paketNama} · {soal.length} soal</p>
        </div>
        <Badge tone={tone(subtes)}>
          <IconTarget width={13} height={13} /> {labelSubtes(subtes)}
        </Badge>
      </div>

      {/* HERO skor */}
      <div className="mt-6 overflow-hidden rounded-3xl bg-gradient-to-br from-navy via-brand-700 to-brand-600 p-6 text-white sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-100">Nilai kamu</p>
            <p className="mt-2 font-display text-5xl font-extrabold leading-none">
              {rapor.nilai}
              <span className="text-xl font-semibold text-brand-100"> / {rapor.nilaiMaks}</span>
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-inset ring-white/20">
            Rata-rata {rapor.rataRataPoin} / 5 poin
          </span>
        </div>
        <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
          <div>
            <p className="text-xs font-semibold text-brand-100">Soal dijawab</p>
            <p className="mt-0.5 font-display text-lg font-bold">{rapor.dijawab} / {rapor.total}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-brand-100">{isTKP ? "Poin tinggi (≥4)" : "Jawaban benar"}</p>
            <p className="mt-0.5 font-display text-lg font-bold">{rapor.benar} soal</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-brand-100">Belum terjawab</p>
            <p className="mt-0.5 font-display text-lg font-bold">{rapor.kosong}</p>
          </div>
        </div>
      </div>

      {/* RAPOR WAKTU */}
      <div className="mt-5 rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-heading">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-50 text-brand-600">
              <IconClock width={16} height={16} />
            </span>
            Rapor Waktu
          </h2>
          {rapor.kehabisanWaktu ? (
            <Badge tone="danger">Nyaris kehabisan waktu</Badge>
          ) : (
            <Badge tone="success">Waktu terkendali</Badge>
          )}
        </div>

        <div className="mt-5 flex items-baseline gap-2">
          <span className="font-display text-3xl font-extrabold text-heading">{formatWaktu(waktuTerpakaiDetik)}</span>
          <span className="text-sm font-medium text-slate">dari {formatWaktu(durasiDetik)}</span>
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-muted">
          <div
            className={`h-full rounded-full ${pctWaktu >= 99 ? "bg-danger" : "bg-gradient-to-r from-brand-500 to-brand-700"}`}
            style={{ width: `${pctWaktu}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-xs text-slate">
          <span>Terpakai {pctWaktu}%</span>
          <span>Sisa {formatWaktu(Math.max(0, durasiDetik - waktuTerpakaiDetik))}</span>
        </div>

        {/* 3 stat */}
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-line bg-muted/50 p-4">
            <p className="text-xs font-semibold text-slate">Rata-rata / soal</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-heading">
              {rapor.rataRataDetik}<span className="text-sm font-semibold text-slate"> dtk</span>
            </p>
            <p className={`mt-1 text-xs font-semibold ${rapor.rataRataDetik <= rapor.idealDetik ? "text-success" : "text-warning"}`}>
              Ideal ±{rapor.idealDetik} dtk {rapor.rataRataDetik <= rapor.idealDetik ? "✓" : "— agak lambat"}
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-muted/50 p-4">
            <p className="text-xs font-semibold text-slate">Soal terlama</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-heading">
              {rapor.soalTerlama ? `No. ${rapor.soalTerlama.nomor}` : "—"}
            </p>
            <p className="mt-1 text-xs font-semibold text-slate">
              {rapor.soalTerlama ? formatWaktu(rapor.soalTerlama.detik) : "tidak ada data"}
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-muted/50 p-4">
            <p className="text-xs font-semibold text-slate">Dijawab &lt; {LATIHAN_CEPAT_DETIK} dtk</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-heading">{rapor.jumlahCepat} soal</p>
            <p className={`mt-1 text-xs font-semibold ${rapor.jumlahCepat > 0 ? "text-danger" : "text-success"}`}>
              {rapor.jumlahCepat > 0 ? "Cek: terburu / menebak?" : "Tidak ada yang terburu"}
            </p>
          </div>
        </div>

        {/* Timeline per soal */}
        <div className="mt-6">
          <p className="mb-2 text-xs font-semibold text-slate">Waktu per soal (1 → {soal.length})</p>
          <div className="flex items-end gap-[3px]" style={{ height: 76 }}>
            {perSoalDetik.map((d, i) => {
              const h = Math.max(4, Math.round((d / maxDetik) * 72));
              const warna =
                d > LATIHAN_LAMA_DETIK
                  ? "bg-warning"
                  : d > 0 && d < LATIHAN_CEPAT_DETIK
                    ? "bg-brand-500/45"
                    : "bg-brand-200";
              return (
                <div
                  key={i}
                  className={`flex-1 rounded-t ${warna}`}
                  style={{ height: h }}
                  title={`Soal ${i + 1}: ${formatWaktu(d)}`}
                />
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate">
            <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-brand-200" /> Normal</span>
            <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-warning" /> Kelamaan (&gt;{LATIHAN_LAMA_DETIK} dtk)</span>
            <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-brand-500/45" /> Terlalu cepat (&lt;{LATIHAN_CEPAT_DETIK} dtk)</span>
          </div>
        </div>

        {/* Catatan ritme */}
        <div className="mt-5 flex gap-3 rounded-2xl border border-warning-100 bg-warning-50 p-4">
          <span className="mt-0.5 text-warning"><IconWarning width={20} height={20} /></span>
          <div className="text-sm text-[#8a5a12]">
            <p className="font-semibold text-warning">Catatan ritme</p>
            <ul className="mt-1 space-y-1">
              {catatan.map((c, i) => <li key={i}>• {c}</li>)}
            </ul>
          </div>
        </div>
      </div>

      {/* Rincian per sub-materi */}
      {rapor.perMateri.length > 0 && (
        <div className="mt-5 rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow-card)]">
          <h2 className="font-display text-lg font-bold text-heading">Rincian per sub-materi</h2>
          <div className="mt-4 space-y-3">
            {rapor.perMateri.map((m) => (
              <div key={m.materi} className="flex items-center gap-3">
                <span className="w-40 flex-none truncate text-sm font-semibold text-heading">{m.materi}</span>
                <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <span
                    className={`block h-full rounded-full ${m.persen >= 70 ? "bg-success" : "bg-warning"}`}
                    style={{ width: `${m.persen}%` }}
                  />
                </span>
                <span className="w-24 flex-none text-right text-xs font-semibold text-slate">
                  {m.benar}/{m.total} · {m.persen}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Aksi */}
      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink href={`/latihan-ujian?paket=${hasil.paketLatihanId}`} size="lg">
          <IconRefresh width={18} height={18} /> Ulangi Latihan
        </ButtonLink>
        <ButtonLink href="/latihan" size="lg" variant="outline">
          <IconArrowLeft width={18} height={18} /> Daftar Latihan
        </ButtonLink>
      </div>

      {/* Pembahasan */}
      <div className="mt-8">
        <h2 className="font-display text-xl font-bold text-heading">Pembahasan</h2>
        <div className="mt-4 space-y-4">
          {soal.map((s, i) => (
            <PembahasanItem key={s.id} soal={s} nomor={i + 1} jawab={jawaban[s.id] ?? null} detik={perSoalDetik[i]} />
          ))}
        </div>
      </div>
    </Container>
  );
}

function PembahasanItem({
  soal,
  nomor,
  jawab,
  detik,
}: {
  soal: Soal;
  nomor: number;
  jawab: string | null;
  detik: number;
}) {
  const isTKP = soal.subtes === "TKP";
  const skor = skorSoal(soal, jawab);
  const benar = isTKP ? skor >= 4 : skor === 5;
  const poinMaks = isTKP ? Math.max(...soal.opsi.map((o) => o.poin ?? 0)) : 5;

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`grid h-7 w-7 place-items-center rounded-lg text-xs font-bold text-white ${benar ? "bg-success" : jawab ? "bg-danger" : "bg-slate-400"}`}>
          {nomor}
        </span>
        <Badge tone="neutral">{soal.materi}</Badge>
        <span className="text-xs text-slate-400">{soal.tingkat}</span>
        <span className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-slate">
          <IconClock width={12} height={12} /> {formatWaktu(detik)}
          {isTKP ? ` · ${skor}/${poinMaks} poin` : benar ? " · benar" : jawab ? " · salah" : " · kosong"}
        </span>
      </div>

      <TeksSoal text={soal.pertanyaan} className="mt-3 text-base font-medium leading-relaxed text-heading" />
      {soal.gambar && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/gambar/${soal.gambar}`} alt="Gambar soal" className="mt-3 max-h-60 w-auto max-w-full rounded-xl border border-line bg-white object-contain" />
      )}

      <ul className="mt-3 space-y-1.5">
        {soal.opsi.map((o) => {
          const dipilih = jawab === o.id;
          const kunciBenar = !isTKP && soal.kunci === o.id;
          const warna = kunciBenar
            ? "border-success bg-success-50 text-success"
            : dipilih
              ? isTKP
                ? "border-brand-400 bg-brand-50 text-brand-700"
                : "border-danger bg-danger-50 text-danger"
              : "border-line text-slate";
          return (
            <li key={o.id} className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm ${warna}`}>
              <span className="grid h-5 w-5 flex-none place-items-center rounded-full border border-current text-[11px] font-bold">{o.id}</span>
              <span className="flex-1">
                {o.teks ? <TeksInline text={o.teks} /> : <span className="text-slate-400">(gambar)</span>}
              </span>
              {isTKP && <span className="flex-none text-xs font-bold">{o.poin ?? 0}</span>}
              {kunciBenar && <IconCheck width={15} height={15} className="flex-none" />}
              {dipilih && <span className="flex-none text-[10px] font-bold uppercase">pilihanmu</span>}
            </li>
          );
        })}
      </ul>

      {soal.pembahasan && (
        <div className="mt-3 rounded-xl bg-muted/60 p-3">
          <p className="text-xs font-bold uppercase tracking-wide text-slate">Pembahasan</p>
          <TeksSoal text={soal.pembahasan} className="mt-1 text-sm leading-relaxed text-ink" />
        </div>
      )}
    </div>
  );
}

export function LatihanHasilKosong() {
  return (
    <Container wide className="py-24">
      <div className="mx-auto max-w-md text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-muted text-slate-400">
          <IconTarget width={28} height={28} />
        </span>
        <h1 className="mt-6 text-2xl font-bold text-heading">Belum ada hasil latihan</h1>
        <p className="mt-2 text-slate">Kerjakan satu paket latihan untuk melihat rapor waktu & pembahasannya di sini.</p>
        <ButtonLink href="/latihan" size="lg" className="mt-8">
          Ke Daftar Latihan
          <IconArrowRight width={18} height={18} />
        </ButtonLink>
      </div>
    </Container>
  );
}
