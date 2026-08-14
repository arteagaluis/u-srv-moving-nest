-- CreateTable
CREATE TABLE "Moving" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "origin" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Moving_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Box" (
    "id" TEXT NOT NULL,
    "boxNumber" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "movingId" TEXT NOT NULL,
    "qrIdentifier" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Box_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Photo" (
    "id" TEXT NOT NULL,
    "boxId" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Photo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Box_qrIdentifier_key" ON "Box"("qrIdentifier");

-- CreateIndex
CREATE INDEX "Box_movingId_idx" ON "Box"("movingId");

-- CreateIndex
CREATE UNIQUE INDEX "Box_movingId_boxNumber_key" ON "Box"("movingId", "boxNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Photo_boxId_key" ON "Photo"("boxId");

-- AddForeignKey
ALTER TABLE "Box" ADD CONSTRAINT "Box_movingId_fkey" FOREIGN KEY ("movingId") REFERENCES "Moving"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Photo" ADD CONSTRAINT "Photo_boxId_fkey" FOREIGN KEY ("boxId") REFERENCES "Box"("id") ON DELETE CASCADE ON UPDATE CASCADE;
