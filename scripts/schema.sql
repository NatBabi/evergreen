-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
DO $$ BEGIN
    CREATE TYPE "StockStatus" AS ENUM ('in_stock', 'ask', 'seasonal', 'out');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "PreferredContact" AS ENUM ('call', 'telegram', 'whatsapp', 'sms', 'email');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "RequestStatus" AS ENUM ('new', 'contacted', 'confirmed', 'closed', 'spam');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "NotifyState" AS ENUM ('pending', 'sent', 'failed');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "OutboxKind" AS ENUM ('order_request', 'project_inquiry');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "NotificationChannel" AS ENUM ('telegram', 'email', 'whatsapp');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "AdminRole" AS ENUM ('owner', 'staff');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- CreateTable
CREATE TABLE IF NOT EXISTS "categories" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "name_en" TEXT NOT NULL,
    "name_am" TEXT,
    "sort" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "plants" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "name_en" TEXT NOT NULL,
    "name_am" TEXT,
    "botanical_name" TEXT,
    "category_id" INTEGER NOT NULL,
    "price_etb" DECIMAL(10,2),
    "stock_status" "StockStatus" NOT NULL DEFAULT 'ask',
    "size_note" TEXT,
    "light" TEXT,
    "water" TEXT,
    "difficulty" TEXT,
    "description_en" TEXT,
    "description_am" TEXT,
    "is_sample" BOOLEAN NOT NULL DEFAULT false,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "plants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "plant_variants" (
    "id" SERIAL NOT NULL,
    "plant_id" INTEGER NOT NULL,
    "name_en" TEXT NOT NULL,
    "name_am" TEXT,
    "height_range" TEXT,
    "price_etb" DECIMAL(10,2) NOT NULL,
    "stock_status" "StockStatus" NOT NULL DEFAULT 'in_stock',
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "plant_variants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "plant_images" (
    "id" SERIAL NOT NULL,
    "plant_id" INTEGER NOT NULL,
    "url" TEXT NOT NULL,
    "alt_en" TEXT,
    "alt_am" TEXT,
    "sort" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "plant_images_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "care_guides" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "title_en" TEXT NOT NULL,
    "title_am" TEXT,
    "body_en" TEXT NOT NULL,
    "body_am" TEXT,
    "topic" TEXT,
    "tiktok_url" TEXT,
    "reviewed" BOOLEAN NOT NULL DEFAULT false,
    "published" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "care_guides_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "plant_guides" (
    "plant_id" INTEGER NOT NULL,
    "guide_id" INTEGER NOT NULL,

    CONSTRAINT "plant_guides_pkey" PRIMARY KEY ("plant_id","guide_id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "order_requests" (
    "id" BIGSERIAL NOT NULL,
    "idempotency_key" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "delivery_address" TEXT,
    "preferred_contact" "PreferredContact" NOT NULL,
    "note" TEXT,
    "source" TEXT,
    "status" "RequestStatus" NOT NULL DEFAULT 'new',
    "notify_state" "NotifyState" NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "order_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "order_request_items" (
    "request_id" BIGINT NOT NULL,
    "plant_id" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,

    CONSTRAINT "order_request_items_pkey" PRIMARY KEY ("request_id","plant_id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "project_inquiries" (
    "id" BIGSERIAL NOT NULL,
    "idempotency_key" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "preferred_contact" "PreferredContact",
    "project_type" TEXT,
    "location" TEXT,
    "size_note" TEXT,
    "details" TEXT,
    "source" TEXT,
    "status" "RequestStatus" NOT NULL DEFAULT 'new',
    "notify_state" "NotifyState" NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_inquiries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "notification_outbox" (
    "id" BIGSERIAL NOT NULL,
    "kind" "OutboxKind" NOT NULL,
    "ref_id" BIGINT NOT NULL,
    "channel" "NotificationChannel" NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "state" "NotifyState" NOT NULL DEFAULT 'pending',
    "last_error" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_outbox_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "admin_users" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "AdminRole" NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "must_change_password" BOOLEAN NOT NULL DEFAULT true,
    "password_changed_at" TIMESTAMPTZ,
    "last_login_at" TIMESTAMPTZ,

    CONSTRAINT "admin_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "audit_log" (
    "id" BIGSERIAL NOT NULL,
    "admin_id" INTEGER,
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entity_id" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "daily_stats" (
    "day" DATE NOT NULL,
    "source" TEXT NOT NULL,
    "plant_id" INTEGER NOT NULL DEFAULT 0,
    "views" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "daily_stats_pkey" PRIMARY KEY ("day","source","plant_id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "categories_slug_key" ON "categories"("slug");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "plants_slug_key" ON "plants"("slug");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "plants_cat_pub" ON "plants"("category_id", "published");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "variants_plant_stock" ON "plant_variants"("plant_id", "stock_status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "plant_images_plant" ON "plant_images"("plant_id", "sort");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "care_guides_slug_key" ON "care_guides"("slug");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "order_requests_idempotency_key_key" ON "order_requests"("idempotency_key");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "order_requests_status_created" ON "order_requests"("status", "created_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "items_plant" ON "order_request_items"("plant_id");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "project_inquiries_idempotency_key_key" ON "project_inquiries"("idempotency_key");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "project_inquiries_status_created" ON "project_inquiries"("status", "created_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "outbox_state" ON "notification_outbox"("state", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "admin_users_email_key" ON "admin_users"("email");

-- Foreign Keys
DO $$ BEGIN
    ALTER TABLE "plants" ADD CONSTRAINT "plants_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    ALTER TABLE "plant_variants" ADD CONSTRAINT "plant_variants_plant_id_fkey" FOREIGN KEY ("plant_id") REFERENCES "plants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    ALTER TABLE "plant_images" ADD CONSTRAINT "plant_images_plant_id_fkey" FOREIGN KEY ("plant_id") REFERENCES "plants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    ALTER TABLE "plant_guides" ADD CONSTRAINT "plant_guides_plant_id_fkey" FOREIGN KEY ("plant_id") REFERENCES "plants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    ALTER TABLE "plant_guides" ADD CONSTRAINT "plant_guides_guide_id_fkey" FOREIGN KEY ("guide_id") REFERENCES "care_guides"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    ALTER TABLE "order_request_items" ADD CONSTRAINT "order_request_items_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "order_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    ALTER TABLE "order_request_items" ADD CONSTRAINT "order_request_items_plant_id_fkey" FOREIGN KEY ("plant_id") REFERENCES "plants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_admin_id_fkey" FOREIGN KEY ("admin_id") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;
