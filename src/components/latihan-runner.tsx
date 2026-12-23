"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { SUBTES, formatWaktu, type Soal, type Subtes } from "@/lib/skd";
import {
  LATIHAN_HASIL_STORAGE_KEY,
  latihanProgresKey,
  labelSubtes,
  type HasilLatihanTersimpan,
} from "@/lib/latihan-skd";
import {
  Logo,
  IconClock,
  IconArrowRight,
  IconGrid,
  IconClose,
  IconCheck,
  IconWarning,
  IconTarget,
} from "@/components/icons";
import { Button, Container, ButtonLink } from "@/components/ui";
import { TeksSoal, TeksInline } from "@/components/teks-soal";

interface ProgresLat {
  deadline: number;
  index: number;
  answers: Record<string, string | null>;
  waktu: Record<string, number>;
}

function bacaProgres(key: string): ProgresLat | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const p = JSON.parse(raw) as ProgresLat;
    return typeof p.deadline === "number" ? p : null;
  } catch {
    return null;
  }
}

export function LatihanRunner({
  soal: soalList,
  paketLatihanId,
  paketNama,
  subtes,
  durasiDetik,
}: {
  soal: Soal[];
  paketLatihanId: string;
  paketNama: string;
  subtes: Subtes;
  durasiDetik: number;
}) {
  const router = useRouter();
  const total = soalList.length;
  const storageKey = latihanProgresKey(paketLatihanId);

  const [deadline, setDeadline] = useState(() => Date.now() + durasiDetik * 1000);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | null>>({});
  const [timeLeft, setTimeLeft] = useState(durasiDetik);
  const [siapSimpan, setSiapSimpan] = useState(false);
  const [mulai, setMulai] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [pending, setPending] = useState<string | null>(null);

  // Akumulasi waktu per soal (detik) — di-ref agar tak memicu render tiap detik.
  const waktuRef = useRef<Record<string, number>>({});
  // Snapshot state terbaru untuk dibaca di dalam tick timer.
  const stateRef = useRef({ deadline, index, answers });
  useEffect(() => {
    stateRef.current = { deadline, index, answers };
  }, [deadline, index, answers]);

  const soal = soalList[index];
  const dijawab = soal ? !!answers[soal.id] : false;

  const terjawab = useMemo(
    () => soalList.filter((s) => answers[s.id]).length,
    [soalList, answers],
  );

  // Pulihkan progres sekali setelah mount (khusus klien).
  useEffect(() => {
    const r = bacaProgres(storageKey);
    if (r && r.deadline > Date.now()) {
      setDeadline(r.deadline);
      if (typeof r.index === "number") setIndex(Math.min(r.index, Math.max(0, total - 1)));
      if (r.answers) setAnswers(r.answers);
      if (r.waktu) waktuRef.current = r.waktu;
      setMulai(true);
    }
    setSiapSimpan(true);
  }, [storageKey, total]);

  const simpanProgres = useCallback(() => {
    try {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify({
          deadline: stateRef.current.deadline,
          index: stateRef.current.index,
          answers: stateRef.current.answers,
          waktu: waktuRef.current,
        } satisfies ProgresLat),
      );
    } catch {
      /* ignore */
    }
  }, [storageKey]);

  const handleSubmit = useCallback(async () => {
    setSubmitting(true);
    const sisa = Math.max(0, Math.round((deadline - Date.now()) / 1000));
    const terpakai = durasiDetik - sisa;
    const tersimpan: HasilLatihanTersimpan = {
      paketLatihanId,
      paketNama,
      subtes,
      durasiDetik,
      soal: soalList,
      jawaban: answers,
      waktuPerSoal: waktuRef.current,
      waktuTerpakaiDetik: terpakai,
      selesaiPada: Date.now(),
    };
    try {
      localStorage.setItem(LATIHAN_HASIL_STORAGE_KEY, JSON.stringify(tersimpan));
      localStorage.removeItem(storageKey);
    } catch {
      /* ignore */
    }
    router.replace("/latihan/hasil");
  }, [answers, deadline, durasiDetik, paketLatihanId, paketNama, router, soalList, storageKey, subtes]);

  // Countdown berbasis jam nyata + akumulasi waktu per soal + simpan progres.
  useEffect(() => {
    if (submitting || !mulai) return;
    const tick = () => {
      const sisa = Math.max(0, Math.round((deadline - Date.now()) / 1000));
      setTimeLeft(sisa);
      const curId = soalList[stateRef.current.index]?.id;
      if (curId) waktuRef.current[curId] = (waktuRef.current[curId] ?? 0) + 1;
      simpanProgres();
      if (sisa <= 0) handleSubmit();
    };
    tick();
    const id = setInterval(tick, 1000);
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [submitting, mulai, deadline, handleSubmit, soalList, simpanProgres]);

  useEffect(() => {
    if (soal) setPending(answers[soal.id] ?? null);
  }, [index, answers, soal]);

  useEffect(() => {
    if (submitting || !mulai || total === 0) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [submitting, mulai, total]);

  if (total === 0 || !soal) {
    return (
      <Container wide className="py-24">
        <div className="mx-auto max-w-md text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-muted text-slate-400">
            <IconWarning width={28} height={28} />
          </span>
          <h1 className="mt-6 text-2xl font-bold text-heading">Latihan ini belum berisi soal</h1>
          <p className="mt-2 text-slate">Minta pengajar mengisi soal latihan ini terlebih dahulu.</p>
          <ButtonLink href="/latihan" size="lg" className="mt-8">
            Kembali ke daftar latihan
            <IconArrowRight width={18} height={18} />
          </ButtonLink>
        </div>
      </Container>
    );
  }

  const menitDurasi = Math.round(durasiDetik / 60);
  const idealDetik = total > 0 ? Math.round(durasiDetik / total) : 0;

  const mulaiUjian = () => {
    const d = Date.now() + durasiDetik * 1000;
    setDeadline(d);
    stateRef.current.deadline = d;
    setTimeLeft(durasiDetik);
    setMulai(true);
  };

  if (!mulai) {
    if (!siapSimpan) {
      return (
        <div className="grid min-h-dvh place-items-center bg-bg">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-line border-t-brand-600" />
        </div>
      );
    }
    return (
      <div className="grid min-h-dvh place-items-center bg-bg px-4 py-10">
        <div className="w-full max-w-lg rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
          <div className="flex justify-center">
            <Logo />
          </div>
          <div className="mt-6 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-inset ring-brand-100">
              <IconTarget width={13} height={13} /> Latihan Terfokus · {labelSubtes(subtes)}
            </span>
            <h1 className="mt-3 text-2xl font-extrabold text-heading">{paketNama}</h1>
            <p className="mt-1.5 text-sm text-slate">
              Latih <b className="text-heading">manajemen waktu</b>. Waktu berjalan setelah kamu
              menekan &quot;Mulai Latihan&quot;.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-muted/50 p-4 text-center">
              <p className="tnum text-2xl font-extrabold text-heading">{total}</p>
              <p className="text-xs text-slate">soal</p>
            </div>
            <div className="rounded-2xl bg-muted/50 p-4 text-center">
              <p className="tnum text-2xl font-extrabold text-heading">{menitDurasi}</p>
              <p className="text-xs text-slate">menit</p>
            </div>
            <div className="rounded-2xl bg-muted/50 p-4 text-center">
              <p className="tnum text-2xl font-extrabold text-heading">±{idealDetik}</p>
              <p className="text-xs text-slate">dtk/soal</p>
            </div>
          </div>

          <ul className="mt-6 space-y-3 text-sm text-slate">
            <li className="flex items-start gap-3">
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
                <IconClock width={14} height={14} />
              </span>
              <span>Kejar target ±{idealDetik} detik/soal. Jangan terlalu lama di satu soal.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
                <IconGrid width={14} height={14} />
              </span>
              <span>Bebas melewati soal sulit dan kembali lagi lewat navigasi nomor.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
                <IconCheck width={14} height={14} />
              </span>
              <span>Setelah selesai, kamu dapat <b className="text-heading">rapor waktu</b> & pembahasan.</span>
            </li>
          </ul>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row-reverse">
            <Button size="lg" variant="primary" className="w-full sm:flex-1" onClick={mulaiUjian}>
              Mulai Latihan
              <IconArrowRight width={18} height={18} />
            </Button>
            <ButtonLink href="/latihan" size="lg" variant="outline" className="w-full sm:flex-1">
              Kembali
            </ButtonLink>
          </div>
        </div>
      </div>
    );
  }

  const cfg = SUBTES[soal.subtes];
  const adaGambarOpsi = soal.opsi.some((o) => o.gambar);
  const pilih = (optId: string) => setPending(optId);
  const goto = (i: number) => {
    setIndex(Math.max(0, Math.min(total - 1, i)));
    setNavOpen(false);
  };
  const lewatkan = () => {
    if (index < total - 1) goto(index + 1);
  };
  const simpanLanjut = () => {
    if (pending) setAnswers((a) => ({ ...a, [soal.id]: pending }));
    if (index < total - 1) goto(index + 1);
  };
  const lowTime = timeLeft <= Math.min(120, Math.round(durasiDetik * 0.15));

  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="hidden sm:block">
            <Logo />
          </div>
          <span className="rounded-lg bg-navy px-3 py-1.5 text-xs font-semibold text-white sm:hidden">
            Latihan {subtes}
          </span>
          <div className="flex items-center gap-2.5 sm:gap-4">
            <div
              className={`flex items-center gap-2 rounded-xl px-3.5 py-2 tabular-nums ${
                lowTime ? "bg-danger-50 text-danger animate-pulse-ring" : "bg-muted text-heading"
              }`}
              role="timer"
              aria-live="off"
            >
              <IconClock width={18} height={18} />
              <span className="tnum text-base font-bold">{formatWaktu(timeLeft)}</span>
            </div>
            <button
              type="button"
              onClick={() => setNavOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface text-heading lg:hidden"
              aria-label="Buka navigasi soal"
            >
              <IconGrid width={18} height={18} />
            </button>
            <Button size="sm" variant="navy" onClick={() => setShowConfirm(true)}>
              Selesai
            </Button>
          </div>
        </div>
        <div className="h-1 w-full bg-muted">
          <div
            className="h-full bg-brand-600 transition-[width] duration-300"
            style={{ width: `${((index + 1) / total) * 100}%` }}
          />
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[200px_1fr] lg:py-8">
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-2xl border border-line bg-surface p-3 shadow-[var(--shadow-card)]">
            <Navigator soalList={soalList} index={index} answers={answers} onGoto={goto} />
          </div>
        </aside>

        <section aria-label="Soal">
          <div className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] sm:p-7">
            <div className="flex gap-3 sm:gap-4">
              <div className="shrink-0 text-center">
                <div
                  className={`grid h-7 w-7 place-items-center rounded-lg text-xs font-bold text-white shadow-sm sm:h-8 sm:w-8 sm:text-sm ${
                    dijawab ? "bg-success" : "bg-danger"
                  }`}
                  aria-label={`Soal nomor ${index + 1}, ${dijawab ? "sudah dijawab" : "belum dijawab"}`}
                >
                  {index + 1}
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-inset ring-brand-100">
                    {soal.subtes} · {cfg.nama}
                  </span>
                  <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-slate">
                    {soal.materi}
                  </span>
                </div>

                <TeksSoal
                  text={soal.pertanyaan}
                  className="mt-4 text-lg font-medium leading-relaxed text-heading"
                />
                {soal.gambar && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`/gambar/${soal.gambar}`}
                    alt="Gambar soal"
                    className="mt-4 max-h-72 w-auto max-w-full rounded-xl border border-line bg-white object-contain"
                  />
                )}

                <div
                  className={`mt-4 ${adaGambarOpsi ? "grid grid-cols-2 gap-2.5 sm:grid-cols-3" : "space-y-1.5"}`}
                  role="radiogroup"
                  aria-label="Pilihan jawaban"
                >
                  {soal.opsi.map((o) => {
                    const selected = pending === o.id;
                    if (adaGambarOpsi) {
                      return (
                        <button
                          key={o.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => pilih(o.id)}
                          className={`flex flex-col gap-2 rounded-xl border p-2.5 transition-all duration-150 ${
                            selected
                              ? "border-brand-600 bg-brand-50 shadow-[0_0_0_1px_var(--color-brand-600)]"
                              : "border-line bg-surface hover:border-line-strong hover:bg-muted/40"
                          }`}
                        >
                          <span className="flex items-center justify-between">
                            <span
                              className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs font-bold ${
                                selected ? "border-brand-600 bg-brand-600 text-white" : "border-line-strong text-slate-400"
                              }`}
                            >
                              {o.id}
                            </span>
                            {selected && <IconCheck width={16} height={16} className="shrink-0 text-brand-600" />}
                          </span>
                          {o.gambar && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={`/gambar/${o.gambar}`}
                              alt={`Pilihan ${o.id}`}
                              className="aspect-square w-full rounded-lg border border-line bg-white object-contain p-1"
                            />
                          )}
                          {o.teks && (
                            <span className="text-center text-sm leading-snug text-slate">
                              <TeksInline text={o.teks} />
                            </span>
                          )}
                        </button>
                      );
                    }
                    return (
                      <button
                        key={o.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => pilih(o.id)}
                        className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left text-[0.9rem] leading-snug transition-all duration-150 ${
                          selected
                            ? "border-brand-600 bg-brand-50 font-semibold text-brand-700 shadow-[0_0_0_1px_var(--color-brand-600)]"
                            : "border-line bg-surface text-slate hover:border-line-strong hover:bg-muted/40"
                        }`}
                      >
                        <span
                          className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs font-bold ${
                            selected ? "border-brand-600 bg-brand-600 text-white" : "border-line-strong text-slate-400"
                          }`}
                        >
                          {o.id}
                        </span>
                        <span className="flex-1">
                          <TeksInline text={o.teks} />
                        </span>
                        {selected && <IconCheck width={16} height={16} className="shrink-0 text-brand-600" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-start gap-3 pl-[3.75rem] sm:pl-[4.75rem]">
            <button
              type="button"
              onClick={lewatkan}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#eab308] px-5 text-[0.95rem] font-semibold text-[#3a2c05] transition-all hover:bg-[#d4a107] active:scale-[0.98]"
            >
              Lewatkan
              <IconArrowRight width={18} height={18} />
            </button>
            {pending && (
              <button
                type="button"
                onClick={simpanLanjut}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-success px-5 text-[0.95rem] font-semibold text-white shadow-[0_10px_24px_-12px_rgba(4,120,87,0.8)] transition-all hover:brightness-110 active:scale-[0.98]"
              >
                Simpan & lanjutkan
                <IconCheck width={18} height={18} />
              </button>
            )}
          </div>
        </section>
      </div>

      {navOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy/50 backdrop-blur-sm" onClick={() => setNavOpen(false)} aria-hidden="true" />
          <div className="absolute inset-x-0 bottom-0 max-h-[80vh] overflow-y-auto rounded-t-3xl border-t border-line bg-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <p className="font-semibold text-heading">Navigasi Soal</p>
              <button type="button" onClick={() => setNavOpen(false)} className="grid h-9 w-9 place-items-center rounded-lg bg-muted text-heading" aria-label="Tutup">
                <IconClose width={18} height={18} />
              </button>
            </div>
            <Navigator soalList={soalList} index={index} answers={answers} onGoto={goto} />
          </div>
        </div>
      )}

      {showConfirm && (
        <div className="fixed inset-0 z-[60] grid place-items-center p-4">
          <div className="absolute inset-0 bg-navy/50 backdrop-blur-sm" onClick={() => setShowConfirm(false)} aria-hidden="true" />
          <div role="dialog" aria-modal="true" className="relative w-full max-w-md rounded-3xl border border-line bg-surface p-7 shadow-[var(--shadow-lift)]">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
              <IconWarning width={24} height={24} />
            </span>
            <h2 className="mt-4 text-xl font-bold text-heading">Selesaikan latihan?</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate">
              Setelah selesai kamu akan melihat rapor waktu & pembahasan.
            </p>
            <dl className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-muted/50 p-4 text-center">
              <div>
                <dt className="tnum text-xl font-bold text-success">{terjawab}</dt>
                <dd className="text-xs text-slate">terjawab</dd>
              </div>
              <div>
                <dt className="tnum text-xl font-bold text-danger">{total - terjawab}</dt>
                <dd className="text-xs text-slate">belum dijawab</dd>
              </div>
            </dl>
            <div className="mt-6 flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setShowConfirm(false)}>
                Kembali
              </Button>
              <Button variant="primary" className="flex-1" onClick={handleSubmit} disabled={submitting}>
                {submitting ? "Memproses…" : "Lihat Rapor"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Navigator({
  soalList,
  index,
  answers,
  onGoto,
}: {
  soalList: Soal[];
  index: number;
  answers: Record<string, string | null>;
  onGoto: (i: number) => void;
}) {
  return (
    <div className="grid grid-cols-5 gap-1">
      {soalList.map((s, i) => {
        const current = i === index;
        const answered = !!answers[s.id];
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => onGoto(i)}
            aria-label={`Soal ${i + 1}${answered ? ", sudah dijawab" : ", belum dijawab"}`}
            aria-current={current ? "true" : undefined}
            className={`tnum grid aspect-square place-items-center rounded-lg text-xs font-bold transition-all ${
              current
                ? "bg-navy text-white ring-2 ring-gold-400 ring-offset-1"
                : answered
                  ? "bg-success text-white hover:brightness-110"
                  : "bg-danger text-white hover:brightness-110"
            }`}
          >
            {i + 1}
          </button>
        );
      })}
    </div>
  );
}
