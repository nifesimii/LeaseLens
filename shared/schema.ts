import { pgTable, text, serial, integer, decimal, timestamp, boolean, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const leaseDocuments = pgTable("lease_documents", {
  id: serial("id").primaryKey(),
  filename: text("filename").notNull(),
  documentType: text("document_type").notNull(), // Commercial Lease Agreement, Deed of Lease, Deed of Sub-Lease
  uploadDate: timestamp("upload_date").defaultNow(),
  processingStatus: text("processing_status").default("pending"), // pending, processing, completed, failed
  ocrData: json("ocr_data"),
  extractedTerms: json("extracted_terms"),
});

export const leases = pgTable("leases", {
  id: serial("id").primaryKey(),
  documentId: integer("document_id").references(() => leaseDocuments.id),
  propertyName: text("property_name").notNull(),
  location: text("location").notNull(),
  lessor: text("lessor").notNull(),
  lessee: text("lessee").notNull(),
  leaseType: text("lease_type").notNull(),
  commencementDate: timestamp("commencement_date").notNull(),
  terminationDate: timestamp("termination_date").notNull(),
  leaseTerm: integer("lease_term").notNull(), // in months
  monthlyRent: decimal("monthly_rent", { precision: 15, scale: 2 }).notNull(),
  incrementalBorrowingRate: decimal("incremental_borrowing_rate", { precision: 5, scale: 4 }).notNull(),
  leaseExtensionOptions: json("lease_extension_options"),
  initialDirectCosts: decimal("initial_direct_costs", { precision: 15, scale: 2 }).default("0"),
  prepaidRent: decimal("prepaid_rent", { precision: 15, scale: 2 }).default("0"),
  status: text("status").default("active"), // active, terminated, pending, expiring_soon
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const leaseCalculations = pgTable("lease_calculations", {
  id: serial("id").primaryKey(),
  leaseId: integer("lease_id").references(() => leases.id),
  leaseLiability: decimal("lease_liability", { precision: 15, scale: 2 }).notNull(),
  rouAsset: decimal("rou_asset", { precision: 15, scale: 2 }).notNull(),
  presentValueOfPayments: decimal("present_value_of_payments", { precision: 15, scale: 2 }).notNull(),
  calculationDate: timestamp("calculation_date").defaultNow(),
  ifrsCompliant: boolean("ifrs_compliant").default(true),
  calculationDetails: json("calculation_details"),
});

export const insertLeaseDocumentSchema = createInsertSchema(leaseDocuments).pick({
  filename: true,
  documentType: true,
  processingStatus: true,
  ocrData: true,
  extractedTerms: true,
});

export const insertLeaseSchema = createInsertSchema(leases).pick({
  documentId: true,
  propertyName: true,
  location: true,
  lessor: true,
  lessee: true,
  leaseType: true,
  commencementDate: true,
  terminationDate: true,
  leaseTerm: true,
  monthlyRent: true,
  incrementalBorrowingRate: true,
  leaseExtensionOptions: true,
  initialDirectCosts: true,
  prepaidRent: true,
  status: true,
});

export const insertLeaseCalculationSchema = createInsertSchema(leaseCalculations).pick({
  leaseId: true,
  leaseLiability: true,
  rouAsset: true,
  presentValueOfPayments: true,
  ifrsCompliant: true,
  calculationDetails: true,
});

export type InsertLeaseDocument = z.infer<typeof insertLeaseDocumentSchema>;
export type InsertLease = z.infer<typeof insertLeaseSchema>;
export type InsertLeaseCalculation = z.infer<typeof insertLeaseCalculationSchema>;

export type LeaseDocument = typeof leaseDocuments.$inferSelect;
export type Lease = typeof leases.$inferSelect;
export type LeaseCalculation = typeof leaseCalculations.$inferSelect;
