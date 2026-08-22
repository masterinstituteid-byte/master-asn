import { PrismaClient } from "@/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaPragmaDone?: boolean;
};

function createClient() {
  const adapter = new PrismaBetterSqlite3({
    url: process.env.DATABASE_URL ?? "file:./dev.db",
    // busy_timeout (level koneksi): saat DB sedang terkunci oleh penulisan lain,
    // tunggu s/d 15 detik sebelum melempar SQLITE_BUSY — alih-alih langsung gagal
    // "database is locked". Penting saat banyak peserta submit try-out serentak.
    timeout: 15_000,
  });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

/**
 * Setelan konkurensi SQLite (dijalankan sekali per proses).
 *
 * - journal_mode = WAL: memungkinkan BANYAK pembaca berbarengan dengan SATU
 *   penulis. Tanpa ini (mode default DELETE), setiap penulisan mengunci seluruh
 *   database sehingga pembaca lain ikut tertahan — sumber error "database is
 *   locked" saat puluhan peserta submit di detik yang sama. WAL bersifat
 *   PERSISTEN di file DB, jadi cukup diaktifkan sekali dan bertahan selamanya.
 * - synchronous = FULL (default, tidak diubah): durabilitas maksimum. Setiap
 *   nilai yang di-commit dijamin tertulis ke disk walau terjadi mati listrik.
 * - busy_timeout: cadangan bila opsi koneksi di atas belum berlaku.
 * - foreign_keys = ON: jaga integritas relasi (SQLite mematikannya secara default
 *   per koneksi).
 *
 * Dibungkus try/catch: kegagalan menerapkan PRAGMA hanya dicatat ke log, tidak
 * pernah membuat aplikasi gagal start.
 */
if (!globalForPrisma.prismaPragmaDone) {
  globalForPrisma.prismaPragmaDone = true;
  void (async () => {
    try {
      // journal_mode mengembalikan baris hasil → pakai queryRawUnsafe.
      await prisma.$queryRawUnsafe("PRAGMA journal_mode = WAL;");
      await prisma.$executeRawUnsafe("PRAGMA busy_timeout = 15000;");
      await prisma.$executeRawUnsafe("PRAGMA foreign_keys = ON;");
    } catch (e) {
      console.error("[db] gagal menerapkan PRAGMA SQLite (WAL/timeout):", e);
    }
  })();
}
