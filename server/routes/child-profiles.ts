import type { Express } from "express";
import { storage } from "../storage";
import { isAuthenticated } from "../replitAuth";
import { z } from "zod";
import { demoStorage } from "../demoStorage";
import multer from "multer";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";
import path from "path";

// Configure multer for image uploads
const uploadDir = path.join(process.cwd(), 'uploads', 'avatars');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, uploadDir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `avatar-${uuidv4()}${ext}`);
    }
  }),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Validation schemas
const createChildProfileSchema = z.object({
  name: z.string().min(1).max(100),
  age: z.number().min(2).max(18),
  gradeLevel: z.string().optional(),
  learningStyle: z.string().optional(),
  interests: z.array(z.string()).optional(),
  avatarUrl: z.string().optional(),
  
  // Worldschooling context fields
  homeCountry: z.string().optional(),
  currentLocation: z.string().optional(),
  culturalInterests: z.array(z.string()).optional(),
  
  // Learning preferences from onboarding
  preferredCurriculum: z.string().optional(), // Maps to educationalStandard from onboarding
  languagePreferences: z.object({
    primaryLanguage: z.string().optional(),
    secondaryLanguages: z.array(z.string()).optional(),
  }).optional(),
  electives: z.array(z.string()).optional(), // Maps to focusAreas from onboarding
  
  // Additional onboarding fields (stored in learningPreferences JSONB)
  learningPreferences: z.object({
    learningGoals: z.string().optional(),
    preferredSchedule: z.string().optional(),
    weeklyGoal: z.string().optional(),
    learningStyle: z.array(z.string()).optional(),
    primaryLanguage: z.string().optional(),
  }).optional(),
  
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
      preference: z.string().optional(), // Maps to voicePreference from onboarding
    }).optional(),
    learningPreferences: z.object({
      explanationDepth: z.enum(["simple", "detailed", "comprehensive"]).optional(),
      encouragementLevel: z.enum(["minimal", "moderate", "high"]).optional(),
      challengeLevel: z.enum(["easy", "medium", "hard"]).optional(),
      preferredSubjects: z.array(z.string()).optional(),
      interests: z.array(z.string()).optional(),
      primaryLanguage: z.string().optional(),
      weeklyGoal: z.string().optional(),
      preferredSchedule: z.string().optional(),
    }).optional(),
    contentFilters: z.object({
      culturalConsiderations: z.array(z.string()).optional(),
      approvedTopics: z.array(z.string()).optional(),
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
  // Get all children for a parent (including archived)
  app.get("/api/children", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const includeArchived = req.query.includeArchived === 'true';
      
      // Try database first
      try {
        const children = await storage.getChildren(userId, includeArchived);
        res.json(children);
      } catch (dbError: any) {
        // If database is disabled, return demo children
        if (dbError?.code === 'XX000' || dbError?.message?.includes('endpoint has been disabled')) {
          console.log('Database unavailable, returning demo children');
          const demoChildren = demoStorage.getChildren(userId);
          return res.json(demoChildren);
        }
        throw dbError;
      }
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
      
      // Handle demo children
      if (childId.startsWith('demo-')) {
        const demoChild = demoStorage.getChild(childId);
        if (demoChild) {
          return res.json({ ...demoChild, parentId: userId });
        }
        return res.status(404).json({ message: "Child not found" });
      }
      
      // Try database operation
      try {
        const child = await storage.getChild(childId);
        
        if (!child || child.parentId !== userId) {
          return res.status(404).json({ message: "Child not found" });
        }
        
        res.json(child);
      } catch (dbError: any) {
        // If database is disabled, check demo storage
        if (dbError?.code === 'XX000' || dbError?.message?.includes('endpoint has been disabled')) {
          console.log('Database unavailable, checking demo storage');
          const demoChild = demoStorage.getChild(childId);
          if (demoChild) {
            return res.json({ ...demoChild, parentId: userId });
          }
          return res.status(404).json({ message: "Child not found" });
        }
        throw dbError;
      }
    } catch (error) {
      console.error("Error fetching child:", error);
      res.status(500).json({ message: "Failed to fetch child profile" });
    }
  });

  // Upload avatar image
  app.post("/api/children/:childId/avatar", isAuthenticated, upload.single('avatar'), async (req: any, res) => {
    try {
      const { childId } = req.params;
      const userId = req.user.claims.sub;
      
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      // Create the public URL for the uploaded file
      const avatarUrl = `/uploads/avatars/${req.file.filename}`;
      
      // Handle demo mode
      if (childId.startsWith('demo-')) {
        const updatedChild = demoStorage.updateChild(childId, { avatarUrl });
        if (!updatedChild) {
          return res.status(404).json({ message: "Child not found" });
        }
        return res.json({ avatarUrl, message: "Avatar updated successfully (Demo mode)" });
      }
      
      // Try database operation
      try {
        const child = await storage.getChild(childId);
        
        if (!child || child.parentId !== userId) {
          return res.status(404).json({ message: "Child not found" });
        }
        
        const updatedChild = await storage.updateChild(childId, { avatarUrl });
        res.json({ avatarUrl, message: "Avatar updated successfully" });
      } catch (dbError: any) {
        // If database is disabled, update demo storage
        if (dbError?.code === 'XX000' || dbError?.message?.includes('endpoint has been disabled')) {
          const updatedChild = demoStorage.updateChild(childId, { avatarUrl });
          if (!updatedChild) {
            return res.status(404).json({ message: "Child not found" });
          }
          return res.json({ avatarUrl, message: "Avatar updated successfully (Demo mode)" });
        }
        throw dbError;
      }
    } catch (error) {
      console.error("Error uploading avatar:", error);
      res.status(500).json({ message: "Failed to upload avatar" });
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
      
      // Handle demo mode
      if (userId === "demo-user-123") {
        console.log("🎭 Creating child profile in demo mode");
        const demoChildId = `demo-${childId}`;
        const newChild = demoStorage.createChild(userId, {
          id: demoChildId,
          name: validation.data.name,
          age: validation.data.age,
          gradeLevel: validation.data.gradeLevel,
          learningStyle: validation.data.learningStyle,
          interests: validation.data.interests,
          avatarUrl: validation.data.avatarUrl || undefined,
          aiPreferences: validation.data.aiPreferences ? {
            ...validation.data.aiPreferences,
            companion: validation.data.aiPreferences.companion ? {
              ...validation.data.aiPreferences.companion,
              avatar: validation.data.aiPreferences.companion.avatar || 'default'
            } : undefined
          } : undefined
        });
        
        // Return the created child with parentId
        return res.status(201).json({ ...newChild, parentId: userId });
      }
      
      // Try database operation
      try {
        const child = await storage.createChild(userId, childData);
        
        // Create default parent controls for the child
        await storage.createParentControls({
          parentId: userId,
          childId: child.id,
        });
        
        res.status(201).json(child);
      } catch (dbError: any) {
        // If database is disabled, use demo storage
        if (dbError?.code === 'XX000' || dbError?.message?.includes('endpoint has been disabled')) {
          console.log("Database unavailable, creating child profile in demo mode");
          const demoChildId = `demo-${childId}`;
          const newChild = demoStorage.createChild(userId, {
            id: demoChildId,
            name: validation.data.name,
            age: validation.data.age,
            gradeLevel: validation.data.gradeLevel,
            learningStyle: validation.data.learningStyle,
            interests: validation.data.interests,
            avatarUrl: validation.data.avatarUrl || undefined,
            aiPreferences: validation.data.aiPreferences ? {
            ...validation.data.aiPreferences,
            companion: validation.data.aiPreferences.companion ? {
              ...validation.data.aiPreferences.companion,
              avatar: validation.data.aiPreferences.companion.avatar || 'default'
            } : undefined
          } : undefined
          });
          
          // Return the created child with parentId
          return res.status(201).json({ ...newChild, parentId: userId });
        }
        throw dbError;
      }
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
      
      // Handle demo mode
      if (childId.startsWith('demo-')) {
        const validation = updateChildProfileSchema.safeParse(req.body);
        
        if (!validation.success) {
          return res.status(400).json({ 
            message: "Invalid data", 
            errors: validation.error.flatten() 
          });
        }
        
        // Update demo child in storage
        const updateData = {
          ...validation.data,
          aiPreferences: validation.data.aiPreferences ? {
            ...validation.data.aiPreferences,
            companion: validation.data.aiPreferences.companion ? {
              ...validation.data.aiPreferences.companion,
              avatar: validation.data.aiPreferences.companion.avatar || 'default'
            } : undefined
          } : undefined
        };
        const updatedChild = demoStorage.updateChild(childId, updateData);
        if (!updatedChild) {
          return res.status(404).json({ message: "Child not found" });
        }
        
        return res.json({ ...updatedChild, parentId: userId });
      }
      
      // Try database operation
      try {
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
      } catch (dbError: any) {
        // If database is disabled, provide helpful message
        if (dbError?.code === 'XX000' || dbError?.message?.includes('endpoint has been disabled')) {
          console.log('Database unavailable, returning demo response');
          
          const validation = updateChildProfileSchema.safeParse(req.body);
          
          if (!validation.success) {
            return res.status(400).json({ 
              message: "Invalid data", 
              errors: validation.error.flatten() 
            });
          }
          
          // Return updated demo response
          return res.json({
            id: childId,
            parentId: userId,
            ...validation.data,
            updatedAt: new Date(),
            message: "Profile updated (demo mode)"
          });
        }
        throw dbError;
      }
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
      
      // Handle demo mode
      if (childId.startsWith('demo-')) {
        const updatedChild = {
          id: childId,
          parentId: userId,
          name: childId === 'demo-child-1' ? "Alex" : "Emma",
          age: childId === 'demo-child-1' ? 7 : 5,
          aiPreferences: { ...req.body },
          updatedAt: new Date(),
          message: "AI preferences updated (demo mode)"
        };
        return res.json(updatedChild);
      }
      
      // Try database operation
      try {
        const child = await storage.getChild(childId);
        
        if (!child || child.parentId !== userId) {
          return res.status(404).json({ message: "Child not found" });
        }
        
        const updatedChild = await storage.updateChildAIPreferences(childId, req.body);
        res.json(updatedChild);
      } catch (dbError: any) {
        // If database is disabled, provide helpful response
        if (dbError?.code === 'XX000' || dbError?.message?.includes('endpoint has been disabled')) {
          console.log('Database unavailable, returning demo response');
          return res.json({
            id: childId,
            parentId: userId,
            aiPreferences: { ...req.body },
            updatedAt: new Date(),
            message: "AI preferences updated (demo mode)"
          });
        }
        throw dbError;
      }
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
      
      // Handle demo mode
      if (childId.startsWith('demo-')) {
        const demoControls = {
          childId,
          parentId: userId,
          contentFiltering: {
            enabled: true,
            strictLevel: "medium",
            blockedKeywords: [],
            approvedTopics: ["education", "science", "art"],
            blockedTopics: []
          },
          timeLimits: {
            dailyMinutes: 120,
            sessionMaxMinutes: 30,
            allowedHours: [{ start: "08:00", end: "20:00" }]
          },
          interactionControls: {
            allowVoiceInteractions: true,
            allowImageGeneration: true,
            allowCodeExecution: false,
            emergencyStopEnabled: false,
            notifyOnSensitiveTopics: true
          },
          approvedSubjects: ["math", "science", "reading", "art"],
          createdAt: new Date(),
          updatedAt: new Date()
        };
        return res.json(demoControls);
      }
      
      // Try database operation
      try {
        const child = await storage.getChild(childId);
        
        if (!child || child.parentId !== userId) {
          return res.status(404).json({ message: "Child not found" });
        }
        
        const controls = await storage.getParentControls(childId);
        res.json(controls);
      } catch (dbError: any) {
        // If database is disabled, return demo controls
        if (dbError?.code === 'XX000' || dbError?.message?.includes('endpoint has been disabled')) {
          console.log('Database unavailable, returning demo controls');
          const demoControls = {
            childId,
            parentId: userId,
            contentFiltering: {
              enabled: true,
              strictLevel: "medium",
              blockedKeywords: [],
              approvedTopics: ["education", "science", "art"],
              blockedTopics: []
            },
            timeLimits: {
              dailyMinutes: 120,
              sessionMaxMinutes: 30,
              allowedHours: [{ start: "08:00", end: "20:00" }]
            },
            interactionControls: {
              allowVoiceInteractions: true,
              allowImageGeneration: true,
              allowCodeExecution: false,
              emergencyStopEnabled: false,
              notifyOnSensitiveTopics: true
            },
            approvedSubjects: ["math", "science", "reading", "art"],
            createdAt: new Date(),
            updatedAt: new Date()
          };
          return res.json(demoControls);
        }
        throw dbError;
      }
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
      
      const validation = parentControlsSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid data", 
          errors: validation.error.flatten() 
        });
      }
      
      // Handle demo mode
      if (childId.startsWith('demo-')) {
        const demoControls = {
          childId,
          parentId: userId,
          ...validation.data,
          updatedAt: new Date(),
          message: "Parent controls updated (demo mode)"
        };
        return res.json(demoControls);
      }
      
      // Try database operation
      try {
        const child = await storage.getChild(childId);
        
        if (!child || child.parentId !== userId) {
          return res.status(404).json({ message: "Child not found" });
        }
        
        const updatedControls = await storage.updateParentControls(childId, validation.data);
        res.json(updatedControls);
      } catch (dbError: any) {
        // If database is disabled, provide helpful response
        if (dbError?.code === 'XX000' || dbError?.message?.includes('endpoint has been disabled')) {
          console.log('Database unavailable, returning demo response');
          return res.json({
            childId,
            parentId: userId,
            ...validation.data,
            updatedAt: new Date(),
            message: "Parent controls updated (demo mode)"
          });
        }
        throw dbError;
      }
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

  // Archive a child profile
  app.patch("/api/children/:childId/archive", isAuthenticated, async (req: any, res) => {
    try {
      const { childId } = req.params;
      const userId = req.user.claims.sub;
      
      // Handle demo mode
      if (childId.startsWith('demo-')) {
        return res.json({ 
          id: childId,
          archived: true,
          archivedAt: new Date(),
          message: "Profile archived (demo mode)" 
        });
      }
      
      // Try database operation
      try {
        const child = await storage.getChild(childId);
        
        if (!child || child.parentId !== userId) {
          return res.status(404).json({ message: "Child not found" });
        }
        
        const updatedChild = await storage.updateChild(childId, { 
          archived: true,
          archivedAt: new Date()
        });
        res.json(updatedChild);
      } catch (dbError: any) {
        // If database is disabled, provide demo response
        if (dbError?.code === 'XX000' || dbError?.message?.includes('endpoint has been disabled')) {
          return res.json({
            id: childId,
            archived: true,
            archivedAt: new Date(),
            message: "Profile archived (demo mode)"
          });
        }
        throw dbError;
      }
    } catch (error) {
      console.error("Error archiving child profile:", error);
      res.status(500).json({ message: "Failed to archive child profile" });
    }
  });

  // Restore an archived child profile
  app.patch("/api/children/:childId/restore", isAuthenticated, async (req: any, res) => {
    try {
      const { childId } = req.params;
      const userId = req.user.claims.sub;
      
      // Handle demo mode
      if (childId.startsWith('demo-')) {
        return res.json({ 
          id: childId,
          archived: false,
          archivedAt: null,
          message: "Profile restored (demo mode)" 
        });
      }
      
      // Try database operation
      try {
        const child = await storage.getChild(childId);
        
        if (!child || child.parentId !== userId) {
          return res.status(404).json({ message: "Child not found" });
        }
        
        const updatedChild = await storage.updateChild(childId, { 
          archived: false,
          archivedAt: null
        });
        res.json(updatedChild);
      } catch (dbError: any) {
        // If database is disabled, provide demo response
        if (dbError?.code === 'XX000' || dbError?.message?.includes('endpoint has been disabled')) {
          return res.json({
            id: childId,
            archived: false,
            archivedAt: null,
            message: "Profile restored (demo mode)"
          });
        }
        throw dbError;
      }
    } catch (error) {
      console.error("Error restoring child profile:", error);
      res.status(500).json({ message: "Failed to restore child profile" });
    }
  });

  // Permanently delete a child profile
  app.delete("/api/children/:childId", isAuthenticated, async (req: any, res) => {
    try {
      const { childId } = req.params;
      const userId = req.user.claims.sub;
      
      // Handle demo mode
      if (childId.startsWith('demo-')) {
        return res.json({ 
          message: "Profile permanently deleted (demo mode)" 
        });
      }
      
      // Try database operation
      try {
        const child = await storage.getChild(childId);
        
        if (!child || child.parentId !== userId) {
          return res.status(404).json({ message: "Child not found" });
        }
        
        // Only allow deletion if the child is already archived
        if (!child.archived) {
          return res.status(400).json({ 
            message: "Please archive the profile before permanently deleting it" 
          });
        }
        
        await storage.deleteChild(childId);
        res.json({ message: "Child profile permanently deleted" });
      } catch (dbError: any) {
        // If database is disabled, provide demo response
        if (dbError?.code === 'XX000' || dbError?.message?.includes('endpoint has been disabled')) {
          return res.json({
            message: "Profile permanently deleted (demo mode)"
          });
        }
        throw dbError;
      }
    } catch (error) {
      console.error("Error deleting child profile:", error);
      res.status(500).json({ message: "Failed to delete child profile" });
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

  // Detect user's location based on IP address
  app.get("/api/location/detect", async (req, res) => {
    try {
      // In Replit environment, IP detection is unreliable due to proxy/infrastructure
      // So we'll skip auto-detection and just return a default
      // Users can manually select their country which is more reliable
      
      // Return US as default without claiming it was detected
      // This allows the form to have a sensible default while letting users change it
      return res.json({ 
        country: 'US', 
        detected: false,
        message: 'Please select your current location manually' 
      });
      
    } catch (error) {
      console.error("Error in location detection:", error);
      res.json({ 
        country: 'US', 
        detected: false,
        message: 'Please select your current location manually'
      });
    }
  });
}