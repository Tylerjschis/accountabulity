import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertAccountabilityEntrySchema, 
  updateAccountabilityEntrySchema,
  insertLeadSchema,
  insertLeadInteractionSchema,
  insertCsvImportSchema
} from "@shared/schema";
import { fromError } from "zod-validation-error";
import multer from "multer";
import Papa from "papaparse";

// Setup multer for file uploads
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes  
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  // Get accountability entries for current user
  app.get("/api/accountability-entries", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const entries = await storage.getAccountabilityEntries(userId);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch entries" });
    }
  });

  // Get a specific accountability entry
  app.get("/api/accountability-entries/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const entry = await storage.getAccountabilityEntry(req.params.id);
      if (!entry) {
        return res.status(404).json({ message: "Entry not found" });
      }
      // Verify user owns this entry
      if (entry.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      res.json(entry);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch entry" });
    }
  });

  // Create a new accountability entry
  app.post("/api/accountability-entries", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      const entryData = {
        ...req.body,
        userId,
        rep: user?.firstName && user?.lastName 
          ? `${user.firstName} ${user.lastName}` 
          : user?.email || 'Unknown Rep'
      };
      
      const result = insertAccountabilityEntrySchema.safeParse(entryData);
      if (!result.success) {
        return res.status(400).json({ 
          message: fromError(result.error).toString() 
        });
      }

      const entry = await storage.createAccountabilityEntry(result.data);
      res.status(201).json(entry);
    } catch (error) {
      res.status(500).json({ message: "Failed to create entry" });
    }
  });

  // Update an accountability entry
  app.patch("/api/accountability-entries/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // First check if entry exists and user owns it
      const existingEntry = await storage.getAccountabilityEntry(req.params.id);
      if (!existingEntry) {
        return res.status(404).json({ message: "Entry not found" });
      }
      if (existingEntry.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      const result = updateAccountabilityEntrySchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: fromError(result.error).toString() 
        });
      }

      const entry = await storage.updateAccountabilityEntry(req.params.id, result.data);
      if (!entry) {
        return res.status(404).json({ message: "Entry not found" });
      }
      res.json(entry);
    } catch (error) {
      res.status(500).json({ message: "Failed to update entry" });
    }
  });

  // Delete an accountability entry
  app.delete("/api/accountability-entries/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // First check if entry exists and user owns it
      const existingEntry = await storage.getAccountabilityEntry(req.params.id);
      if (!existingEntry) {
        return res.status(404).json({ message: "Entry not found" });
      }
      if (existingEntry.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      const success = await storage.deleteAccountabilityEntry(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Entry not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete entry" });
    }
  });

  // Lead Management Routes
  
  // Get leads for current user
  app.get("/api/leads", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const leads = await storage.getLeads(userId);
      res.json(leads);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch leads" });
    }
  });

  // Get specific lead
  app.get("/api/leads/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const lead = await storage.getLead(req.params.id);
      if (!lead) {
        return res.status(404).json({ message: "Lead not found" });
      }
      // Verify user owns this lead
      if (lead.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      res.json(lead);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch lead" });
    }
  });

  // Create new lead
  app.post("/api/leads", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const leadData = { ...req.body, userId };
      
      const result = insertLeadSchema.safeParse(leadData);
      if (!result.success) {
        return res.status(400).json({ 
          message: fromError(result.error).toString() 
        });
      }

      const lead = await storage.createLead(result.data);
      res.status(201).json(lead);
    } catch (error) {
      res.status(500).json({ message: "Failed to create lead" });
    }
  });

  // Update lead
  app.patch("/api/leads/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // First check if lead exists and user owns it
      const existingLead = await storage.getLead(req.params.id);
      if (!existingLead) {
        return res.status(404).json({ message: "Lead not found" });
      }
      if (existingLead.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      const lead = await storage.updateLead(req.params.id, req.body);
      if (!lead) {
        return res.status(404).json({ message: "Lead not found" });
      }
      res.json(lead);
    } catch (error) {
      res.status(500).json({ message: "Failed to update lead" });
    }
  });

  // Delete lead
  app.delete("/api/leads/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // First check if lead exists and user owns it
      const existingLead = await storage.getLead(req.params.id);
      if (!existingLead) {
        return res.status(404).json({ message: "Lead not found" });
      }
      if (existingLead.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      const success = await storage.deleteLead(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Lead not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete lead" });
    }
  });

  // CSV Import Route
  app.post("/api/leads/import", isAuthenticated, upload.single('csv'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No CSV file provided" });
      }

      const userId = req.user.claims.sub;
      const csvText = req.file.buffer.toString('utf8');
      
      // Parse CSV
      const parseResult = Papa.parse(csvText, {
        header: true,
        skipEmptyLines: true,
        transformHeader: (header) => {
          // Map common CSV headers to our schema
          const headerMap: Record<string, string> = {
            'first name': 'firstName',
            'firstname': 'firstName',
            'last name': 'lastName', 
            'lastname': 'lastName',
            'email address': 'email',
            'phone number': 'phone',
            'company name': 'company',
            'zip code': 'zipCode',
            'zipcode': 'zipCode',
            'zip': 'zipCode'
          };
          return headerMap[header.toLowerCase()] || header.toLowerCase();
        }
      });

      if (parseResult.errors.length > 0) {
        return res.status(400).json({ 
          message: "CSV parsing error", 
          errors: parseResult.errors 
        });
      }

      // Create CSV import record
      const csvImport = await storage.createCsvImport({
        userId,
        filename: req.file.originalname,
        totalRows: parseResult.data.length,
        successfulRows: 0,
        errorRows: 0,
        status: "processing"
      });

      // Process leads
      const validLeads = [];
      const errors = [];

      for (let index = 0; index < parseResult.data.length; index++) {
        const row = parseResult.data[index] as any;
        try {
          const leadData = {
            userId,
            firstName: row.firstName || '',
            lastName: row.lastName || '',
            email: row.email || null,
            phone: row.phone || null,
            address: row.address || null,
            city: row.city || null,
            state: row.state || null,
            zipCode: row.zipCode || null,
            company: row.company || null,
            notes: row.notes || null,
            source: 'imported'
          };

          // Validate required fields
          if (!leadData.firstName && !leadData.lastName) {
            throw new Error("First name or last name required");
          }

          validLeads.push(leadData);
        } catch (error) {
          errors.push({ row: index + 1, error: (error as Error).message });
        }
      }

      // Bulk create leads
      const createdLeads = await storage.bulkCreateLeads(validLeads);

      // Update CSV import status
      await storage.updateCsvImport(csvImport.id, {
        successfulRows: createdLeads.length,
        errorRows: errors.length,
        status: "completed"
      });

      res.json({
        message: "Import completed",
        imported: createdLeads.length,
        errors: errors.length,
        errorDetails: errors
      });

    } catch (error) {
      res.status(500).json({ message: "Failed to import CSV" });
    }
  });

  // Get lead interactions
  app.get("/api/leads/:leadId/interactions", isAuthenticated, async (req, res) => {
    try {
      const interactions = await storage.getLeadInteractions(req.params.leadId);
      res.json(interactions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch lead interactions" });
    }
  });

  // Create lead interaction
  app.post("/api/leads/:leadId/interactions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const interactionData = {
        ...req.body,
        leadId: req.params.leadId,
        userId
      };

      const result = insertLeadInteractionSchema.safeParse(interactionData);
      if (!result.success) {
        return res.status(400).json({ 
          message: fromError(result.error).toString() 
        });
      }

      const interaction = await storage.createLeadInteraction(result.data);
      res.status(201).json(interaction);
    } catch (error) {
      res.status(500).json({ message: "Failed to create interaction" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
