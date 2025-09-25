import type { AccountabilityEntry, InsertAccountabilityEntry } from "@shared/schema";

const STORAGE_KEY = "accountabilityEntries";

export interface LocalStorageEntry extends Omit<AccountabilityEntry, 'createdAt' | 'updatedAt'> {
  createdAt: string;
  updatedAt: string;
}

export class LocalStorageService {
  static getEntries(): LocalStorageEntry[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Failed to load entries from localStorage:", error);
      return [];
    }
  }

  static saveEntries(entries: LocalStorageEntry[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch (error) {
      console.error("Failed to save entries to localStorage:", error);
    }
  }

  static addEntry(entry: InsertAccountabilityEntry): LocalStorageEntry {
    const entries = this.getEntries();
    const newEntry: LocalStorageEntry = {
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
      ...entry,
      territory: entry.territory || null,
      notes: entry.notes || null,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    entries.unshift(newEntry);
    this.saveEntries(entries);
    return newEntry;
  }

  static updateEntry(id: string, updates: Partial<InsertAccountabilityEntry>): LocalStorageEntry | null {
    const entries = this.getEntries();
    const index = entries.findIndex(entry => entry.id === id);
    
    if (index === -1) return null;

    entries[index] = {
      ...entries[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    
    this.saveEntries(entries);
    return entries[index];
  }

  static deleteEntry(id: string): boolean {
    const entries = this.getEntries();
    const filteredEntries = entries.filter(entry => entry.id !== id);
    
    if (filteredEntries.length === entries.length) return false;
    
    this.saveEntries(filteredEntries);
    return true;
  }

  static exportToCSV(entries: LocalStorageEntry[]): string {
    if (entries.length === 0) return '';
    
    const headers = [
      'Date', 'Rep', 'Territory', 
      'Doors (Inspections)', 'Doors (Canvassing)', 'Flyers',
      'Referral Calls', 'Rehash Calls', 'Rehash Texts', 'Rehash Emails',
      'Commercial Calls', 'Commercial Texts', 'Commercial Emails',
      'Follow-ups', 'Videos Submitted', 'Pictures Submitted',
      'Jobs Sold', 'Notes'
    ];
    
    const rows = entries.map(entry => [
      entry.date,
      entry.rep,
      entry.territory || '',
      entry.doorsInspections,
      entry.doorsCanvassing,
      entry.flyers,
      entry.referralCalls,
      entry.rehashCalls,
      entry.rehashTexts,
      entry.rehashEmails,
      entry.commercialCalls,
      entry.commercialTexts,
      entry.commercialEmails,
      entry.followUps,
      entry.videosSubmitted,
      entry.picturesSubmitted,
      entry.soldJobs,
      (entry.notes || '').replace(/"/g, '""')
    ]);
    
    return [headers, ...rows].map(row => 
      row.map(field => `"${field}"`).join(',')
    ).join('\n');
  }

  static downloadCSV(content: string, filename: string): void {
    const blob = new Blob([content], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}
