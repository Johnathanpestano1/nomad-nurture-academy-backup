import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { db } from "./db";
import { children, users, worldschoolingActivities } from "@shared/schema";
import { eq, and, sql, desc } from "drizzle-orm";
import { z } from "zod";
import consentRoutes from "./routes/consent";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Basic API endpoints for worldschooling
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

  app.get('/api/children', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const childrenList = await storage.getChildrenByParent(userId);
      res.json(childrenList);
    } catch (error) {
      console.error("Error fetching children:", error);
      res.status(500).json({ message: "Failed to fetch children" });
    }
  });

  app.post('/api/children', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const childData = {
        ...req.body,
        parentId: userId
      };
      const newChild = await storage.createChild(childData);
      res.json(newChild);
    } catch (error) {
      console.error("Error creating child:", error);
      res.status(500).json({ message: "Failed to create child profile" });
    }
  });

  // Worldschooling activities endpoints
  app.get('/api/activities/age/:age', isAuthenticated, async (req: any, res) => {
    try {
      const age = parseInt(req.params.age);
      const activities = await storage.getActivitiesByAge(age);
      res.json(activities);
    } catch (error) {
      console.error("Error fetching activities:", error);
      res.status(500).json({ message: "Failed to fetch activities" });
    }
  });

  app.get('/api/activities/destination/:destination', isAuthenticated, async (req: any, res) => {
    try {
      const { destination } = req.params;
      const activities = await storage.getActivitiesByDestination(destination);
      res.json(activities);
    } catch (error) {
      console.error("Error fetching destination activities:", error);
      res.status(500).json({ message: "Failed to fetch destination activities" });
    }
  });

  // Progress tracking
  app.post('/api/activities/:activityId/complete', isAuthenticated, async (req: any, res) => {
    try {
      const { activityId } = req.params;
      const { childId } = req.body;
      
      const completion = {
        activityId,
        childId,
        completedAt: new Date(),
        evidence: req.body.evidence,
        parentReflection: req.body.parentReflection,
        childReflection: req.body.childReflection,
        points: req.body.points || 10,
        mode: req.body.mode || 'digital'
      };
      
      const result = await storage.recordActivityCompletion(completion);
      res.json(result);
    } catch (error) {
      console.error("Error recording completion:", error);
      res.status(500).json({ message: "Failed to record activity completion" });
    }
  });

  // Child progress
  app.get('/api/children/:childId/progress', isAuthenticated, async (req: any, res) => {
    try {
      const { childId } = req.params;
      const progress = await storage.getChildProgress(childId);
      res.json(progress);
    } catch (error) {
      console.error("Error fetching progress:", error);
      res.status(500).json({ message: "Failed to fetch progress" });
    }
  });

  // Achievements
  app.get('/api/children/:childId/achievements', isAuthenticated, async (req: any, res) => {
    try {
      const { childId } = req.params;
      const achievements = await storage.getChildAchievements(childId);
      res.json(achievements);
    } catch (error) {
      console.error("Error fetching achievements:", error);
      res.status(500).json({ message: "Failed to fetch achievements" });
    }
  });

  // Screen-free activities
  app.get('/api/screen-free-activities/:age', isAuthenticated, async (req: any, res) => {
    try {
      const age = parseInt(req.params.age);
      const destination = req.query.destination as string;
      const activities = await storage.getScreenFreeActivities(age, destination);
      res.json(activities);
    } catch (error) {
      console.error("Error fetching screen-free activities:", error);
      res.status(500).json({ message: "Failed to fetch screen-free activities" });
    }
  });

  // Offline content packs
  app.get('/api/offline-packs/:childId', isAuthenticated, async (req: any, res) => {
    try {
      const { childId } = req.params;
      const child = await storage.getChild(childId);
      if (!child) {
        return res.status(404).json({ message: "Child not found" });
      }
      
      const packs = await storage.getOfflinePacksForChild(childId, child.age);
      res.json(packs);
    } catch (error) {
      console.error("Error fetching offline packs:", error);
      res.status(500).json({ message: "Failed to fetch offline packs" });
    }
  });

  // Evidence collection
  app.post('/api/evidence', isAuthenticated, async (req: any, res) => {
    try {
      const evidence = {
        ...req.body,
        timestamp: new Date(),
        isPrivate: true,
        parentApproved: false
      };
      const result = await storage.saveEvidence(evidence);
      res.json(result);
    } catch (error) {
      console.error("Error saving evidence:", error);
      res.status(500).json({ message: "Failed to save evidence" });
    }
  });

  // Mount consent routes
  app.use('/api/consent', consentRoutes);

  const httpServer = createServer(app);
  return httpServer;
}