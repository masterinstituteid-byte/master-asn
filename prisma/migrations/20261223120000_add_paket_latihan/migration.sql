-- CreateTable
CREATE TABLE "PaketLatihan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nama" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL DEFAULT '',
    "subtes" TEXT NOT NULL,
    "durasiDetik" INTEGER NOT NULL DEFAULT 1500,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "urutan" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "SoalLatihan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nomor" INTEGER NOT NULL DEFAULT 0,
    "subtes" TEXT NOT NULL,
    "materi" TEXT NOT NULL,
    "pertanyaan" TEXT NOT NULL,
    "gambar" TEXT,
    "opsi" TEXT NOT NULL,
    "kunci" TEXT,
    "pembahasan" TEXT NOT NULL,
    "tingkat" TEXT NOT NULL,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "paketLatihanId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SoalLatihan_paketLatihanId_fkey" FOREIGN KEY ("paketLatihanId") REFERENCES "PaketLatihan" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
