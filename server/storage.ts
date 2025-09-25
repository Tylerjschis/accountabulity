import { 
  users,
  accountabilityEntries,
  leads,
  leadInteractions,
  csvImports,
  type User, 
  type UpsertUser, 
  type AccountabilityEntry, 
  type InsertAccountabilityEntry, 
  type UpdateAccountabilityEntry,
  type Lead,
  type InsertLead,
  type LeadInteraction,
  type InsertLeadInteraction,
  type CsvImport,
  type InsertCsvImport
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Accountability entries
  getAccountabilityEntries(userId?: string): Promise<AccountabilityEntry[]>;
  getAccountabilityEntry(id: string): Promise<AccountabilityEntry | undefined>;
  createAccountabilityEntry(entry: InsertAccountabilityEntry): Promise<AccountabilityEntry>;
  updateAccountabilityEntry(id: string, entry: UpdateAccountabilityEntry): Promise<AccountabilityEntry | undefined>;
  deleteAccountabilityEntry(id: string): Promise<boolean>;
  
  // Lead management
  getLeads(userId: string): Promise<Lead[]>;
  getLead(id: string): Promise<Lead | undefined>;
  createLead(lead: InsertLead): Promise<Lead>;
  updateLead(id: string, lead: Partial<InsertLead>): Promise<Lead | undefined>;
  deleteLead(id: string): Promise<boolean>;
  bulkCreateLeads(leads: InsertLead[]): Promise<Lead[]>;
  
  // Lead interactions
  getLeadInteractions(leadId: string): Promise<LeadInteraction[]>;
  createLeadInteraction(interaction: InsertLeadInteraction): Promise<LeadInteraction>;
  
  // CSV imports
  getCsvImports(userId: string): Promise<CsvImport[]>;
  createCsvImport(csvImport: InsertCsvImport): Promise<CsvImport>;
  updateCsvImport(id: string, updates: Partial<InsertCsvImport>): Promise<CsvImport | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Accountability entries
  async getAccountabilityEntries(userId?: string): Promise<AccountabilityEntry[]> {
    if (userId) {
      return await db
        .select()
        .from(accountabilityEntries)
        .where(eq(accountabilityEntries.userId, userId))
        .orderBy(desc(accountabilityEntries.createdAt));
    }
    return await db
      .select()
      .from(accountabilityEntries)
      .orderBy(desc(accountabilityEntries.createdAt));
  }

  async getAccountabilityEntry(id: string): Promise<AccountabilityEntry | undefined> {
    const [entry] = await db
      .select()
      .from(accountabilityEntries)
      .where(eq(accountabilityEntries.id, id));
    return entry;
  }

  async createAccountabilityEntry(entry: InsertAccountabilityEntry): Promise<AccountabilityEntry> {
    const [created] = await db
      .insert(accountabilityEntries)
      .values(entry)
      .returning();
    return created;
  }

  async updateAccountabilityEntry(id: string, entry: UpdateAccountabilityEntry): Promise<AccountabilityEntry | undefined> {
    const [updated] = await db
      .update(accountabilityEntries)
      .set({ ...entry, updatedAt: new Date() })
      .where(eq(accountabilityEntries.id, id))
      .returning();
    return updated;
  }

  async deleteAccountabilityEntry(id: string): Promise<boolean> {
    const result = await db
      .delete(accountabilityEntries)
      .where(eq(accountabilityEntries.id, id));
    return result.rowCount > 0;
  }

  // Lead management
  async getLeads(userId: string): Promise<Lead[]> {
    return await db
      .select()
      .from(leads)
      .where(eq(leads.userId, userId))
      .orderBy(desc(leads.createdAt));
  }

  async getLead(id: string): Promise<Lead | undefined> {
    const [lead] = await db
      .select()
      .from(leads)
      .where(eq(leads.id, id));
    return lead;
  }

  async createLead(lead: InsertLead): Promise<Lead> {
    const [created] = await db
      .insert(leads)
      .values(lead)
      .returning();
    return created;
  }

  async updateLead(id: string, lead: Partial<InsertLead>): Promise<Lead | undefined> {
    const [updated] = await db
      .update(leads)
      .set({ ...lead, updatedAt: new Date() })
      .where(eq(leads.id, id))
      .returning();
    return updated;
  }

  async deleteLead(id: string): Promise<boolean> {
    const result = await db
      .delete(leads)
      .where(eq(leads.id, id));
    return result.rowCount > 0;
  }

  async bulkCreateLeads(leadsData: InsertLead[]): Promise<Lead[]> {
    if (leadsData.length === 0) return [];
    return await db
      .insert(leads)
      .values(leadsData)
      .returning();
  }

  // Lead interactions
  async getLeadInteractions(leadId: string): Promise<LeadInteraction[]> {
    return await db
      .select()
      .from(leadInteractions)
      .where(eq(leadInteractions.leadId, leadId))
      .orderBy(desc(leadInteractions.createdAt));
  }

  async createLeadInteraction(interaction: InsertLeadInteraction): Promise<LeadInteraction> {
    const [created] = await db
      .insert(leadInteractions)
      .values(interaction)
      .returning();
    return created;
  }

  // CSV imports
  async getCsvImports(userId: string): Promise<CsvImport[]> {
    return await db
      .select()
      .from(csvImports)
      .where(eq(csvImports.userId, userId))
      .orderBy(desc(csvImports.createdAt));
  }

  async createCsvImport(csvImport: InsertCsvImport): Promise<CsvImport> {
    const [created] = await db
      .insert(csvImports)
      .values(csvImport)
      .returning();
    return created;
  }

  async updateCsvImport(id: string, updates: Partial<InsertCsvImport>): Promise<CsvImport | undefined> {
    const [updated] = await db
      .update(csvImports)
      .set(updates)
      .where(eq(csvImports.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();