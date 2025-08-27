import type { Express } from "express";
import { storage } from "../storage";
import { isAuthenticated } from "../replitAuth";
import { z } from "zod";

// Validation schemas
const createChildProfileSchema = z.object({
  name: z.string().min(1).max(100),
  age: z.number().min(2).max(18),
  gradeLevel: z.string().optional(),
  learningStyle: z.string().optional(),
  interests: z.array(z.string()).optional(),
  aiPreferences: z.object({
    companion: z.object({
      name: z.string().min(1).max(50),
      personality: z.enum(["friendly", "wise", "playful", "encouraging", "adventurous"]),
      avatar: z.string().optional(),
      backstory: z.string().optional(),
    }).optional(),
    voiceSettings: z.object({
      gender: z.enum(["male", "female", "neutral"]).optional(),
      style: z.enum(["warm", "energetic", "calm", "cheerful"]).optional(),
      accent: z.enum(["american", "british", "australian", "neutral"]).optional(),
      speed: z.number().min(0.5).max(2.0).optional(),
      pitch: z.number().min(0.5).max(2.0).optional(),
      enabled: z.boolean().optional(),
    }).optional(),
    learningPreferences: z.object({
      explanationDepth: z.enum(["simple", "detailed", "comprehensive"]).optional(),
      encouragementLevel: z.enum(["minimal", "moderate", "high"]).optional(),
      challengeLevel: z.enum(["easy", "medium", "hard"]).optional(),
      preferredSubjects: z.array(z.string()).optional(),
      interests: z.array(z.string()).optional(),
    }).optional(),
  }).optional(),
});

const updateChildProfileSchema = createChildProfileSchema.partial();

const parentControlsSchema = z.object({
  contentFiltering: z.object({
    enabled: z.boolean(),
    strictLevel: z.enum(["low", "medium", "high"]),
    blockedKeywords: z.array(z.string()).optional(),
    approvedTopics: z.array(z.string()).optional(),
    blockedTopics: z.array(z.string()).optional(),
  }).optional(),
  timeLimits: z.object({
    dailyMinutes: z.number().optional(),
    sessionMaxMinutes: z.number().optional(),
    allowedHours: z.array(z.object({
      start: z.string(),
      end: z.string(),
    })).optional(),
  }).optional(),
  interactionControls: z.object({
    allowVoiceInteractions: z.boolean().optional(),
    allowImageGeneration: z.boolean().optional(),
    allowCodeExecution: z.boolean().optional(),
    emergencyStopEnabled: z.boolean().optional(),
    notifyOnSensitiveTopics: z.boolean().optional(),
  }).optional(),
  approvedSubjects: z.array(z.string()).optional(),
});

export function registerChildProfileRoutes(app: Express) {
  // Get all children for a parent
  app.get("/api/children", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const children = await storage.getChildren(userId);
      res.json(children);
    } catch (error) {
      console.error("Error fetching children:", error);
      res.status(500).json({ message: "Failed to fetch children" });
    }
  });

  // Get a specific child profile
  app.get("/api/children/:childId", isAuthenticated, async (req: any, res) => {
    try {
      const { childId } = req.params;
      const userId = req.user.claims.sub;
      
      const child = await storage.getChild(childId);
      
      if (!child || child.parentId !== userId) {
        return res.status(404).json({ message: "Child not found" });
      }
      
      res.json(child);
    } catch (error) {
      console.error("Error fetching child:", error);
      res.status(500).json({ message: "Failed to fetch child profile" });
    }
  });

  // Create a new child profile
  app.post("/api/children", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validation = createChildProfileSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid data", 
          errors: validation.error.flatten() 
        });
      }
      
      // Generate a unique childId
      const childId = `child_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const childData = {
        ...validation.data,
        parentId: userId,
        childId,
      };
      
      const child = await storage.createChild(userId, childData);
      
      // Create default parent controls for the child
      await storage.createParentControls({
        parentId: userId,
        childId: child.id,
      });
      
      res.status(201).json(child);
    } catch (error) {
      console.error("Error creating child profile:", error);
      res.status(500).json({ message: "Failed to create child profile" });
    }
  });

  // Update a child profile
  app.patch("/api/children/:childId", isAuthenticated, async (req: any, res) => {
    try {
      const { childId } = req.params;
      const userId = req.user.claims.sub;
      
      const child = await storage.getChild(childId);
      
      if (!child || child.parentId !== userId) {
        return res.status(404).json({ message: "Child not found" });
      }
      
      const validation = updateChildProfileSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid data", 
          errors: validation.error.flatten() 
        });
      }
      
      const updatedChild = await storage.updateChild(childId, validation.data);
      res.json(updatedChild);
    } catch (error) {
      console.error("Error updating child profile:", error);
      res.status(500).json({ message: "Failed to update child profile" });
    }
  });

  // Update AI preferences for a child
  app.patch("/api/children/:childId/ai-preferences", isAuthenticated, async (req: any, res) => {
    try {
      const { childId } = req.params;
      const userId = req.user.claims.sub;
      
      const child = await storage.getChild(childId);
      
      if (!child || child.parentId !== userId) {
        return res.status(404).json({ message: "Child not found" });
      }
      
      const updatedChild = await storage.updateChildAIPreferences(childId, req.body);
      res.json(updatedChild);
    } catch (error) {
      console.error("Error updating AI preferences:", error);
      res.status(500).json({ message: "Failed to update AI preferences" });
    }
  });

  // Get AI usage statistics for a child
  app.get("/api/children/:childId/ai-usage", isAuthenticated, async (req: any, res) => {
    try {
      const { childId } = req.params;
      const userId = req.user.claims.sub;
      const { month } = req.query;
      
      const child = await storage.getChild(childId);
      
      if (!child || child.parentId !== userId) {
        return res.status(404).json({ message: "Child not found" });
      }
      
      const stats = await storage.getAIUsageStats(childId, month);
      const conversations = await storage.getChildConversations(childId, 10);
      
      res.json({
        stats,
        recentConversations: conversations,
      });
    } catch (error) {
      console.error("Error fetching AI usage:", error);
      res.status(500).json({ message: "Failed to fetch AI usage statistics" });
    }
  });

  // Get parent controls for a child
  app.get("/api/children/:childId/controls", isAuthenticated, async (req: any, res) => {
    try {
      const { childId } = req.params;
      const userId = req.user.claims.sub;
      
      const child = await storage.getChild(childId);
      
      if (!child || child.parentId !== userId) {
        return res.status(404).json({ message: "Child not found" });
      }
      
      const controls = await storage.getParentControls(childId);
      res.json(controls);
    } catch (error) {
      console.error("Error fetching parent controls:", error);
      res.status(500).json({ message: "Failed to fetch parent controls" });
    }
  });

  // Update parent controls for a child
  app.patch("/api/children/:childId/controls", isAuthenticated, async (req: any, res) => {
    try {
      const { childId } = req.params;
      const userId = req.user.claims.sub;
      
      const child = await storage.getChild(childId);
      
      if (!child || child.parentId !== userId) {
        return res.status(404).json({ message: "Child not found" });
      }
      
      const validation = parentControlsSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid data", 
          errors: validation.error.flatten() 
        });
      }
      
      const updatedControls = await storage.updateParentControls(childId, validation.data);
      res.json(updatedControls);
    } catch (error) {
      console.error("Error updating parent controls:", error);
      res.status(500).json({ message: "Failed to update parent controls" });
    }
  });

  // Emergency stop for AI conversations
  app.post("/api/children/:childId/emergency-stop", isAuthenticated, async (req: any, res) => {
    try {
      const { childId } = req.params;
      const userId = req.user.claims.sub;
      
      const child = await storage.getChild(childId);
      
      if (!child || child.parentId !== userId) {
        return res.status(404).json({ message: "Child not found" });
      }
      
      // Update parent controls to disable all AI interactions
      await storage.updateParentControls(childId, {
        interactionControls: {
          allowVoiceInteractions: false,
          allowImageGeneration: false,
          allowCodeExecution: false,
          emergencyStopEnabled: true,
        }
      });
      
      res.json({ message: "Emergency stop activated. All AI interactions have been disabled." });
    } catch (error) {
      console.error("Error activating emergency stop:", error);
      res.status(500).json({ message: "Failed to activate emergency stop" });
    }
  });

  // Track AI usage
  app.post("/api/children/:childId/track-usage", isAuthenticated, async (req: any, res) => {
    try {
      const { childId } = req.params;
      const userId = req.user.claims.sub;
      
      const usage = {
        childId,
        parentId: userId,
        ...req.body,
      };
      
      await storage.trackAIUsage(usage);
      res.json({ success: true });
    } catch (error) {
      console.error("Error tracking AI usage:", error);
      res.status(500).json({ message: "Failed to track AI usage" });
    }
  });
}