"use client";

import { useEffect, useState } from "react";
import { Container } from "@/components/ui";
import { LATIHAN_HASIL_STORAGE_KEY, type HasilLatihanTersimpan } from "@/lib/latihan-skd";
import { LatihanHasilView, LatihanHasilKosong } from "@/components/latihan-hasil-view";

export default function LatihanHasilPage() {
  const [hasil, setHasil] = useState<HasilLatihanTersimpan | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LATIHAN_HASIL_STORAGE_KEY);
      if (raw) setHasil(JSON.parse(raw) as HasilLatihanTersimpan);
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, []);

  if (!loaded) {
    return (
      <Container wide className="py-24">
        <div className="mx-auto h-64 max-w-2xl animate-pulse rounded-3xl bg-muted" />
      </Container>
    );
  }

  if (!hasil) return <LatihanHasilKosong />;
  return <LatihanHasilView hasil={hasil} />;
}
