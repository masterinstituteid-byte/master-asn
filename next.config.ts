import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Snapshot riwayat ujian (soal + pembahasan) dikirim lewat server action saat
    // submit. Naikkan dari default 1 MB agar paket besar tidak ditolak diam-diam.
    serverActions: { bodySizeLimit: "30mb" }, // 30 MB: unggah ZIP soal figural (Excel + gambar)
  },
};

export default nextConfig;
