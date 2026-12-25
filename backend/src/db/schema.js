
import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  uniqueIndex,
  boolean,
  date,
  text,
  jsonb,
} from "drizzle-orm/pg-core";

export const companies = pgTable("companies", {
  id: uuid("id").defaultRandom().primaryKey(),

  // Business details
  name: varchar("name", { length: 255 }).notNull(),
  gstin: varchar("gstin", { length: 15 }).unique().notNull(),
  legalName: varchar("legal_name", { length: 255 }),
  tradeName: varchar("trade_name", { length: 255 }),
  gstStatus: varchar("gst_status", { length: 50 }),
  taxpayerType: varchar("taxpayer_type", { length: 50 }),
  businessConstitution: varchar("business_constitution", { length: 100 }),

  // Registration details
  registrationDate: date("registration_date"),
  cancellationDate: date("cancellation_date"),
  stateCode: varchar("state_code", { length: 2 }),
  stateJurisdiction: varchar("state_jurisdiction", { length: 150 }),

  // Address details
  address: text("address"),
  pincode: varchar("pincode", { length: 6 }),
  addressDetails: jsonb("address_details"),
  additionalAddresses: jsonb("additional_addresses"),

  // Business profile
  natureOfBusiness: jsonb("nature_of_business"),
  blockStatus: varchar("block_status", { length: 30 }),
  einvoiceStatus: varchar("einvoice_status", { length: 10 }),

  // Verification audit
  gstVerified: boolean("gst_verified").default(false).notNull(),
  gstVerifiedAt: timestamp("gst_verified_at"),
  gstVerificationProvider: varchar("gst_verification_provider", { length: 50 }),
  gstProfileComplete: boolean("gst_profile_complete").default(false),

  created_at: timestamp("created_at").defaultNow(),
});

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),

  companyId: uuid("company_id")
    .notNull()
    .references(() => companies.id, { onDelete: "cascade" }),

  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  password: varchar("password", { length: 255 }).notNull(),
  role: varchar("role", { length: 255 }).notNull(),

  managerId: uuid("manager_id"),
  isActive: boolean("is_active").notNull().default(true),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  uniqueIndex("company_email_unique").on(table.companyId, table.email),
]);
