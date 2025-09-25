import { type User, type InsertUser, type AccountabilityEntry, type InsertAccountabilityEntry, type UpdateAccountabilityEntry } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Accountability entries
  getAccountabilityEntries(): Promise<AccountabilityEntry[]>;
  getAccountabilityEntry(id: string): Promise<AccountabilityEntry | undefined>;
  createAccountabilityEntry(entry: InsertAccountabilityEntry): Promise<AccountabilityEntry>;
  updateAccountabilityEntry(id: string, entry: UpdateAccountabilityEntry): Promise<AccountabilityEntry | undefined>;
  deleteAccountabilityEntry(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private accountabilityEntries: Map<string, AccountabilityEntry>;

  constructor() {
    this.users = new Map();
    this.accountabilityEntries = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getAccountabilityEntries(): Promise<AccountabilityEntry[]> {
    return Array.from(this.accountabilityEntries.values()).sort(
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
}

export const storage = new MemStorage();
