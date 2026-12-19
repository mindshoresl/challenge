-- CreateEnum
CREATE TYPE "ImageSource" AS ENUM ('LIBRARY', 'MARS_RAW');

-- CreateTable
CREATE TABLE "Image" (
    "id" TEXT NOT NULL,
    "source" "ImageSource" NOT NULL,
    "sourceId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "takenAt" TIMESTAMP(3),
    "mission" TEXT,
    "rover" TEXT,
    "camera" TEXT,
    "sol" INTEGER,
    "thumbUrl" TEXT NOT NULL,
    "mediumUrl" TEXT NOT NULL,
    "originalUrl" TEXT NOT NULL,
    "credit" TEXT,
    "keywords" TEXT[] DEFAULT ARRAY[]::TEXT[],

    CONSTRAINT "Image_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SearchCache" (
    "key" TEXT NOT NULL,
    "imageIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "total" INTEGER NOT NULL,
    "fetchedAt" TIMESTAMP(3) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SearchCache_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE UNIQUE INDEX "Image_source_sourceId_key" ON "Image"("source", "sourceId");

-- CreateIndex
CREATE INDEX "SearchCache_fetchedAt_idx" ON "SearchCache"("fetchedAt");
