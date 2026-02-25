/*
  Warnings:

  - The values [surat_masuk,surat_keluar,notulensi] on the enum `DocType` will be removed. If these variants are still used in the database, this will fail.
  - The values [iuran,sewa_alat] on the enum `FinancialCategory` will be removed. If these variants are still used in the database, this will fail.
  - The values [requested,borrowed] on the enum `LoanStatus` will be removed. If these variants are still used in the database, this will fail.
  - The values [expired] on the enum `PermitStatus` will be removed. If these variants are still used in the database, this will fail.
  - The values [tugas,pribadi,darurat] on the enum `PermitType` will be removed. If these variants are still used in the database, this will fail.
  - The values [approved_division,approved_platform] on the enum `TaskStatus` will be removed. If these variants are still used in the database, this will fail.
  - The values [ringan,sedang,berat] on the enum `ViolationType` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `behavior_score` on the `daily_monitoring` table. All the data in the column will be lost.
  - You are about to drop the column `checker_id` on the `daily_monitoring` table. All the data in the column will be lost.
  - You are about to drop the column `hafalan_progress` on the `daily_monitoring` table. All the data in the column will be lost.
  - You are about to drop the column `ngaji_status` on the `daily_monitoring` table. All the data in the column will be lost.
  - You are about to drop the column `note` on the `daily_monitoring` table. All the data in the column will be lost.
  - You are about to drop the column `user_id` on the `daily_monitoring` table. All the data in the column will be lost.
  - You are about to drop the column `task_id` on the `point_logs` table. All the data in the column will be lost.
  - You are about to drop the column `user_id` on the `tasks` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[code]` on the table `assets` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[date,time,room_id]` on the table `daily_monitoring` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[nim]` on the table `users` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `purpose` to the `asset_loans` table without a default value. This is not possible if the table is not empty.
  - Added the required column `code` to the `assets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `date` to the `daily_monitoring` table without a default value. This is not possible if the table is not empty.
  - Added the required column `recorded_by` to the `daily_monitoring` table without a default value. This is not possible if the table is not empty.
  - Added the required column `room_id` to the `daily_monitoring` table without a default value. This is not possible if the table is not empty.
  - Added the required column `time` to the `daily_monitoring` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `daily_monitoring` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `disiplin_reports` table without a default value. This is not possible if the table is not empty.
  - Added the required column `file_size` to the `documents` table without a default value. This is not possible if the table is not empty.
  - Added the required column `file_type` to the `documents` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `documents` table without a default value. This is not possible if the table is not empty.
  - Added the required column `date` to the `financial_logs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `financial_logs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `join_date` to the `users` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nim` to the `users` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "PlatformType" AS ENUM ('youtube', 'instagram', 'tiktok', 'website', 'podcast', 'other');

-- CreateEnum
CREATE TYPE "RoomStatus" AS ENUM ('available', 'occupied', 'maintenance');

-- CreateEnum
CREATE TYPE "TaskType" AS ENUM ('regular', 'project', 'event', 'training');

-- CreateEnum
CREATE TYPE "TaskPriority" AS ENUM ('low', 'medium', 'high', 'urgent');

-- CreateEnum
CREATE TYPE "PointType" AS ENUM ('earned', 'deducted', 'adjusted', 'bonus');

-- CreateEnum
CREATE TYPE "PointSource" AS ENUM ('task', 'monitoring', 'disiplin', 'manual');

-- CreateEnum
CREATE TYPE "MonitoringTime" AS ENUM ('morning', 'afternoon', 'evening', 'night');

-- CreateEnum
CREATE TYPE "MonitoringStatus" AS ENUM ('present', 'absent', 'late', 'permission', 'sick');

-- CreateEnum
CREATE TYPE "SPStatus" AS ENUM ('active', 'expired', 'revoked');

-- CreateEnum
CREATE TYPE "AssetCategory" AS ENUM ('electronics', 'furniture', 'equipment', 'vehicle', 'other');

-- CreateEnum
CREATE TYPE "AssetStatus" AS ENUM ('available', 'in_use', 'maintenance', 'damaged', 'lost');

-- CreateEnum
CREATE TYPE "AssetCondition" AS ENUM ('new', 'good', 'fair', 'poor');

-- CreateEnum
CREATE TYPE "FinancialStatus" AS ENUM ('pending', 'approved', 'rejected');

-- CreateEnum
CREATE TYPE "DocStatus" AS ENUM ('draft', 'pending_review', 'approved', 'rejected', 'archived');

-- AlterEnum
BEGIN;
CREATE TYPE "DocType_new" AS ENUM ('proposal', 'laporan', 'surat', 'proposal_acara', 'lainnya');
ALTER TABLE "documents" ALTER COLUMN "type" TYPE "DocType_new" USING ("type"::text::"DocType_new");
ALTER TYPE "DocType" RENAME TO "DocType_old";
ALTER TYPE "DocType_new" RENAME TO "DocType";
DROP TYPE "DocType_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "FinancialCategory_new" AS ENUM ('kas_bulanan', 'kas_tambahan', 'operasional', 'peralatan', 'acara', 'lainnya');
ALTER TABLE "financial_logs" ALTER COLUMN "category" TYPE "FinancialCategory_new" USING ("category"::text::"FinancialCategory_new");
ALTER TYPE "FinancialCategory" RENAME TO "FinancialCategory_old";
ALTER TYPE "FinancialCategory_new" RENAME TO "FinancialCategory";
DROP TYPE "FinancialCategory_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "LoanStatus_new" AS ENUM ('pending', 'approved', 'rejected', 'active', 'returned', 'overdue');
ALTER TABLE "asset_loans" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "asset_loans" ALTER COLUMN "status" TYPE "LoanStatus_new" USING ("status"::text::"LoanStatus_new");
ALTER TYPE "LoanStatus" RENAME TO "LoanStatus_old";
ALTER TYPE "LoanStatus_new" RENAME TO "LoanStatus";
DROP TYPE "LoanStatus_old";
ALTER TABLE "asset_loans" ALTER COLUMN "status" SET DEFAULT 'pending';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "PermitStatus_new" AS ENUM ('pending', 'approved', 'rejected', 'active', 'completed', 'cancelled');
ALTER TABLE "night_permits" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "night_permits" ALTER COLUMN "status" TYPE "PermitStatus_new" USING ("status"::text::"PermitStatus_new");
ALTER TYPE "PermitStatus" RENAME TO "PermitStatus_old";
ALTER TYPE "PermitStatus_new" RENAME TO "PermitStatus";
DROP TYPE "PermitStatus_old";
ALTER TABLE "night_permits" ALTER COLUMN "status" SET DEFAULT 'pending';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "PermitType_new" AS ENUM ('night_permit', 'overnight', 'weekend', 'special');
ALTER TABLE "night_permits" ALTER COLUMN "permit_type" TYPE "PermitType_new" USING ("permit_type"::text::"PermitType_new");
ALTER TYPE "PermitType" RENAME TO "PermitType_old";
ALTER TYPE "PermitType_new" RENAME TO "PermitType";
DROP TYPE "PermitType_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "TaskStatus_new" AS ENUM ('pending', 'in_progress', 'submitted', 'approved', 'rejected');
ALTER TABLE "tasks" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "tasks" ALTER COLUMN "status" TYPE "TaskStatus_new" USING ("status"::text::"TaskStatus_new");
ALTER TYPE "TaskStatus" RENAME TO "TaskStatus_old";
ALTER TYPE "TaskStatus_new" RENAME TO "TaskStatus";
DROP TYPE "TaskStatus_old";
ALTER TABLE "tasks" ALTER COLUMN "status" SET DEFAULT 'pending';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "ViolationType_new" AS ENUM ('late', 'absent', 'violation', 'other');
ALTER TABLE "disiplin_reports" ALTER COLUMN "violation_type" TYPE "ViolationType_new" USING ("violation_type"::text::"ViolationType_new");
ALTER TYPE "ViolationType" RENAME TO "ViolationType_old";
ALTER TYPE "ViolationType_new" RENAME TO "ViolationType";
DROP TYPE "ViolationType_old";
COMMIT;

-- DropForeignKey
ALTER TABLE "daily_monitoring" DROP CONSTRAINT "daily_monitoring_checker_id_fkey";

-- DropForeignKey
ALTER TABLE "daily_monitoring" DROP CONSTRAINT "daily_monitoring_user_id_fkey";

-- DropForeignKey
ALTER TABLE "tasks" DROP CONSTRAINT "tasks_user_id_fkey";

-- DropIndex
DROP INDEX "daily_monitoring_user_id_created_at_key";

-- AlterTable
ALTER TABLE "asset_loans" ADD COLUMN     "purpose" TEXT NOT NULL,
ADD COLUMN     "quantity" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "rejection_reason" TEXT,
ALTER COLUMN "status" SET DEFAULT 'pending';

-- AlterTable
ALTER TABLE "assets" ADD COLUMN     "category" "AssetCategory" NOT NULL DEFAULT 'other',
ADD COLUMN     "code" TEXT NOT NULL,
ADD COLUMN     "condition" "AssetCondition" NOT NULL DEFAULT 'good',
ADD COLUMN     "current_value" DECIMAL(15,2),
ADD COLUMN     "image" TEXT,
ADD COLUMN     "location" TEXT,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "purchase_date" TIMESTAMP(3),
ADD COLUMN     "purchase_price" DECIMAL(15,2),
ADD COLUMN     "status" "AssetStatus" NOT NULL DEFAULT 'available';

-- AlterTable
ALTER TABLE "daily_monitoring" DROP COLUMN "behavior_score",
DROP COLUMN "checker_id",
DROP COLUMN "hafalan_progress",
DROP COLUMN "ngaji_status",
DROP COLUMN "note",
DROP COLUMN "user_id",
ADD COLUMN     "date" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "recorded_by" INTEGER NOT NULL,
ADD COLUMN     "room_id" INTEGER NOT NULL,
ADD COLUMN     "time" "MonitoringTime" NOT NULL,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "disiplin_reports" ADD COLUMN     "notes" TEXT,
ADD COLUMN     "status" "SPStatus" NOT NULL DEFAULT 'active',
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "valid_until" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "divisions" ADD COLUMN     "color" TEXT NOT NULL DEFAULT '#6B7280',
ADD COLUMN     "description" TEXT,
ADD COLUMN     "icon" TEXT,
ADD COLUMN     "is_active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "order" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "documents" ADD COLUMN     "description" TEXT,
ADD COLUMN     "file_size" INTEGER NOT NULL,
ADD COLUMN     "file_type" TEXT NOT NULL,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "reviewed_at" TIMESTAMP(3),
ADD COLUMN     "reviewed_by" INTEGER,
ADD COLUMN     "status" "DocStatus" NOT NULL DEFAULT 'draft',
ADD COLUMN     "tags" JSONB,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "financial_logs" ADD COLUMN     "approved_by" INTEGER,
ADD COLUMN     "date" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "status" "FinancialStatus" NOT NULL DEFAULT 'pending',
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "night_permits" ADD COLUMN     "approved_at" TIMESTAMP(3),
ADD COLUMN     "emergency_contact" TEXT,
ADD COLUMN     "notes" TEXT;

-- AlterTable
ALTER TABLE "platforms" ADD COLUMN     "color" TEXT NOT NULL DEFAULT '#6B7280',
ADD COLUMN     "description" TEXT,
ADD COLUMN     "division_id" INTEGER,
ADD COLUMN     "icon" TEXT,
ADD COLUMN     "is_active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "type" "PlatformType" NOT NULL DEFAULT 'other',
ADD COLUMN     "url" TEXT;

-- AlterTable
ALTER TABLE "point_logs" DROP COLUMN "task_id",
ADD COLUMN     "created_by" INTEGER,
ADD COLUMN     "reference_id" INTEGER,
ADD COLUMN     "source" "PointSource",
ADD COLUMN     "type" "PointType";

-- AlterTable
ALTER TABLE "rooms" ADD COLUMN     "capacity" INTEGER NOT NULL DEFAULT 2,
ADD COLUMN     "facilities" JSONB,
ADD COLUMN     "floor" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "status" "RoomStatus" NOT NULL DEFAULT 'available';

-- AlterTable
ALTER TABLE "tasks" DROP COLUMN "user_id",
ADD COLUMN     "due_date" TIMESTAMP(3),
ADD COLUMN     "priority" "TaskPriority" NOT NULL DEFAULT 'medium',
ADD COLUMN     "type" "TaskType" NOT NULL DEFAULT 'regular';

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "join_date" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "nim" TEXT NOT NULL,
ADD COLUMN     "phone" TEXT,
ADD COLUMN     "profile_image" TEXT;

-- CreateTable
CREATE TABLE "task_assignments" (
    "taskId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "task_assignments_pkey" PRIMARY KEY ("taskId","userId")
);

-- CreateTable
CREATE TABLE "monitoring_records" (
    "id" SERIAL NOT NULL,
    "monitoring_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "status" "MonitoringStatus" NOT NULL DEFAULT 'present',
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "monitoring_records_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "monitoring_records_monitoring_id_user_id_key" ON "monitoring_records"("monitoring_id", "user_id");

-- CreateIndex
CREATE UNIQUE INDEX "assets_code_key" ON "assets"("code");

-- CreateIndex
CREATE UNIQUE INDEX "daily_monitoring_date_time_room_id_key" ON "daily_monitoring"("date", "time", "room_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_nim_key" ON "users"("nim");

-- AddForeignKey
ALTER TABLE "platforms" ADD CONSTRAINT "platforms_division_id_fkey" FOREIGN KEY ("division_id") REFERENCES "divisions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_assignments" ADD CONSTRAINT "task_assignments_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_assignments" ADD CONSTRAINT "task_assignments_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_monitoring" ADD CONSTRAINT "daily_monitoring_room_id_fkey" FOREIGN KEY ("room_id") REFERENCES "rooms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_monitoring" ADD CONSTRAINT "daily_monitoring_recorded_by_fkey" FOREIGN KEY ("recorded_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "monitoring_records" ADD CONSTRAINT "monitoring_records_monitoring_id_fkey" FOREIGN KEY ("monitoring_id") REFERENCES "daily_monitoring"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "monitoring_records" ADD CONSTRAINT "monitoring_records_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "financial_logs" ADD CONSTRAINT "financial_logs_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
