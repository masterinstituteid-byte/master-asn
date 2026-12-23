-- AlterTable: tambah gerbang PIN ke paket latihan (additive, aman)
ALTER TABLE "PaketLatihan" ADD COLUMN "pinMulai" TEXT;
ALTER TABLE "PaketLatihan" ADD COLUMN "pinAktif" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "PaketLatihan" ADD COLUMN "pinBerlakuSampai" DATETIME;
