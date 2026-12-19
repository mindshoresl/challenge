-- CreateTable
CREATE TABLE "Comparison" (
    "id" TEXT NOT NULL,
    "imageSetKey" TEXT NOT NULL,
    "content" JSONB NOT NULL,
    "model" TEXT NOT NULL,
    "promptVersion" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Comparison_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Comparison_imageSetKey_promptVersion_model_key" ON "Comparison"("imageSetKey", "promptVersion", "model");
