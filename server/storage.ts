import { 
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
import { randomUUID } from "crypto";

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

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private accountabilityEntries: Map<string, AccountabilityEntry>;
  private leads: Map<string, Lead>;
  private leadInteractions: Map<string, LeadInteraction>;
  private csvImports: Map<string, CsvImport>;

  constructor() {
    this.users = new Map();
    this.accountabilityEntries = new Map();
    this.leads = new Map();
    this.leadInteractions = new Map();
    this.csvImports = new Map();
  }

  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existing = this.users.get(userData.id!);
    const now = new Date();
    
    const user: User = {
      id: userData.id!,
      email: userData.email || null,
      firstName: userData.firstName || null,
      lastName: userData.lastName || null,
      profileImageUrl: userData.profileImageUrl || null,
      territory: userData.territory || existing?.territory || null,
      isActive: userData.isActive ?? existing?.isActive ?? true,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    
    this.users.set(user.id, user);
    return user;
  }

  // Accountability entries
  async getAccountabilityEntries(userId?: string): Promise<AccountabilityEntry[]> {
    let entries = Array.from(this.accountabilityEntries.values());
    
    if (userId) {
      entries = entries.filter(entry => entry.userId === userId);
    }
    
    return entries.sort(
      (a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getAccountabilityEntry(id: string): Promise<AccountabilityEntry | undefined> {
    return this.accountabilityEntries.get(id);
  }

  async createAccountabilityEntry(insertEntry: InsertAccountabilityEntry): Promise<AccountabilityEntry> {
    const id = randomUUID();
    const now = new Date();
    const entry: AccountabilityEntry = {
      doorsInspections: 0,
      doorsCanvassing: 0,
      flyers: 0,
      referralCalls: 0,
      rehashCalls: 0,
      rehashTexts: 0,
      rehashEmails: 0,
      commercialCalls: 0,
      commercialTexts: 0,
      commercialEmails: 0,
      followUps: 0,
      videosSubmitted: 0,
      picturesSubmitted: 0,
      soldJobs: 0,
      ...insertEntry,
      territory: insertEntry.territory || null,
      notes: insertEntry.notes || null,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.accountabilityEntries.set(id, entry);
    return entry;
  }

  async updateAccountabilityEntry(id: string, updateEntry: UpdateAccountabilityEntry): Promise<AccountabilityEntry | undefined> {
    const existing = this.accountabilityEntries.get(id);
    if (!existing) return undefined;

    const updated: AccountabilityEntry = {
      ...existing,
      ...updateEntry,
      updatedAt: new Date(),
    };
    this.accountabilityEntries.set(id, updated);
    return updated;
  }

  async deleteAccountabilityEntry(id: string): Promise<boolean> {
    return this.accountabilityEntries.delete(id);
  }

  // Lead management
  async getLeads(userId: string): Promise<Lead[]> {
    return Array.from(this.leads.values())
      .filter(lead => lead.userId === userId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async getLead(id: string): Promise<Lead | undefined> {
    return this.leads.get(id);
  }

  async createLead(insertLead: InsertLead): Promise<Lead> {
    const id = randomUUID();
    const now = new Date();
    const lead: Lead = {
      ...insertLead,
      email: insertLead.email || null,
      phone: insertLead.phone || null,
      address: insertLead.address || null,
      city: insertLead.city || null,
      state: insertLead.state || null,
      zipCode: insertLead.zipCode || null,
      company: insertLead.company || null,
      notes: insertLead.notes || null,
      source: insertLead.source || null,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.leads.set(id, lead);
    return lead;
  }

  async updateLead(id: string, updateLead: Partial<InsertLead>): Promise<Lead | undefined> {
    const existing = this.leads.get(id);
    if (!existing) return undefined;

    const updated: Lead = {
      ...existing,
      ...updateLead,
      updatedAt: new Date(),
    };
    this.leads.set(id, updated);
    return updated;
  }

  async deleteLead(id: string): Promise<boolean> {
    return this.leads.delete(id);
  }

  async bulkCreateLeads(leads: InsertLead[]): Promise<Lead[]> {
    const createdLeads: Lead[] = [];
    for (const leadData of leads) {
      const lead = await this.createLead(leadData);
      createdLeads.push(lead);
    }
    return createdLeads;
  }

  // Lead interactions
  async getLeadInteractions(leadId: string): Promise<LeadInteraction[]> {
    return Array.from(this.leadInteractions.values())
      .filter(interaction => interaction.leadId === leadId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async createLeadInteraction(insertInteraction: InsertLeadInteraction): Promise<LeadInteraction> {
    const id = randomUUID();
    const now = new Date();
    const interaction: LeadInteraction = {
      ...insertInteraction,
      notes: insertInteraction.notes || null,
      outcome: insertInteraction.outcome || null,
      scheduledAt: insertInteraction.scheduledAt || null,
      completedAt: insertInteraction.completedAt || null,
      id,
      createdAt: now,
    };
    this.leadInteractions.set(id, interaction);
    return interaction;
  }

  // CSV imports
  async getCsvImports(userId: string): Promise<CsvImport[]> {
    return Array.from(this.csvImports.values())
      .filter(csvImport => csvImport.userId === userId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async createCsvImport(insertCsvImport: InsertCsvImport): Promise<CsvImport> {
    const id = randomUUID();
    const now = new Date();
    const csvImport: CsvImport = {
      ...insertCsvImport,
      status: insertCsvImport.status || "processing",
      id,
      createdAt: now,
    };
    this.csvImports.set(id, csvImport);
    return csvImport;
  }

  async updateCsvImport(id: string, updates: Partial<InsertCsvImport>): Promise<CsvImport | undefined> {
    const existing = this.csvImports.get(id);
    if (!existing) return undefined;

    const updated: CsvImport = {
      ...existing,
      ...updates,
    };
    this.csvImports.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
