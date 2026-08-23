import Link from "next/link";
import { Container } from "./ui";
import { Logo, IconInstagram, IconWhatsapp } from "./icons";
import type { ComponentType, SVGProps } from "react";

const COLS = [
  {
    title: "Produk",
    links: [
      { label: "Belajar Materi", href: "/belajar" },
      { label: "Bank Soal", href: "/bank-soal" },
      { label: "Simulasi", href: "/tryout" },
      { label: "Dashboard Nilai", href: "/dashboard" },
    ],
  },
  {
    title: "Bantuan",
    links: [
      { label: "Cara Kerja CAT", href: "/tryout" },
      { label: "Passing Grade", href: "/belajar" },
      { label: "Kebijakan Privasi", href: "#" },
    ],
  },
];

// Sosial media MASTER ASN.
const SOCIALS: {
  label: string;
  href: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  tone: "brand" | "success";
}[] = [
  {
    label: "@masterinstitute.id",
    href: "https://www.instagram.com/masterinstitute.id",
    Icon: IconInstagram,
    tone: "brand",
  },
  {
    label: "0821-9156-8507",
    href: "https://wa.me/6282191568507",
    Icon: IconWhatsapp,
    tone: "success",
  },
];

function LinkCol({ col }: { col: (typeof COLS)[number] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-heading">{col.title}</h3>
      <ul className="mt-4 space-y-3">
        {col.links.map((l) => (
          <li key={l.label}>
            <Link
              href={l.href}
              className="text-sm text-slate transition-colors hover:text-brand-600"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <Container wide className="py-14">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-slate">
              Platform belajar dan simulasi SKD CPNS dengan pengalaman CAT
              yang presisi, pembahasan lengkap, dan analitik nilai berbasis passing
              grade resmi.
            </p>
            <p className="mt-5 text-xs text-slate-400">
              Simulasi independen untuk latihan. Tidak berafiliasi dengan BKN.
            </p>
          </div>
          <LinkCol col={COLS[0]} />

          {/* Kunjungi Kami — sosial media */}
          <div>
            <h3 className="text-sm font-semibold text-heading">Kunjungi Kami</h3>
            <ul className="mt-4 space-y-3">
              {SOCIALS.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2.5 text-sm text-slate transition-colors hover:text-brand-600"
                  >
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ring-1 ring-inset transition-transform group-hover:-translate-y-0.5 ${
                        s.tone === "success"
                          ? "bg-success-50 text-success ring-success/20"
                          : "bg-gradient-to-br from-brand-50 to-brand-100 text-brand-600 ring-brand-100"
                      }`}
                    >
                      <s.Icon width={16} height={16} />
                    </span>
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              Ikuti untuk info jadwal, tips &amp; soal terbaru.
            </p>
          </div>

          <LinkCol col={COLS[1]} />
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-line pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} MASTER ASN. Dibuat untuk persiapan CPNS.
          </p>
          <div className="flex items-center gap-5 text-xs text-slate-400">
            <span>TWK · PG 65</span>
            <span>TIU · PG 80</span>
            <span>TKP · PG 166</span>
          </div>
        </div>
      </Container>
    </footer>
  );
}
