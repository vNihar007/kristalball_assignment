CREATE TYPE "public"."assignment_status" AS ENUM('ASSIGNED', 'RETURNED', 'LOST', 'DAMAGED');--> statement-breakpoint
CREATE TYPE "public"."tx_kind" AS ENUM('OPENING', 'PURCHASE', 'TRANSFER_OUT', 'TRANSFER_IN', 'ASSIGN', 'RETURN', 'EXPEND', 'ADJUST');--> statement-breakpoint
CREATE TYPE "public"."tx_status" AS ENUM('IN_TRANSIT', 'DELIVERED');--> statement-breakpoint
CREATE TABLE "assignments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"personnel_id" uuid NOT NULL,
	"equipment_id" uuid NOT NULL,
	"qty" integer NOT NULL,
	"assigned_at" timestamp NOT NULL,
	"returned_at" timestamp,
	"status" "assignment_status" DEFAULT 'ASSIGNED' NOT NULL,
	"assign_tx_id" uuid NOT NULL,
	"return_tx_id" uuid,
	CONSTRAINT "assignments_assign_tx_id_unique" UNIQUE("assign_tx_id"),
	CONSTRAINT "assignments_return_tx_id_unique" UNIQUE("return_tx_id")
);
--> statement-breakpoint
CREATE TABLE "bases" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"location" text,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "bases_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "expenditures" (
	"tx_id" uuid PRIMARY KEY NOT NULL,
	"personnel_id" uuid,
	"note" text
);
--> statement-breakpoint
CREATE TABLE "personnel" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"service_no" varchar(64) NOT NULL,
	"name" text NOT NULL,
	"rank" text,
	"base_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "personnel_service_no_unique" UNIQUE("service_no")
);
--> statement-breakpoint
CREATE TABLE "purchases" (
	"tx_id" uuid PRIMARY KEY NOT NULL,
	"supplier" text,
	"document_no" text
);
--> statement-breakpoint
CREATE TABLE "transactions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ts" timestamp NOT NULL,
	"actor_user_id" uuid NOT NULL,
	"base_id" uuid NOT NULL,
	"equipment_id" uuid NOT NULL,
	"kind" "tx_kind" NOT NULL,
	"qty" integer NOT NULL,
	"related_tx_id" uuid,
	"status" "tx_status",
	"meta" jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "transfers" (
	"tx_id" uuid PRIMARY KEY NOT NULL,
	"from_base_id" uuid NOT NULL,
	"to_base_id" uuid NOT NULL
);
--> statement-breakpoint
ALTER TABLE "equipment" ALTER COLUMN "name" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "equipment" ADD COLUMN "code" varchar(64) NOT NULL;--> statement-breakpoint
ALTER TABLE "equipment" ADD COLUMN "equipment_type" varchar(32) NOT NULL;--> statement-breakpoint
ALTER TABLE "equipment" ADD COLUMN "is_consumable" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "equipment" ADD COLUMN "serial_tracked" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "password_hash" text NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "base_id" uuid;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "roles_csv" text NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "is_active" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "equipment" DROP COLUMN "type";--> statement-breakpoint
ALTER TABLE "equipment" DROP COLUMN "quantity";--> statement-breakpoint
ALTER TABLE "equipment" DROP COLUMN "location";--> statement-breakpoint
ALTER TABLE "equipment" DROP COLUMN "status";--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "name";--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "role";--> statement-breakpoint
ALTER TABLE "equipment" ADD CONSTRAINT "equipment_code_unique" UNIQUE("code");