"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button, Badge } from "@/components/ui";
import {
  IconArrowLeft,
  IconClock,
  IconLayers,
  IconDownload,
  IconRefresh,
  IconCheck,
  IconWarning,
  IconTarget,
  IconLock,
} from "@/components/icons";
import {
  SUBTES,
  SUBTES_ORDER,
  type Soal,
  type Subtes,
  type Opsi,
} from "@/lib/skd";
import type { SoalInput } from "@/lib/soal";
import type { HasilParse } from "@/lib/excel";
import type { PaketLatihanRingkas } from "@/lib/latihan";
import {
  createPaketLatihanAction,
  updatePaketLatihanAction,
  deletePaketLatihanAction,
  createSoalLatihanAction,
  updateSoalLatihanAction,
  deleteSoalLatihanAction,
  parseExcelLatihanAction,
  importSoalLatihanAction,
} from "@/app/admin/latihan/actions";

const OPSI_ID = ["A", "B", "C", "D", "E"] as const;

function menit(detik: number): number {
  return Math.round(detik / 60);
}

function toneSubtes(s: Subtes): "brand" | "gold" | "success" {
  return s === "TWK" ? "brand" : s === "TIU" ? "success" : "gold";
}

/** ISO → nilai untuk <input type="datetime-local"> (waktu lokal "YYYY-MM-DDTHH:mm"). */
function isoKeLokalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Nilai datetime-local → ISO string | null. */
function lokalInputKeIso(local: string): string | null {
  if (!local) return null;
  const d = new Date(local);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** PIN acak 4 angka (boleh berawalan 0). */
function pinAcak(): string {
  return String(Math.floor(Math.random() * 10000)).padStart(4, "0");
}

export function AdminLatihan({
  paket,
  soalPerPaket,
}: {
  paket: PaketLatihanRingkas[];
  soalPerPaket: Record<string, Soal[]>;
}) {
  const [aktifId, setAktifId] = useState<string | null>(null);
  const aktif = paket.find((p) => p.id === aktifId) ?? null;

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600">
              <IconTarget width={20} height={20} />
            </span>
            <div>
              <h1 className="font-display text-lg font-bold text-heading">Panel Latihan</h1>
              <p className="text-xs text-slate">Latihan terfokus per subtes · manajemen waktu</p>
            </div>
          </div>
          <Link href="/admin" className="text-sm font-medium text-slate hover:text-heading">
            ← Panel utama
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        {aktif ? (
          <PaketDetail
            key={aktif.id}
            paket={aktif}
            soal={soalPerPaket[aktif.id] ?? []}
            onBack={() => setAktifId(null)}
          />
        ) : (
          <PaketList paket={paket} onOpen={setAktifId} />
        )}
      </main>
    </div>
  );
}

/* ============================ DAFTAR PAKET ============================ */
function PaketList({
  paket,
  onOpen,
}: {
  paket: PaketLatihanRingkas[];
  onOpen: (id: string) => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [buka, setBuka] = useState(false);
  const [nama, setNama] = useState("");
  const [subtes, setSubtes] = useState<Subtes>("TKP");
  const [durasiMenit, setDurasiMenit] = useState(25);

  const simpan = () => {
    if (!nama.trim()) return;
    startTransition(async () => {
      await createPaketLatihanAction({
        nama: nama.trim(),
        subtes,
        durasiDetik: Math.max(1, durasiMenit) * 60,
      });
      setNama("");
      setSubtes("TKP");
      setDurasiMenit(25);
      setBuka(false);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-heading">Paket Latihan</h2>
          <p className="mt-1 text-sm text-slate">
            Buat paket latihan terfokus: pilih subtes, atur durasi, isi soalnya sendiri.
          </p>
        </div>
        <Button onClick={() => setBuka((v) => !v)}>
          {buka ? "Tutup" : "+ Buat paket latihan"}
        </Button>
      </div>

      {buka && (
        <div className="rounded-2xl border border-line bg-surface p-5">
          <div className="grid gap-4 sm:grid-cols-[1fr_auto_auto]">
            <label className="block">
              <span className="text-xs font-semibold text-slate">Nama latihan</span>
              <input
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="mis. Latihan TKP — Manajemen Waktu"
                className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-heading outline-none focus:border-brand-400"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate">Subtes</span>
              <select
                value={subtes}
                onChange={(e) => setSubtes(e.target.value as Subtes)}
                className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-heading outline-none focus:border-brand-400"
              >
                {SUBTES_ORDER.map((s) => (
                  <option key={s} value={s}>
                    {s} · {SUBTES[s].nama}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate">Durasi (menit)</span>
              <input
                type="number"
                min={1}
                value={durasiMenit}
                onChange={(e) => setDurasiMenit(Number(e.target.value))}
                className="mt-1 w-28 rounded-xl border border-line bg-white px-3 py-2 text-sm text-heading outline-none focus:border-brand-400"
              />
            </label>
          </div>
          <div className="mt-4 flex justify-end">
            <Button onClick={simpan} disabled={pending || !nama.trim()}>
              {pending ? "Menyimpan…" : "Simpan paket"}
            </Button>
          </div>
        </div>
      )}

      {paket.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-muted text-slate-400">
            <IconLayers width={26} height={26} />
          </span>
          <h3 className="mt-4 font-display text-lg font-bold text-heading">Belum ada paket latihan</h3>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate">
            Buat paket latihan pertama Anda — fitur ini terpisah dari simulasi lengkap dan tidak
            memengaruhinya.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {paket.map((p) => (
            <div key={p.id} className="rounded-2xl border border-line bg-surface p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate font-display text-base font-bold text-heading">{p.nama}</h3>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Badge tone={toneSubtes(p.subtes)}>{p.subtes} · {SUBTES[p.subtes].nama}</Badge>
                    <Badge tone="neutral">
                      <IconClock width={13} height={13} /> {menit(p.durasiDetik)} mnt
                    </Badge>
                    <Badge tone="neutral">{p.jumlahSoal} soal</Badge>
                    {!p.aktif && <Badge tone="danger">Nonaktif</Badge>}
                  </div>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <Button size="sm" onClick={() => onOpen(p.id)}>Kelola soal</Button>
                {p.jumlahSoal === 0 && (
                  <span className="text-xs font-medium text-warning">Belum ada soal</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================ DETAIL PAKET ============================ */
function PaketDetail({
  paket,
  soal,
  onBack,
}: {
  paket: PaketLatihanRingkas;
  soal: Soal[];
  onBack: () => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  // Edit head
  const [nama, setNama] = useState(paket.nama);
  const [deskripsi, setDeskripsi] = useState(paket.deskripsi);
  const [subtes, setSubtes] = useState<Subtes>(paket.subtes);
  const [durasiMenit, setDurasiMenit] = useState(menit(paket.durasiDetik));
  const [aktif, setAktif] = useState(paket.aktif);

  // Gerbang PIN
  const [pinInput, setPinInput] = useState(paket.pinMulai ?? "");
  const [pinAktif, setPinAktif] = useState(paket.pinAktif);
  const [pinBerlaku, setPinBerlaku] = useState(isoKeLokalInput(paket.pinBerlakuSampai));
  const [pinPesan, setPinPesan] = useState<string | null>(null);
  const [now] = useState(() => Date.now()); // patokan waktu stabil untuk cek kedaluwarsa (hindari Date.now() di render)

  const [tambah, setTambah] = useState(false);
  const [editSoal, setEditSoal] = useState<Soal | null>(null);
  const [impor, setImpor] = useState(false);

  const simpanHead = () => {
    startTransition(async () => {
      await updatePaketLatihanAction(paket.id, {
        nama: nama.trim() || paket.nama,
        deskripsi,
        subtes,
        durasiDetik: Math.max(1, durasiMenit) * 60,
        aktif,
      });
      router.refresh();
    });
  };

  const simpanPin = () => {
    const bersih = pinInput.replace(/\D/g, "").slice(0, 4);
    if (pinAktif && bersih.length !== 4) {
      setPinPesan("PIN harus 4 angka untuk bisa diaktifkan.");
      return;
    }
    setPinPesan(null);
    startTransition(async () => {
      await updatePaketLatihanAction(paket.id, {
        pinMulai: bersih,
        pinAktif,
        pinBerlakuSampai: lokalInputKeIso(pinBerlaku),
      });
      router.refresh();
    });
  };

  const hapusPaket = () => {
    if (!confirm(`Hapus paket latihan "${paket.nama}" beserta semua soalnya? Tindakan ini tidak bisa dibatalkan.`)) return;
    startTransition(async () => {
      await deletePaketLatihanAction(paket.id);
      onBack();
      router.refresh();
    });
  };

  const hapusSoal = (id: string) => {
    if (!confirm("Hapus soal ini?")) return;
    startTransition(async () => {
      await deleteSoalLatihanAction(id);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-medium text-slate hover:text-heading">
        <IconArrowLeft width={16} height={16} /> Semua paket latihan
      </button>

      {/* Edit kepala paket */}
      <div className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-display text-lg font-bold text-heading">Pengaturan paket</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="text-xs font-semibold text-slate">Nama latihan</span>
            <input
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-heading outline-none focus:border-brand-400"
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-xs font-semibold text-slate">Deskripsi (opsional)</span>
            <input
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="mis. Drill TKP sebelum tryout akbar"
              className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-heading outline-none focus:border-brand-400"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate">Subtes fokus</span>
            <select
              value={subtes}
              onChange={(e) => setSubtes(e.target.value as Subtes)}
              className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-heading outline-none focus:border-brand-400"
            >
              {SUBTES_ORDER.map((s) => (
                <option key={s} value={s}>{s} · {SUBTES[s].nama}</option>
              ))}
            </select>
            {subtes !== paket.subtes && (
              <span className="mt-1 block text-xs text-warning">
                Mengubah subtes: skoring soal mengikuti subtes baru.
              </span>
            )}
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate">Durasi (menit)</span>
            <input
              type="number"
              min={1}
              value={durasiMenit}
              onChange={(e) => setDurasiMenit(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-heading outline-none focus:border-brand-400"
            />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm text-heading">
            <input type="checkbox" checked={aktif} onChange={(e) => setAktif(e.target.checked)} className="h-4 w-4 accent-brand-600" />
            Aktif (tampil ke peserta)
          </label>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={hapusPaket} disabled={pending} className="!text-danger">
              Hapus paket
            </Button>
            <Button size="sm" onClick={simpanHead} disabled={pending}>
              {pending ? "Menyimpan…" : "Simpan pengaturan"}
            </Button>
          </div>
        </div>
      </div>

      {/* Gerbang PIN */}
      <div className="rounded-2xl border border-line bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-heading">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-50 text-brand-600">
                <IconLock width={15} height={15} />
              </span>
              PIN Masuk Latihan
            </h2>
            <p className="mt-1 text-sm text-slate">
              Kunci latihan ini dengan PIN 4 angka — hanya murid kelas yang Anda beri PIN bisa masuk.
            </p>
          </div>
          {(() => {
            const b = pinInput.replace(/\D/g, "").slice(0, 4);
            const exp = pinBerlaku ? new Date(pinBerlaku).getTime() < now : false;
            if (pinAktif && b.length === 4)
              return exp ? <Badge tone="danger">Kedaluwarsa</Badge> : <Badge tone="success">Aktif</Badge>;
            return <Badge tone="neutral">Nonaktif</Badge>;
          })()}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <span className="text-xs font-semibold text-slate">PIN (4 angka)</span>
            <div className="mt-1 flex items-center gap-2">
              <input
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, "").slice(0, 4))}
                inputMode="numeric"
                placeholder="••••"
                className="w-28 rounded-xl border border-line bg-white px-3 py-2 text-center text-lg font-bold tracking-[0.4em] text-heading outline-none focus:border-brand-400"
              />
              <Button type="button" variant="outline" size="sm" onClick={() => setPinInput(pinAcak())}>
                <IconRefresh width={14} height={14} /> Acak
              </Button>
            </div>
          </div>
          <div>
            <span className="text-xs font-semibold text-slate">Berlaku sampai (opsional)</span>
            <input
              type="datetime-local"
              value={pinBerlaku}
              onChange={(e) => setPinBerlaku(e.target.value)}
              className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-heading outline-none focus:border-brand-400"
            />
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setPinBerlaku(isoKeLokalInput(new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()))}
                className="rounded-lg border border-line px-2.5 py-1 text-xs font-semibold text-slate hover:text-heading"
              >
                +24 jam
              </button>
              <button
                type="button"
                onClick={() => setPinBerlaku("")}
                className="rounded-lg border border-line px-2.5 py-1 text-xs font-semibold text-slate hover:text-heading"
              >
                Tanpa batas
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm text-heading">
            <input
              type="checkbox"
              checked={pinAktif}
              onChange={(e) => setPinAktif(e.target.checked)}
              className="h-4 w-4 accent-brand-600"
            />
            Aktifkan gerbang PIN
          </label>
          <Button size="sm" onClick={simpanPin} disabled={pending}>
            {pending ? "Menyimpan…" : "Simpan PIN"}
          </Button>
        </div>
        {pinPesan && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-danger">
            <IconWarning width={15} height={15} /> {pinPesan}
          </p>
        )}
        {pinAktif && pinInput.replace(/\D/g, "").slice(0, 4).length !== 4 && (
          <p className="mt-2 text-xs text-warning">
            PIN belum 4 angka — gerbang belum mengunci sampai PIN lengkap & disimpan.
          </p>
        )}
      </div>

      {/* Soal */}
      <div className="rounded-2xl border border-line bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-heading">
            Soal <span className="text-slate">({soal.length})</span>
          </h2>
          <div className="flex items-center gap-2">
            <a
              href="/admin/template"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-slate hover:text-heading"
            >
              <IconDownload width={14} height={14} /> Template Excel
            </a>
            <Button variant="outline" size="sm" onClick={() => setImpor(true)}>Impor Excel/ZIP</Button>
            <Button size="sm" onClick={() => { setEditSoal(null); setTambah(true); }}>+ Tambah soal</Button>
          </div>
        </div>

        {soal.length === 0 ? (
          <p className="mt-4 rounded-xl bg-muted px-4 py-6 text-center text-sm text-slate">
            Belum ada soal. Tambah manual atau impor dari Excel/ZIP (format sama seperti paket simulasi).
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {soal.map((s, i) => (
              <li key={s.id} className="flex items-start gap-3 py-3">
                <span className="mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-lg bg-muted text-xs font-bold text-slate">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="neutral">{s.materi || "—"}</Badge>
                    <span className="text-xs text-slate-400">{s.tingkat}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-heading">{s.pertanyaan}</p>
                </div>
                <div className="flex flex-none items-center gap-1">
                  <button onClick={() => { setTambah(false); setEditSoal(s); }} className="rounded-lg px-2 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-50">Edit</button>
                  <button onClick={() => hapusSoal(s.id)} className="rounded-lg px-2 py-1 text-xs font-semibold text-danger hover:bg-danger-50">Hapus</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {(tambah || editSoal) && (
        <SoalFormModal
          paketId={paket.id}
          subtes={subtes}
          soal={editSoal}
          onClose={() => { setTambah(false); setEditSoal(null); }}
          onSaved={() => { setTambah(false); setEditSoal(null); router.refresh(); }}
        />
      )}

      {impor && (
        <ImporModal
          paketId={paket.id}
          onClose={() => setImpor(false)}
          onDone={() => { setImpor(false); router.refresh(); }}
        />
      )}
    </div>
  );
}

/* ============================ FORM SOAL ============================ */
function SoalFormModal({
  paketId,
  subtes,
  soal,
  onClose,
  onSaved,
}: {
  paketId: string;
  subtes: Subtes;
  soal: Soal | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const isTKP = subtes === "TKP";

  const [materi, setMateri] = useState(soal?.materi ?? "");
  const [tingkat, setTingkat] = useState<Soal["tingkat"]>(soal?.tingkat ?? "HOTS");
  const [pertanyaan, setPertanyaan] = useState(soal?.pertanyaan ?? "");
  const [pembahasan, setPembahasan] = useState(soal?.pembahasan ?? "");
  const [opsiTeks, setOpsiTeks] = useState<string[]>(() =>
    OPSI_ID.map((id) => soal?.opsi.find((o) => o.id === id)?.teks ?? ""),
  );
  const [kunci, setKunci] = useState<string>(soal?.kunci ?? "A");
  const [poin, setPoin] = useState<number[]>(() =>
    OPSI_ID.map((id) => soal?.opsi.find((o) => o.id === id)?.poin ?? 1),
  );

  const [error, setError] = useState<string | null>(null);

  const simpan = () => {
    const opsiIsi = OPSI_ID.map((id, i) => ({ id, teks: opsiTeks[i].trim() })).filter((o) => o.teks);
    if (!pertanyaan.trim()) return setError("Pertanyaan wajib diisi.");
    if (opsiIsi.length < 2) return setError("Minimal 2 opsi harus diisi.");
    if (!isTKP && !opsiTeks[OPSI_ID.indexOf(kunci as (typeof OPSI_ID)[number])]?.trim()) {
      return setError("Opsi kunci jawaban belum diisi.");
    }

    const opsi: Opsi[] = OPSI_ID.map((id, i) => {
      const o: Opsi = { id, teks: opsiTeks[i].trim() };
      if (isTKP) o.poin = poin[i];
      return o;
    }).filter((o) => o.teks);

    const input: SoalInput = {
      subtes,
      materi: materi.trim() || SUBTES[subtes].nama,
      pertanyaan: pertanyaan.trim(),
      opsi,
      kunci: isTKP ? null : kunci,
      pembahasan: pembahasan.trim(),
      tingkat,
    };

    startTransition(async () => {
      if (soal) await updateSoalLatihanAction(soal.id, input);
      else await createSoalLatihanAction(paketId, input);
      onSaved();
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-navy/40 p-4 backdrop-blur-sm">
      <div className="my-8 w-full max-w-2xl rounded-2xl bg-surface p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-heading">
            {soal ? "Edit soal" : "Tambah soal"} · {subtes}
          </h3>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-lg bg-muted text-heading">✕</button>
        </div>

        <div className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-semibold text-slate">Sub-materi</span>
              <input
                value={materi}
                onChange={(e) => setMateri(e.target.value)}
                placeholder={isTKP ? "mis. Integritas Diri" : subtes === "TIU" ? "mis. Numerik — Deret" : "mis. Bela Negara"}
                className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-heading outline-none focus:border-brand-400"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate">Tingkat</span>
              <select
                value={tingkat}
                onChange={(e) => setTingkat(e.target.value as Soal["tingkat"])}
                className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-heading outline-none focus:border-brand-400"
              >
                <option value="Mudah">Mudah</option>
                <option value="Sedang">Sedang</option>
                <option value="HOTS">HOTS</option>
              </select>
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-semibold text-slate">Pertanyaan</span>
            <textarea
              value={pertanyaan}
              onChange={(e) => setPertanyaan(e.target.value)}
              rows={3}
              className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-heading outline-none focus:border-brand-400"
            />
          </label>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate">
              Opsi jawaban {isTKP ? "(isi poin 1–5 tiap opsi)" : "(pilih satu kunci)"}
            </span>
            {OPSI_ID.map((id, i) => (
              <div key={id} className="flex items-center gap-2">
                {isTKP ? (
                  <select
                    value={poin[i]}
                    onChange={(e) => setPoin((p) => p.map((v, k) => (k === i ? Number(e.target.value) : v)))}
                    className="w-16 flex-none rounded-lg border border-line bg-white px-2 py-2 text-sm text-heading outline-none focus:border-brand-400"
                    aria-label={`Poin opsi ${id}`}
                  >
                    {[1, 2, 3, 4, 5].map((v) => <option key={v} value={v}>{v}</option>)}
                  </select>
                ) : (
                  <label className="flex flex-none items-center gap-1 text-sm font-bold text-heading">
                    <input type="radio" name="kunci" checked={kunci === id} onChange={() => setKunci(id)} className="h-4 w-4 accent-brand-600" />
                    {id}
                  </label>
                )}
                <input
                  value={opsiTeks[i]}
                  onChange={(e) => setOpsiTeks((o) => o.map((v, k) => (k === i ? e.target.value : v)))}
                  placeholder={`Opsi ${id}`}
                  className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-heading outline-none focus:border-brand-400"
                />
              </div>
            ))}
          </div>

          <label className="block">
            <span className="text-xs font-semibold text-slate">Pembahasan</span>
            <textarea
              value={pembahasan}
              onChange={(e) => setPembahasan(e.target.value)}
              rows={2}
              className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-heading outline-none focus:border-brand-400"
            />
          </label>

          {error && (
            <p className="flex items-center gap-1.5 text-sm text-danger"><IconWarning width={15} height={15} /> {error}</p>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button onClick={simpan} disabled={pending}>{pending ? "Menyimpan…" : "Simpan soal"}</Button>
        </div>
      </div>
    </div>
  );
}

/* ============================ IMPOR EXCEL ============================ */
function ImporModal({
  paketId,
  onClose,
  onDone,
}: {
  paketId: string;
  onClose: () => void;
  onDone: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [hasil, setHasil] = useState<HasilParse | null>(null);
  const [mode, setMode] = useState<"ganti" | "tambah">("tambah");
  const [info, setInfo] = useState<string | null>(null);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    setInfo("Membaca file…");
    startTransition(async () => {
      const r = await parseExcelLatihanAction(fd);
      setHasil(r);
      setInfo(null);
    });
  };

  const impor = () => {
    if (!hasil || hasil.soal.length === 0) return;
    startTransition(async () => {
      const n = await importSoalLatihanAction(paketId, hasil.soal, mode);
      setInfo(`${n} soal berhasil diimpor.`);
      setTimeout(onDone, 700);
    });
  };

  const totalParsed = hasil ? hasil.soal.length : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-navy/40 p-4 backdrop-blur-sm">
      <div className="my-8 w-full max-w-lg rounded-2xl bg-surface p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-heading">Impor soal (Excel / ZIP)</h3>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-lg bg-muted text-heading">✕</button>
        </div>

        <p className="mt-2 text-sm text-slate">
          Format kolom sama persis dengan paket simulasi. Subtes tiap soal otomatis mengikuti subtes paket latihan ini.
        </p>

        <div className="mt-4">
          <input
            type="file"
            accept=".xlsx,.zip"
            onChange={onFile}
            className="block w-full text-sm text-slate file:mr-3 file:rounded-lg file:border-0 file:bg-brand-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-brand-700"
          />
        </div>

        {info && <p className="mt-3 flex items-center gap-1.5 text-sm text-brand-700"><IconRefresh width={15} height={15} /> {info}</p>}

        {hasil && (
          <div className="mt-4 space-y-3">
            <div className="rounded-xl bg-muted p-3 text-sm">
              <p className="font-semibold text-heading">
                {totalParsed > 0 ? <><IconCheck width={15} height={15} className="inline" /> {totalParsed} soal terbaca</> : "Tidak ada soal terbaca"}
              </p>
              <p className="mt-1 text-xs text-slate">
                TWK {hasil.ringkas.TWK} · TIU {hasil.ringkas.TIU} · TKP {hasil.ringkas.TKP}
                {typeof hasil.gambar === "number" ? ` · ${hasil.gambar} gambar` : ""}
              </p>
            </div>

            {hasil.errors.length > 0 && (
              <div className="max-h-32 overflow-y-auto rounded-xl bg-danger-50 p-3 text-xs text-danger">
                {hasil.errors.map((er, i) => <p key={i}>• {er}</p>)}
              </div>
            )}

            {totalParsed > 0 && (
              <>
                <div className="flex gap-2">
                  <label className="flex items-center gap-1.5 text-sm text-heading">
                    <input type="radio" name="mode" checked={mode === "tambah"} onChange={() => setMode("tambah")} className="accent-brand-600" /> Tambah di belakang
                  </label>
                  <label className="flex items-center gap-1.5 text-sm text-heading">
                    <input type="radio" name="mode" checked={mode === "ganti"} onChange={() => setMode("ganti")} className="accent-brand-600" /> Ganti semua
                  </label>
                </div>
                <div className="flex justify-end">
                  <Button onClick={impor} disabled={pending}>{pending ? "Mengimpor…" : `Impor ${totalParsed} soal`}</Button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
