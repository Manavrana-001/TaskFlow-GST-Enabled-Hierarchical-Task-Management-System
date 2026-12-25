ALTER TABLE "companies" ALTER COLUMN "gstin" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "legal_name" varchar(255);--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "trade_name" varchar(255);--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "gst_status" varchar(50);--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "taxpayer_type" varchar(50);--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "business_constitution" varchar(100);--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "registration_date" date;--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "cancellation_date" date;--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "state_code" varchar(2);--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "state_jurisdiction" varchar(150);--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "address" text;--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "pincode" varchar(6);--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "address_details" jsonb;--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "additional_addresses" jsonb;--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "nature_of_business" jsonb;--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "block_status" varchar(30);--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "einvoice_status" varchar(10);--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "gst_verified" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "gst_verified_at" timestamp;--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "gst_verification_provider" varchar(50);--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "gst_profile_complete" boolean DEFAULT false;