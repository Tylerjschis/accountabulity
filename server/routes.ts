import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertAccountabilityEntrySchema, updateAccountabilityEntrySchema } from "@shared/schema";
import { fromError } from "zod-validation-error";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all accountability entries
  app.get("/api/accountability-entries", async (req, res) => {
    try {
      const entries = await storage.getAccountabilityEntries();
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch entries" });
    }
  });

  // Get a specific accountability entry
  app.get("/api/accountability-entries/:id", async (req, res) => {
    try {
      const entry = await storage.getAccountabilityEntry(req.params.id);
      if (!entry) {
        return res.status(404).json({ message: "Entry not found" });
      }
      res.json(entry);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch entry" });
    }
  });

  // Create a new accountability entry
  app.post("/api/accountability-entries", async (req, res) => {
    try {
      const result = insertAccountabilityEntrySchema.safeParse(req.body);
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
  app.patch("/api/accountability-entries/:id", async (req, res) => {
    try {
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
  app.delete("/api/accountability-entries/:id", async (req, res) => {
    try {
      const success = await storage.deleteAccountabilityEntry(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Entry not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete entry" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
