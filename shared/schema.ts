import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const accountabilityEntries = pgTable("accountability_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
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
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertAccountabilityEntrySchema = createInsertSchema(accountabilityEntries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  rep: z.string().min(1, "Rep name is required"),
  date: z.string().min(1, "Date is required"),
});

export const updateAccountabilityEntrySchema = insertAccountabilityEntrySchema.partial();

export type InsertAccountabilityEntry = z.infer<typeof insertAccountabilityEntrySchema>;
export type UpdateAccountabilityEntry = z.infer<typeof updateAccountabilityEntrySchema>;
export type AccountabilityEntry = typeof accountabilityEntries.$inferSelect;

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
