import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertProfileSchema,
  insertGestureSchema,
  insertTemplateSchema,
  insertCommunicationLogSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Profile routes
  app.get("/api/profiles", async (req, res) => {
    try {
      const profiles = await storage.getAllProfiles();
      res.json(profiles);
    } catch (error) {
      console.error("Error fetching profiles:", error);
      res.status(500).json({ error: "Failed to fetch profiles" });
    }
  });

  app.get("/api/profiles/:id", async (req, res) => {
    try {
      const profile = await storage.getProfile(req.params.id);
      if (!profile) {
        return res.status(404).json({ error: "Profile not found" });
      }
      res.json(profile);
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  });

  app.post("/api/profiles", async (req, res) => {
    try {
      const validatedData = insertProfileSchema.parse(req.body);
      const profile = await storage.createProfile(validatedData);
      res.status(201).json(profile);
    } catch (error) {
      console.error("Error creating profile:", error);
      res.status(400).json({ error: "Invalid profile data" });
    }
  });

  app.patch("/api/profiles/:id", async (req, res) => {
    try {
      const updates = insertProfileSchema.partial().parse(req.body);
      const profile = await storage.updateProfile(req.params.id, updates);
      if (!profile) {
        return res.status(404).json({ error: "Profile not found" });
      }
      res.json(profile);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(400).json({ error: "Invalid update data" });
    }
  });

  app.delete("/api/profiles/:id", async (req, res) => {
    try {
      await storage.deleteProfile(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting profile:", error);
      res.status(500).json({ error: "Failed to delete profile" });
    }
  });

  // Gesture routes
  app.get("/api/gestures/:profileId", async (req, res) => {
    try {
      const gestures = await storage.getGesturesByProfile(req.params.profileId);
      res.json(gestures);
    } catch (error) {
      console.error("Error fetching gestures:", error);
      res.status(500).json({ error: "Failed to fetch gestures" });
    }
  });

  app.post("/api/gestures", async (req, res) => {
    try {
      const validatedData = insertGestureSchema.parse(req.body);
      const gesture = await storage.createGesture(validatedData);
      res.status(201).json(gesture);
    } catch (error) {
      console.error("Error creating gesture:", error);
      res.status(400).json({ error: "Invalid gesture data" });
    }
  });

  app.delete("/api/gestures/:id", async (req, res) => {
    try {
      await storage.deleteGesture(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting gesture:", error);
      res.status(500).json({ error: "Failed to delete gesture" });
    }
  });

  // Template routes
  app.get("/api/templates", async (req, res) => {
    try {
      const templates = await storage.getAllTemplates();
      res.json(templates);
    } catch (error) {
      console.error("Error fetching templates:", error);
      res.status(500).json({ error: "Failed to fetch templates" });
    }
  });

  app.post("/api/templates", async (req, res) => {
    try {
      const validatedData = insertTemplateSchema.parse(req.body);
      const template = await storage.createTemplate(validatedData);
      res.status(201).json(template);
    } catch (error) {
      console.error("Error creating template:", error);
      res.status(400).json({ error: "Invalid template data" });
    }
  });

  // Communication Log routes
  app.get("/api/logs", async (req, res) => {
    try {
      const profileId = req.query.profileId as string | undefined;
      const logs = await storage.getCommunicationLogs(profileId);
      res.json(logs);
    } catch (error) {
      console.error("Error fetching logs:", error);
      res.status(500).json({ error: "Failed to fetch logs" });
    }
  });

  app.post("/api/logs", async (req, res) => {
    try {
      const validatedData = insertCommunicationLogSchema.parse(req.body);
      const log = await storage.createCommunicationLog(validatedData);
      res.status(201).json(log);
    } catch (error) {
      console.error("Error creating log:", error);
      res.status(400).json({ error: "Invalid log data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
