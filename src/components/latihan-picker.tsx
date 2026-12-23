"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, ButtonLink, Badge } from "@/components/ui";
import { IconClock, IconTarget, IconArrowRight, IconLock, IconWarning } from "@/components/icons";
import { SUBTES, type Subtes } from "@/lib/skd";
import { verifikasiPinLatihanAction } from "@/app/(site)/latihan/actions";

export interface LatihanKartu {
  id: string;
  nama: string;
  deskripsi: string;
  subtes: Subtes;
  durasiDetik: number;
  jumlahSoal: number;
  perluPin: boolean;
}

function menit(detik: number): number {
  return Math.round(detik / 60);
}
function tone(s: string): "brand" | "gold" | "success" {
  return s === "TWK" ? "brand" : s === "TIU" ? "success" : "gold";
}

export function LatihanPicker({ paket }: { paket: LatihanKartu[] }) {
  const [pinFor, setPinFor] = useState<LatihanKartu | null>(null);

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {paket.map((p) => (
          <div
            key={p.id}
            className="flex flex-col rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-lift)]"
          >
            <div className="flex items-center gap-2">
              <Badge tone={tone(p.subtes)}>
                <IconTarget width={13} height={13} /> {p.subtes} · {SUBTES[p.subtes].nama}
              </Badge>
              {p.perluPin && (
                <Badge tone="neutral">
                  <IconLock width={12} height={12} /> PIN
                </Badge>
              )}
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
            {p.perluPin ? (
              <Button className="w-full" onClick={() => setPinFor(p)}>
                <IconLock width={16} height={16} /> Masukkan PIN & Mulai
              </Button>
            ) : (
              <ButtonLink href={`/latihan-ujian?paket=${p.id}`} className="w-full">
                Mulai Latihan
                <IconArrowRight width={18} height={18} />
              </ButtonLink>
            )}
          </div>
        ))}
      </div>

      {pinFor && <PinModal paket={pinFor} onClose={() => setPinFor(null)} />}
    </>
  );
}

function PinModal({ paket, onClose }: { paket: LatihanKartu; onClose: () => void }) {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (pin.length !== 4 || loading) return;
    setLoading(true);
    setError(null);
    const r = await verifikasiPinLatihanAction(paket.id, pin);
    if (r.ok) {
      router.push(`/latihan-ujian?paket=${paket.id}`);
    } else {
      setError(r.error ?? "PIN salah.");
      setPin("");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center p-4">
      <div className="absolute inset-0 bg-navy/50 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div role="dialog" aria-modal="true" className="relative w-full max-w-sm rounded-3xl border border-line bg-surface p-7 shadow-[var(--shadow-lift)]">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
          <IconLock width={22} height={22} />
        </span>
        <h2 className="mt-4 text-xl font-bold text-heading">Masukkan PIN</h2>
        <p className="mt-1 text-sm text-slate">
          Latihan <b className="text-heading">{paket.nama}</b> dikunci. Masukkan 4 angka PIN dari pengajar.
        </p>

        <input
          autoFocus
          value={pin}
          onChange={(e) => {
            setPin(e.target.value.replace(/\D/g, "").slice(0, 4));
            setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") submit();
          }}
          inputMode="numeric"
          placeholder="••••"
          className="mt-5 w-full rounded-2xl border border-line bg-white px-4 py-3 text-center text-2xl font-bold tracking-[0.6em] text-heading outline-none focus:border-brand-400"
        />

        {error && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-danger">
            <IconWarning width={15} height={15} /> {error}
          </p>
        )}

        <div className="mt-6 flex gap-3">
          <Button variant="outline" className="flex-1" onClick={onClose}>
            Batal
          </Button>
          <Button className="flex-1" onClick={submit} disabled={pin.length !== 4 || loading}>
            {loading ? "Memeriksa…" : "Mulai"}
          </Button>
        </div>
      </div>
    </div>
  );
}
