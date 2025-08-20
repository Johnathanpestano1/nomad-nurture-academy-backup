import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertChildProfileSchema,
  insertLearningModuleSchema,
  insertCurriculumModuleSchema,
  insertActivitySchema
} from "@shared/schema";
import { db } from "./db";
import { curriculumModules, activities, curriculumProgress } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Content management routes removed for now

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Get child profiles for parents
      let childProfiles = [];
      if (user.role === 'parent') {
        childProfiles = await storage.getChildProfiles(userId);
      }

      res.json({ ...user, childProfiles });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Child Profile routes
  app.get("/api/child-profiles", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profiles = await storage.getChildProfiles(userId);
      res.json(profiles);
    } catch (error) {
      console.error("Error fetching child profiles:", error);
      res.status(500).json({ message: "Failed to fetch child profiles" });
    }
  });

  app.post("/api/child-profiles", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profileData = insertChildProfileSchema.parse(req.body);
      const profile = await storage.createChildProfile(userId, profileData);
      res.json(profile);
    } catch (error) {
      console.error("Error creating child profile:", error);
      res.status(500).json({ message: "Failed to create child profile" });
    }
  });

  app.put("/api/child-profiles/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = insertChildProfileSchema.partial().parse(req.body);
      const profile = await storage.updateChildProfile(id, updates);
      
      if (!profile) {
        return res.status(404).json({ message: "Child profile not found" });
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error updating child profile:", error);
      res.status(500).json({ message: "Failed to update child profile" });
    }
  });

  // Learning Module routes
  app.get("/api/learning-modules", async (req, res) => {
    try {
      const { subject, gradeLevel } = req.query;
      const modules = await storage.getLearningModules(
        subject as string,
        gradeLevel as string
      );
      res.json(modules);
    } catch (error) {
      console.error("Error fetching learning modules:", error);
      res.status(500).json({ message: "Failed to fetch learning modules" });
    }
  });

  app.get("/api/learning-modules/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const module = await storage.getLearningModule(id);
      
      if (!module) {
        return res.status(404).json({ message: "Learning module not found" });
      }
      
      res.json(module);
    } catch (error) {
      console.error("Error fetching learning module:", error);
      res.status(500).json({ message: "Failed to fetch learning module" });
    }
  });

  // Progress routes
  app.get("/api/child-progress/:childId", isAuthenticated, async (req, res) => {
    try {
      const { childId } = req.params;
      const progress = await storage.getChildProgress(childId);
      res.json(progress);
    } catch (error) {
      console.error("Error fetching child progress:", error);
      res.status(500).json({ message: "Failed to fetch child progress" });
    }
  });

  app.put("/api/child-progress/:childId/:moduleId", isAuthenticated, async (req, res) => {
    try {
      const { childId, moduleId } = req.params;
      const updates = req.body;
      const progress = await storage.updateProgress(childId, moduleId, updates);
      res.json(progress);
    } catch (error) {
      console.error("Error updating progress:", error);
      res.status(500).json({ message: "Failed to update progress" });
    }
  });

  // Achievement routes
  app.get("/api/achievements", async (req, res) => {
    try {
      const achievements = await storage.getAchievements();
      res.json(achievements);
    } catch (error) {
      console.error("Error fetching achievements:", error);
      res.status(500).json({ message: "Failed to fetch achievements" });
    }
  });

  app.get("/api/child-achievements/:childId", isAuthenticated, async (req, res) => {
    try {
      const { childId } = req.params;
      const achievements = await storage.getChildAchievements(childId);
      res.json(achievements);
    } catch (error) {
      console.error("Error fetching child achievements:", error);
      res.status(500).json({ message: "Failed to fetch child achievements" });
    }
  });

  app.post("/api/child-achievements", isAuthenticated, async (req, res) => {
    try {
      const { childId, achievementId, location } = req.body;
      const achievement = await storage.awardAchievement(childId, achievementId, location);
      res.json(achievement);
    } catch (error) {
      console.error("Error awarding achievement:", error);
      res.status(500).json({ message: "Failed to award achievement" });
    }
  });

  // Curriculum API routes
  app.get('/api/curriculum/modules', async (req, res) => {
    try {
      const { ageBand, subject } = req.query;
      
      let query = db.select().from(curriculumModules).$dynamic();
      
      if (ageBand) {
        query = query.where(eq(curriculumModules.ageBand, ageBand as any));
      }
      
      const modules = await query;
      res.json(modules);
    } catch (error) {
      console.error('Error fetching curriculum modules:', error);
      res.status(500).json({ message: 'Failed to fetch curriculum modules' });
    }
  });

  app.get('/api/curriculum/modules/:id', async (req, res) => {
    try {
      const { id } = req.params;
      
      const [module] = await db.select()
        .from(curriculumModules)
        .where(eq(curriculumModules.id, id));
        
      if (!module) {
        return res.status(404).json({ message: 'Module not found' });
      }
      
      // Get activities for this module
      const moduleActivities = await db.select()
        .from(activities)
        .where(eq(activities.moduleId, id));
      
      res.json({ ...module, activities: moduleActivities });
    } catch (error) {
      console.error('Error fetching curriculum module:', error);
      res.status(500).json({ message: 'Failed to fetch curriculum module' });
    }
  });

  app.get('/api/curriculum/activities/:id', async (req, res) => {
    try {
      const { id } = req.params;
      
      const [activity] = await db.select()
        .from(activities)
        .where(eq(activities.id, id));
        
      if (!activity) {
        return res.status(404).json({ message: 'Activity not found' });
      }
      
      res.json(activity);
    } catch (error) {
      console.error('Error fetching activity:', error);
      res.status(500).json({ message: 'Failed to fetch activity' });
    }
  });

  // Child progress tracking
  app.get('/api/children/:childId/progress', isAuthenticated, async (req: any, res) => {
    try {
      const { childId } = req.params;
      
      const progress = await db.select()
        .from(curriculumProgress)
        .where(eq(curriculumProgress.childId, childId));
      
      res.json(progress);
    } catch (error) {
      console.error('Error fetching child progress:', error);
      res.status(500).json({ message: 'Failed to fetch child progress' });
    }
  });

  app.post('/api/children/:childId/progress', isAuthenticated, async (req: any, res) => {
    try {
      const { childId } = req.params;
      const { moduleId, activityId, status, mastery, timeSpentMin, engagementScore } = req.body;
      
      // Check if progress already exists
      const whereConditions = [
        eq(curriculumProgress.childId, childId),
        eq(curriculumProgress.moduleId, moduleId)
      ];
      
      if (activityId) {
        whereConditions.push(eq(curriculumProgress.activityId, activityId));
      }
      
      const existingProgress = await db.select()
        .from(curriculumProgress)
        .where(and(...whereConditions));
        
      let result;
      
      if (existingProgress.length > 0) {
        // Update existing progress
        [result] = await db.update(curriculumProgress)
          .set({
            status,
            mastery,
            timeSpentMin,
            engagementScore,
            completedAt: status === 'completed' ? new Date() : null,
            updatedAt: new Date()
          })
          .where(eq(curriculumProgress.id, existingProgress[0].id))
          .returning();
      } else {
        // Insert new progress
        [result] = await db.insert(curriculumProgress)
          .values({
            childId,
            moduleId,
            activityId,
            status,
            mastery,
            timeSpentMin,
            engagementScore,
            completedAt: status === 'completed' ? new Date() : null
          })
          .returning();
      }
      
      res.json(result);
    } catch (error) {
      console.error('Error updating child progress:', error);
      res.status(500).json({ message: 'Failed to update child progress' });
    }
  });

  // Forum routes
  app.get("/api/forum-categories", async (req, res) => {
    try {
      const categories = await storage.getForumCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching forum categories:", error);
      res.status(500).json({ message: "Failed to fetch forum categories" });
    }
  });

  app.get("/api/forum-posts/:categoryId", async (req, res) => {
    try {
      const { categoryId } = req.params;
      const posts = await storage.getForumPosts(categoryId);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching forum posts:", error);
      res.status(500).json({ message: "Failed to fetch forum posts" });
    }
  });

  app.post("/api/forum-posts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const postData = req.body; // TODO: Add schema validation
      const post = await storage.createForumPost(userId, postData);
      res.json(post);
    } catch (error) {
      console.error("Error creating forum post:", error);
      res.status(500).json({ message: "Failed to create forum post" });
    }
  });

  // Local Events routes
  app.get("/api/local-events", async (req, res) => {
    try {
      const { location } = req.query;
      const events = await storage.getLocalEvents(location as string);
      res.json(events);
    } catch (error) {
      console.error("Error fetching local events:", error);
      res.status(500).json({ message: "Failed to fetch local events" });
    }
  });

  app.post("/api/local-events", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const eventData = req.body; // TODO: Add schema validation
      const event = await storage.createLocalEvent(userId, eventData);
      res.json(event);
    } catch (error) {
      console.error("Error creating local event:", error);
      res.status(500).json({ message: "Failed to create local event" });
    }
  });

  // Destination routes
  app.get("/api/destinations", async (req, res) => {
    try {
      const destinations = await storage.getDestinations();
      res.json(destinations);
    } catch (error) {
      console.error("Error fetching destinations:", error);
      res.status(500).json({ message: "Failed to fetch destinations" });
    }
  });

  app.get("/api/destinations/popular", async (req, res) => {
    try {
      const destinations = await storage.getPopularDestinations();
      res.json(destinations);
    } catch (error) {
      console.error("Error fetching popular destinations:", error);
      res.status(500).json({ message: "Failed to fetch popular destinations" });
    }
  });

  // Location routes
  app.get("/api/user-location", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const location = await storage.getUserLocation(userId);
      res.json(location);
    } catch (error) {
      console.error("Error fetching user location:", error);
      res.status(500).json({ message: "Failed to fetch user location" });
    }
  });

  app.put("/api/user-location", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const locationData = req.body; // TODO: Add schema validation
      const location = await storage.updateUserLocation(userId, locationData);
      res.json(location);
    } catch (error) {
      console.error("Error updating user location:", error);
      res.status(500).json({ message: "Failed to update user location" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
