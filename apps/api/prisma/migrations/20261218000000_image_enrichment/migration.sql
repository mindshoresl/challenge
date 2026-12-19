-- CreateTable
CREATE TABLE "ImageEnrichment" (
    "id" TEXT NOT NULL,
    "imageId" TEXT NOT NULL,
    "locale" TEXT NOT NULL,
    "content" JSONB NOT NULL,
    "model" TEXT NOT NULL,
    "promptVersion" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ImageEnrichment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ImageEnrichment_imageId_locale_promptVersion_model_key" ON "ImageEnrichment"("imageId", "locale", "promptVersion", "model");

-- AddForeignKey
ALTER TABLE "ImageEnrichment" ADD CONSTRAINT "ImageEnrichment_imageId_fkey" FOREIGN KEY ("imageId") REFERENCES "Image"("id") ON DELETE CASCADE ON UPDATE CASCADE;
