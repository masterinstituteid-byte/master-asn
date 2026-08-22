"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Membungkus konten agar "muncul" (fade + naik) saat masuk layar ketika di-scroll.
 * Tanpa dependensi; menghormati prefers-reduced-motion lewat CSS (.reveal).
 */
export function Reveal({
  children,
  className = "",
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} id={id} className={`reveal${shown ? " in" : ""}${className ? " " + className : ""}`}>
      {children}
    </div>
  );
}
