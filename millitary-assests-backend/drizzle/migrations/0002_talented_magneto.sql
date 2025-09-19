ALTER TABLE "bases" DROP CONSTRAINT "bases_name_unique";--> statement-breakpoint
ALTER TABLE "bases" ALTER COLUMN "name" SET DATA TYPE varchar(255);--> statement-breakpoint
ALTER TABLE "bases" ALTER COLUMN "location" SET DATA TYPE varchar(255);--> statement-breakpoint
ALTER TABLE "bases" ALTER COLUMN "location" SET NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "bases_name_uq" ON "bases" USING btree ("name");