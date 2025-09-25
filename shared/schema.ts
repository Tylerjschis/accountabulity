import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, index, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const accountabilityEntries = pgTable("accountability_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  date: text("date").notNull(),
  rep: text("rep").notNull(),
  territory: text("territory"),
  doorsInspections: integer("doors_inspections").notNull().default(0),
  doorsCanvassing: integer("doors_canvassing").notNull().default(0),
  flyers: integer("flyers").notNull().default(0),
  referralCalls: integer("referral_calls").notNull().default(0),
  rehashCalls: integer("rehash_calls").notNull().default(0),
  rehashTexts: integer("rehash_texts").notNull().default(0),
  rehashEmails: integer("rehash_emails").notNull().default(0),
  commercialCalls: integer("commercial_calls").notNull().default(0),
  commercialTexts: integer("commercial_texts").notNull().default(0),
  commercialEmails: integer("commercial_emails").notNull().default(0),
  followUps: integer("follow_ups").notNull().default(0),
  videosSubmitted: integer("videos_submitted").notNull().default(0),
  picturesSubmitted: integer("pictures_submitted").notNull().default(0),
  soldJobs: integer("sold_jobs").notNull().default(0),
  leadId: varchar("lead_id"), // Optional association with a lead
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertAccountabilityEntrySchema = createInsertSchema(accountabilityEntries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  userId: z.string().min(1, "User ID is required"),
  rep: z.string().min(1, "Rep name is required"),
  date: z.string().min(1, "Date is required"),
});

export const updateAccountabilityEntrySchema = insertAccountabilityEntrySchema.partial();

export type InsertAccountabilityEntry = z.infer<typeof insertAccountabilityEntrySchema>;
export type UpdateAccountabilityEntry = z.infer<typeof updateAccountabilityEntrySchema>;
export type AccountabilityEntry = typeof accountabilityEntries.$inferSelect;

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table compatible with Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  // Sales rep specific fields
  territory: text("territory"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Lead/Contact Management Schema
export const leads = pgTable("leads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(), // Associated sales rep
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email"),
  phone: text("phone"),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  zipCode: text("zip_code"),
  company: text("company"),
  notes: text("notes"),
  status: text("status").notNull().default("new"), // new, contacted, qualified, converted, lost
  source: text("source"), // imported, referral, canvassing, etc.
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Lead interaction tracking
export const leadInteractions = pgTable("lead_interactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  leadId: varchar("lead_id").notNull(),
  userId: varchar("user_id").notNull(),
  type: text("type").notNull(), // call, text, email, door_knock, meeting
  notes: text("notes"),
  outcome: text("outcome"), // contacted, no_answer, appointment_set, not_interested, etc.
  scheduledAt: timestamp("scheduled_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// CSV Import tracking
export const csvImports = pgTable("csv_imports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  filename: text("filename").notNull(),
  totalRows: integer("total_rows").notNull(),
  successfulRows: integer("successful_rows").notNull(),
  errorRows: integer("error_rows").notNull(),
  status: text("status").notNull().default("processing"), // processing, completed, failed
  createdAt: timestamp("created_at").defaultNow(),
});

// Schema types for Replit Auth compatibility
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Schema types for lead management
export const insertLeadSchema = createInsertSchema(leads).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertLeadInteractionSchema = createInsertSchema(leadInteractions).omit({
  id: true,
  createdAt: true,
});

export const insertCsvImportSchema = createInsertSchema(csvImports).omit({
  id: true,
  createdAt: true,
});

export type Lead = typeof leads.$inferSelect;
export type InsertLead = z.infer<typeof insertLeadSchema>;
export type LeadInteraction = typeof leadInteractions.$inferSelect;
export type InsertLeadInteraction = z.infer<typeof insertLeadInteractionSchema>;
export type CsvImport = typeof csvImports.$inferSelect;
export type InsertCsvImport = z.infer<typeof insertCsvImportSchema>;
