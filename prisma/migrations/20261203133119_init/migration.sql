-- CreateTable
CREATE TABLE "profiles" (
    "id" UUID NOT NULL,
    "handle" VARCHAR(32) NOT NULL,
    "displayName" VARCHAR(60) NOT NULL,
    "bio" VARCHAR(280) NOT NULL DEFAULT '',
    "rank" VARCHAR(16) NOT NULL DEFAULT 'wanderer',
    "constellation" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "memories" (
    "profileId" UUID NOT NULL,
    "data" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "memories_pkey" PRIMARY KEY ("profileId")
);

-- CreateTable
CREATE TABLE "cabinets" (
    "id" TEXT NOT NULL,
    "ownerId" UUID NOT NULL,
    "name" VARCHAR(60) NOT NULL,
    "note" VARCHAR(280) NOT NULL DEFAULT '',
    "isPublic" BOOLEAN NOT NULL DEFAULT true,
    "hidden" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cabinets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cabinet_items" (
    "id" TEXT NOT NULL,
    "cabinetId" TEXT NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "displayTitle" VARCHAR(255) NOT NULL,
    "description" VARCHAR(300),
    "thumbSrc" VARCHAR(1000),
    "thumbW" INTEGER,
    "thumbH" INTEGER,
    "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cabinet_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "candles" (
    "profileId" UUID NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "candles_pkey" PRIMARY KEY ("profileId","title")
);

-- CreateTable
CREATE TABLE "follows" (
    "followerId" UUID NOT NULL,
    "followeeId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "follows_pkey" PRIMARY KEY ("followerId","followeeId")
);

-- CreateTable
CREATE TABLE "notes" (
    "id" TEXT NOT NULL,
    "authorId" UUID NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "body" VARCHAR(280) NOT NULL,
    "hidden" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "letters" (
    "id" TEXT NOT NULL,
    "authorId" UUID NOT NULL,
    "body" VARCHAR(500) NOT NULL,
    "hidden" BOOLEAN NOT NULL DEFAULT false,
    "recipientId" UUID,
    "deliveredAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "letters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reports" (
    "id" TEXT NOT NULL,
    "reporterId" UUID NOT NULL,
    "kind" VARCHAR(16) NOT NULL,
    "targetId" VARCHAR(64) NOT NULL,
    "reason" VARCHAR(280) NOT NULL DEFAULT '',
    "resolved" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reports_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "profiles_handle_key" ON "profiles"("handle");

-- CreateIndex
CREATE INDEX "cabinets_ownerId_idx" ON "cabinets"("ownerId");

-- CreateIndex
CREATE INDEX "cabinets_isPublic_hidden_updatedAt_idx" ON "cabinets"("isPublic", "hidden", "updatedAt");

-- CreateIndex
CREATE INDEX "cabinet_items_title_idx" ON "cabinet_items"("title");

-- CreateIndex
CREATE UNIQUE INDEX "cabinet_items_cabinetId_title_key" ON "cabinet_items"("cabinetId", "title");

-- CreateIndex
CREATE INDEX "candles_title_idx" ON "candles"("title");

-- CreateIndex
CREATE INDEX "follows_followeeId_idx" ON "follows"("followeeId");

-- CreateIndex
CREATE INDEX "notes_title_hidden_createdAt_idx" ON "notes"("title", "hidden", "createdAt");

-- CreateIndex
CREATE INDEX "notes_authorId_createdAt_idx" ON "notes"("authorId", "createdAt");

-- CreateIndex
CREATE INDEX "letters_recipientId_idx" ON "letters"("recipientId");

-- CreateIndex
CREATE INDEX "letters_deliveredAt_hidden_idx" ON "letters"("deliveredAt", "hidden");

-- CreateIndex
CREATE INDEX "reports_kind_targetId_idx" ON "reports"("kind", "targetId");

-- CreateIndex
CREATE UNIQUE INDEX "reports_reporterId_kind_targetId_key" ON "reports"("reporterId", "kind", "targetId");

-- AddForeignKey
ALTER TABLE "memories" ADD CONSTRAINT "memories_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cabinets" ADD CONSTRAINT "cabinets_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cabinet_items" ADD CONSTRAINT "cabinet_items_cabinetId_fkey" FOREIGN KEY ("cabinetId") REFERENCES "cabinets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candles" ADD CONSTRAINT "candles_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "follows" ADD CONSTRAINT "follows_followerId_fkey" FOREIGN KEY ("followerId") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "follows" ADD CONSTRAINT "follows_followeeId_fkey" FOREIGN KEY ("followeeId") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notes" ADD CONSTRAINT "notes_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "letters" ADD CONSTRAINT "letters_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "letters" ADD CONSTRAINT "letters_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reports" ADD CONSTRAINT "reports_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Lanthorn: lock every table away from Supabase's public REST API (anon and authenticated roles).
-- Row Level Security on, no policies: only the server (Prisma, connecting as the database owner) can reach these.
ALTER TABLE "profiles" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "memories" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "cabinets" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "cabinet_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "candles" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "follows" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "notes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "letters" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "reports" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "_prisma_migrations" ENABLE ROW LEVEL SECURITY;

-- Length and format checks at the database edge (the app validates too).
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_handle_format" CHECK ("handle" ~ '^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$');
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_rank_valid" CHECK ("rank" IN ('wanderer','scribe','acolyte','warden','keeper'));
ALTER TABLE "reports" ADD CONSTRAINT "reports_kind_valid" CHECK ("kind" IN ('note','cabinet','profile','letter'));
