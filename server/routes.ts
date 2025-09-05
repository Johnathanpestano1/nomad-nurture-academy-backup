import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { requireAIAccess, trackAIUsage } from "./middleware/ai-permissions.js";
import aiPermissionsRouter from "./routes/ai-permissions.js";
import aiHealthRouter from "./routes/ai-health";
import { createAIRateLimiter, globalAIRateLimiter } from "./middleware/ai-rate-limiter";
import { aiClient } from "./services/ai-client";
import { tokenTracker } from "./services/token-tracker";
import { AIProvider, getRecommendedProvider } from "./config/ai-config";
import { contentIngestion } from "./contentIngestion";
import { AssessmentService } from "./services/assessment-service";
import { 
  insertChildProfileSchema,
  insertCurriculumModuleSchema,
  insertActivitySchema,
  insertAssessmentSchema,
  onboardingProgress,
  sampleActivities,
  trialActivityAttempts
} from "@shared/schema";
import { db, pool } from "./db";
import { 
  curriculumModules, 
  activities, 
  activityProgress,
  assessments,
  assessmentAttempts,
  children,
  achievements,
  pricingPlans,
  subscriptionDiscounts,
  userSubscriptions,
  billingTransactions
} from "@shared/schema";
import { eq, and, sql, desc, gte } from "drizzle-orm";
import { z } from "zod";
import Stripe from "stripe";
import { nanoid } from "nanoid";
import { PricingCalculator, type PricingInput } from "./lib/pricing/calculator";

// Initialize Stripe only if key is available
let stripe: Stripe | null = null;
if (process.env.STRIPE_SECRET_KEY) {
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2025-08-27.basil",
  });
  console.log('✓ Stripe initialized');
} else {
  console.warn('⚠️  STRIPE_SECRET_KEY not found, payment features will be disabled');
}
import { Router } from 'express';
import { CurriculumImporter } from './contentImporter';
import { assessmentEngine } from './assessmentEngine';
import stripeRoutes from './routes/stripe';
import { voiceRoutes } from './routes/voice';
import { nluRoutes } from './routes/nlu';
import { parentalPoliciesRoutes } from './routes/parental-policies';
import { notifyEmailCapture, notifyNewSubscription } from './services/slack';
import { sendUserSignupNotification, sendSubscriptionNotification } from './services/slackNotifications';
import { analyticsRoutes } from './routes/analytics';
import aiRoutes from './routes/ai';
import aiAnalyticsRoutes from './routes/ai-analytics';
import aiDemoRoutes from './routes/ai-demo';
import childAiPreferencesRoutes from './routes/child-ai-preferences';
import lessonsRoutes from './routes/lessons';
import assessmentEngineRoutes from './routes/assessment-engine';
import enhancedAiRoutes from './routes/enhanced-ai-routes.js';
import dualAiRoutes from './routes/dual-ai';
import demoDualAiRoutes from './routes/demo-dual-ai';
import curriculumRoutes from './routes/curriculum';
import enhancedDualAiRoutes from './routes/enhanced-dual-ai';
import demoAuthRoutes from './routes/demo-auth';
import aiChatRoutes from './routes/ai-chat';
import aiEducationRoutes from './routes/ai-education';
import aiVoiceRoutes from './routes/ai-voice-routes.js';
import monitoringDashboardRoutes from './routes/monitoring-dashboard.js';
import lessonDeliveryRoutes from './routes/lesson-routes';
import aiLessonHelpRoutes from './routes/ai-lesson-help';
import aiUsageAnalyticsRoutes from './routes/ai-usage-analytics';
import cmsRoutes from './routes/cms';
import assessmentRoutes from './routes/assessment-routes';
import { registerChildProfileRoutes } from "./routes/child-profiles";
import { sendErrorResponse, AppError } from "./utils/error-handler";

const router = Router();

// Stripe is initialized in the imports above

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // AI Management and Health Check Routes
  app.use('/api/ai-health', aiHealthRouter);
  
  // Global AI rate limiting middleware
  app.use('/api/ai-chat', globalAIRateLimiter);
  
  // Content management routes removed for now

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Handle demo users without database access
      if (userId === "demo-user-123") {
        console.log("🎭 Returning demo user data (no database required)");
        const { demoStorage } = await import('./demoStorage');
        const demoChildren = demoStorage.getChildren(userId);
        const demoUser = {
          id: "demo-user-123",
          email: "demo@nomadnurture.com",
          firstName: "Demo",
          lastName: "User",
          name: "Demo User",
          role: "parent",
          profileImageUrl: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          childProfiles: demoChildren.map(child => ({
            id: child.id,
            name: child.name,
            ageBand: child.age >= 2 && child.age <= 4 ? "2-4" : 
                     child.age >= 5 && child.age <= 7 ? "5-7" : "8-12",
            currentGrade: child.gradeLevel || `Grade ${child.age - 5}`,
            learningStyle: child.learningStyle || "visual",
            timezone: "UTC",
            preferredCurriculum: "US"
          }))
        };
        return res.json(demoUser);
      }

      // Regular database-based user lookup for non-demo users
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Get child profiles for parents
      let childProfiles: any[] = [];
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

  // Parent Dashboard Setup
  app.post('/api/parent-dashboard/setup-password', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { password, childId } = req.body;

      if (!password || password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters long' });
      }

      if (!childId) {
        return res.status(400).json({ message: 'Child ID is required' });
      }

      // In a production app, you would:
      // 1. Hash the password with bcrypt
      // 2. Store it in a parent_security table
      // For now, we'll simulate success and store in session
      console.log(`Setting up parent dashboard password for user ${userId}, child ${childId}`);
      
      // Store the hashed password in the user's session/database
      // This would be properly encrypted in production
      // await storage.setParentDashboardPassword(userId, hashedPassword);

      res.json({ 
        success: true,
        message: 'Parent dashboard password configured successfully'
      });
    } catch (error) {
      console.error('Error setting up parent dashboard password:', error);
      res.status(500).json({ message: 'Failed to set up parent dashboard password' });
    }
  });

  // Parent Dashboard Password Verification
  app.post('/api/parent-dashboard/verify-password', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { password } = req.body;

      if (!password) {
        return res.status(400).json({ message: 'Password is required' });
      }

      // In production, you would:
      // 1. Retrieve the hashed password from database
      // 2. Use bcrypt.compare(password, hashedPassword)
      // For now, we'll simulate verification (in a real app, passwords would be hashed)
      console.log(`Verifying parent dashboard password for user ${userId}`);
      
      // Simulate password verification
      // In production: const storedHash = await storage.getParentDashboardPassword(userId);
      // const isValid = await bcrypt.compare(password, storedHash);
      
      // For demo purposes, accept any password of 6+ characters
      // In production, this would check against the stored hashed password
      const isValid = password.length >= 6;
      
      if (isValid) {
        res.json({ 
          success: true,
          message: 'Password verified successfully'
        });
      } else {
        res.status(401).json({ 
          success: false,
          message: 'Invalid password'
        });
      }
    } catch (error) {
      console.error('Error verifying parent dashboard password:', error);
      res.status(500).json({ message: 'Failed to verify password' });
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
  // Progress tracking using activity progress
  app.get("/api/child-progress/:childId", isAuthenticated, async (req, res) => {
    try {
      const { childId } = req.params;
      const progress = await storage.getActivityProgress(childId);
      res.json(progress);
    } catch (error) {
      console.error("Error fetching child progress:", error);
      res.status(500).json({ message: "Failed to fetch child progress" });
    }
  });

  app.put("/api/child-progress/:childId/:activityId", isAuthenticated, async (req, res) => {
    try {
      const { childId, activityId } = req.params;
      const updates = req.body;
      const progress = await storage.updateActivityProgress(childId, activityId, updates);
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

  // Child progress tracking using activityProgress table
  app.get('/api/children/:childId/progress', isAuthenticated, async (req: any, res) => {
    try {
      const { childId } = req.params;

      const progress = await db.select()
        .from(activityProgress)
        .where(eq(activityProgress.childId, childId));

      res.json(progress);
    } catch (error) {
      console.error('Error fetching child progress:', error);
      res.status(500).json({ message: 'Failed to fetch child progress' });
    }
  });

  app.post('/api/children/:childId/progress', isAuthenticated, async (req: any, res) => {
    try {
      const { childId } = req.params;
      const { activityId, status, mastery, timeSpentMin, engagementScore } = req.body;

      // Check if progress already exists
      const existingProgress = await db.select()
        .from(activityProgress)
        .where(and(
          eq(activityProgress.childId, childId),
          eq(activityProgress.activityId, activityId)
        ));

      let result;

      if (existingProgress.length > 0) {
        // Update existing progress
        [result] = await db.update(activityProgress)
          .set({
            status,
            mastery,
            timeSpentMin,
            engagementScore,
            completedAt: status === 'completed' ? new Date() : null,
            updatedAt: new Date()
          })
          .where(eq(activityProgress.id, existingProgress[0].id))
          .returning();
      } else {
        // Insert new progress
        [result] = await db.insert(activityProgress)
          .values({
            childId,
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

  // Child Dashboard specific API routes

  // The /api/children route is handled by child-profiles.ts which uses demoStorage properly
  // Removing duplicate route to avoid conflicts

  // Curriculum modules for dashboard (expects /api/curriculum-modules)
  app.get('/api/curriculum-modules', async (req, res) => {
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

  // Activities for dashboard (expects /api/activities)
  app.get('/api/activities', async (req, res) => {
    try {
      const { ageBand, subject, kind } = req.query;

      let query = db.select().from(activities).$dynamic();

      if (ageBand) {
        query = query.where(eq(activities.ageBand, ageBand as any));
      }

      const activityList = await query;
      res.json(activityList);
    } catch (error) {
      console.error('Error fetching activities:', error);
      res.status(500).json({ message: 'Failed to fetch activities' });
    }
  });

  // Activity progress for dashboard (expects /api/activity-progress/:childId)
  app.get('/api/activity-progress/:childId', isAuthenticated, async (req: any, res) => {
    try {
      const { childId } = req.params;

      const progress = await db.select()
        .from(activityProgress)
        .where(eq(activityProgress.childId, childId));

      res.json(progress);
    } catch (error) {
      console.error('Error fetching activity progress:', error);
      res.status(500).json({ message: 'Failed to fetch activity progress' });
    }
  });

  // Create/update activity progress (expects POST /api/activity-progress/:childId/:activityId)
  app.post('/api/activity-progress/:childId/:activityId', isAuthenticated, async (req: any, res) => {
    try {
      const { childId, activityId } = req.params;
      const { status, mastery = 0, timeSpentMin = 0 } = req.body;

      // Check if progress already exists
      const existingProgress = await db.select()
        .from(activityProgress)
        .where(and(
          eq(activityProgress.childId, childId),
          eq(activityProgress.activityId, activityId)
        ));

      let result;

      if (existingProgress.length > 0) {
        // Update existing progress
        [result] = await db.update(activityProgress)
          .set({
            status,
            mastery,
            timeSpentMin,
            updatedAt: new Date()
          })
          .where(eq(activityProgress.id, existingProgress[0].id))
          .returning();
      } else {
        // Insert new progress
        [result] = await db.insert(activityProgress)
          .values({
            childId,
            activityId,
            status,
            mastery,
            timeSpentMin
          })
          .returning();
      }

      res.json(result);
    } catch (error) {
      console.error('Error updating activity progress:', error);
      res.status(500).json({ message: 'Failed to update activity progress' });
    }
  });

  // Pricing API routes
  app.get('/api/pricing/plans', async (req, res) => {
    try {
      // Use simplified two-tier pricing plans
      const plans = [
        {
          id: 'explorer',
          name: 'explorer',
          displayName: 'Explorer',
          description: 'Perfect for getting started - FREE forever',
          basePriceUsd: 0,
          includedChildren: 1,
          additionalChildPriceUsd: 0,
          dailyTokenLimit: 10000,
          dailyRequestLimit: 20,
          features: [
            '10,000 tokens per day per child',
            '20 AI requests per day per child',
            'Voice AI tutoring',
            'Single country curriculum',
            'Advanced analytics',
            'Progress exports',
            'Email support'
          ],
          isActive: true
        },
        {
          id: 'global-citizen',
          name: 'global-citizen',
          displayName: 'Global Citizen',
          description: 'Unlimited AI-powered learning',
          basePriceUsd: 1280, // $12.80 per month per child
          includedChildren: 1,
          additionalChildPriceUsd: 0,
          dailyTokenLimit: null, // unlimited
          dailyRequestLimit: null, // unlimited
          features: [
            'Unlimited AI use (fair use policy)',
            'Text + Voice AI tutoring',
            'All curricula (AU/UK/US)',
            'Adaptive assessments',
            'Advanced analytics',
            'Full offline mode',
            'Portfolio exports',
            'Priority support'
          ],
          isActive: true
        }
      ];
      res.json(plans);
    } catch (error) {
      console.error('Error fetching pricing plans:', error);
      res.status(500).json({ message: 'Failed to fetch pricing plans' });
    }
  });

  app.post('/api/pricing/calculate', async (req, res) => {
    try {
      const { planName, childrenCount, billingPeriod } = req.body;

      if (!planName || !childrenCount) {
        return res.status(400).json({ error: 'Missing required parameters' });
      }

      // Import pricing functions
      const { calculateTotalPrice, calculateSiblingDiscount } = await import('@shared/types/pricing');
      
      // Create pricing plans for calculator
      const plans = [
        {
          id: 'explorer',
          name: 'explorer',
          displayName: 'Explorer',
          description: 'Perfect for getting started',
          pricePerChildUsd: '0.00', // Free plan
          monthlyPriceCents: 0,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'global-citizen',
          name: 'global-citizen',
          displayName: 'Global Citizen',
          description: 'Complete worldschooling solution',
          pricePerChildUsd: '37.50', // $37.50 per month per child
          monthlyPriceCents: 3750,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      const discounts = [
        {
          id: 'sibling-discount',
          discountType: 'sibling',
          discountValue: 5,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'quarterly-discount',
          discountType: 'upfront',
          billingPeriod: 'quarter',
          discountValue: 5,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'semi-annual-discount',
          discountType: 'upfront',
          billingPeriod: 'semi-annual',
          discountValue: 10,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'annual-discount',
          discountType: 'upfront',
          billingPeriod: 'annual',
          discountValue: 20,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      // Find the selected plan
      const selectedPlan = plans.find(p => p.name === planName);
      if (!selectedPlan) {
        return res.status(400).json({ error: 'Invalid plan' });
      }

      // Calculate pricing based on new model
      const basePrice = selectedPlan.monthlyPriceCents || 0;
      const totalPrice = calculateTotalPrice(parseInt(childrenCount), basePrice);
      const siblingDiscount = calculateSiblingDiscount(parseInt(childrenCount));
      
      const result = {
        planName,
        childrenCount: parseInt(childrenCount),
        billingPeriod: 'monthly', // Simplified to monthly
        baseCostPerChild: basePrice / 100,
        baseCostTotal: (basePrice * parseInt(childrenCount)) / 100,
        subtotal: (basePrice * parseInt(childrenCount)) / 100,
        siblingDiscount: {
          percentage: siblingDiscount,
          amount: ((basePrice * parseInt(childrenCount)) * siblingDiscount / 100) / 100
        },
        termDiscount: {
          percentage: 0,
          amount: 0
        },
        totalDiscount: ((basePrice * parseInt(childrenCount)) * siblingDiscount / 100) / 100,
        finalAmount: totalPrice / 100,
        effectiveMonthlyRate: totalPrice / 100,
        appliedDiscounts: siblingDiscount > 0 ? [{
          type: 'sibling',
          description: `${siblingDiscount}% discount for ${childrenCount} children`,
          percentage: siblingDiscount,
          amount: ((basePrice * parseInt(childrenCount)) * siblingDiscount / 100) / 100
        }] : []
      };

      res.json(result);
    } catch (error) {
      console.error('Pricing calculation error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Pricing checkout route - creates Stripe checkout session
  app.post('/api/pricing/create-checkout', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { planName, childrenCount, billingPeriod } = req.body;

      if (!planName || !childrenCount || !billingPeriod) {
        return res.status(400).json({ error: 'Missing required parameters' });
      }

      // Get user info
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Calculate pricing
      const plans = [
        {
          id: 'explorer',
          name: 'explorer',
          displayName: 'Explorer',
          description: 'Perfect for getting started',
          pricePerChildUsd: '0.00',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'global-citizen',
          name: 'global-citizen',
          displayName: 'Global Citizen',
          description: 'Complete worldschooling solution',
          pricePerChildUsd: '37.50', // $37.50 per month per child
          monthlyPriceCents: 3750,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      const discounts = [
        {
          id: 'sibling-discount',
          discountType: 'sibling',
          discountValue: 5,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'quarterly-discount',
          discountType: 'upfront',
          billingPeriod: 'quarter',
          discountValue: 5,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'semi-annual-discount',
          discountType: 'upfront',
          billingPeriod: 'semi-annual',
          discountValue: 10,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'annual-discount',
          discountType: 'upfront',
          billingPeriod: 'annual',
          discountValue: 20,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      const calculator = new PricingCalculator(plans, discounts);
      const pricing = calculator.calculate({
        planName,
        childrenCount: parseInt(childrenCount),
        billingPeriod
      });

      // For free plan, redirect to onboarding
      if (planName === 'explorer') {
        return res.json({ 
          sessionUrl: '/onboarding',
          planName: 'explorer',
          amount: 0
        });
      }

      // Create Stripe checkout session for paid plans
      if (!stripe) {
        return res.status(500).json({ 
          error: 'Payment processing not available. Stripe is not configured.' 
        });
      }

      const successUrl = `${req.protocol}://${req.get('host')}/success?session_id={CHECKOUT_SESSION_ID}`;
      const cancelUrl = `${req.protocol}://${req.get('host')}/pricing`;

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [{
          price_data: {
            currency: 'usd',
            product_data: {
              name: `Nomad Nurture Academy - ${pricing.planName}`,
              description: `${childrenCount} ${childrenCount === 1 ? 'child' : 'children'}, ${billingPeriod} billing`,
            },
            unit_amount: pricing.finalAmount,
            recurring: {
              interval: billingPeriod === 'month' ? 'month' : 
                       billingPeriod === 'quarter' ? 'month' :
                       billingPeriod === 'semi-annual' ? 'month' : 'year',
              interval_count: billingPeriod === 'month' ? 1 : 
                             billingPeriod === 'quarter' ? 3 :
                             billingPeriod === 'semi-annual' ? 6 : 1
            }
          },
          quantity: 1,
        }],
        mode: 'subscription',
        success_url: successUrl,
        cancel_url: cancelUrl,
        customer_email: user.email || undefined,
        metadata: {
          userId,
          planName,
          childrenCount: childrenCount.toString(),
          billingPeriod
        },
        subscription_data: {
          trial_period_days: 14,
          metadata: {
            userId,
            planName,
            childrenCount: childrenCount.toString(),
            billingPeriod
          }
        }
      });

      res.json({ 
        sessionUrl: session.url,
        sessionId: session.id,
        planName,
        amount: pricing.finalAmount
      });

    } catch (error) {
      console.error('Error creating checkout session:', error);
      res.status(500).json({ error: 'Failed to create checkout session' });
    }
  });

  // Subscription management routes
  app.post('/api/subscriptions/create', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { planName, childrenCount, billingPeriod } = req.body;

      // Calculate pricing using in-memory data
      const plans = [
        { name: 'free', basePriceUsd: 0, additionalChildPriceUsd: 0 },
        { name: 'pro', basePriceUsd: 1600, additionalChildPriceUsd: 0 }
      ];
      const discounts = [
        { discountType: 'sibling', discountValue: 5, isActive: true },
        { discountType: 'upfront', billingPeriod: 'quarterly', discountValue: 10, isActive: true },
        { discountType: 'upfront', billingPeriod: 'semi_annual', discountValue: 15, isActive: true },
        { discountType: 'upfront', billingPeriod: 'annual', discountValue: 20, isActive: true }
      ];
      const plansMap = new Map(plans.map(p => [p.name, {
        id: p.name,
        name: p.name,
        displayName: p.name,
        description: '',
        basePriceUsd: p.basePriceUsd,
        includedChildren: 1,
        additionalChildPriceUsd: p.additionalChildPriceUsd,
        features: {}
      }]));
      const calculator = new PricingCalculator(plansMap, discounts);
      const pricing = calculator.calculate({ planName, childrenCount, billingPeriod });

      // Get or create Stripe customer
      if (!stripe) {
        return res.status(500).json({ 
          error: 'Payment processing not available. Stripe is not configured.' 
        });
      }

      const user = await storage.getUser(userId);
      let customerId = user?.stripeCustomerId;

      if (!customerId) {
        const customer = await stripe.customers.create({
          email: user?.email || undefined,
          metadata: { userId }
        });
        customerId = customer.id;
        // Update user with Stripe customer ID
        await storage.updateUser(userId, { stripeCustomerId: customerId });
      }

      // Create Stripe subscription
      const intervalMap = {
        monthly: { interval: 'month' as const, interval_count: 1 },
        quarterly: { interval: 'month' as const, interval_count: 3 },
        semi_annual: { interval: 'month' as const, interval_count: 6 },
        annual: { interval: 'year' as const, interval_count: 1 }
      };

      const { interval, interval_count } = intervalMap[billingPeriod as keyof typeof intervalMap];

      const subscription = await stripe.subscriptions.create({
        customer: customerId,
        items: [{
          price_data: {
            currency: 'usd',
            product_data: {
              name: `Nomad Nurture Academy - ${planName}`,
              description: `${childrenCount} children, ${billingPeriod} billing`
            },
            unit_amount: pricing.finalAmount,
            recurring: { interval, interval_count }
          }
        }],
        trial_period_days: planName !== 'free' ? 14 : undefined,
        payment_behavior: 'default_incomplete',
        expand: ['latest_invoice.payment_intent']
      });

      // Save subscription to database
      const plan = plans.find(p => p.name === planName);
      if (plan) {
        await db.insert(userSubscriptions).values({
          userId,
          pricingPlanId: plan.id,
          childrenCount,
          billingPeriod,
          baseAmountUsd: pricing.subtotal,
          discountAmountUsd: pricing.totalDiscount,
          finalAmountUsd: pricing.finalAmount,
          status: 'trialing',
          trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + (billingPeriod === 'annual' ? 365 : 30) * 24 * 60 * 60 * 1000),
          stripeSubscriptionId: subscription.id,
          appliedDiscounts: pricing.appliedDiscounts
        });

        // Send Slack notification for new subscription
        await notifyNewSubscription({
          email: user.email,
          plan: `${plan.displayName} (${billingPeriod})`,
          tier: planName === 'explorer' ? 'free' : planName === 'global-citizen' ? 'premium' : 'basic',
          amount: pricing.finalAmount,
          childProfiles: childrenCount
        });
      }

      res.json({
        subscriptionId: subscription.id,
        clientSecret: subscription.latest_invoice?.payment_intent?.client_secret,
        trialDays: 14
      });
    } catch (error) {
      console.error('Error creating subscription:', error);
      res.status(500).json({ message: 'Failed to create subscription' });
    }
  });

  app.get('/api/subscription/info', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;

      const [subscription] = await db.select()
        .from(userSubscriptions)
        .where(eq(userSubscriptions.userId, userId))
        .orderBy(userSubscriptions.createdAt);

      if (!subscription) {
        return res.json({ plan: 'free', status: 'none' });
      }

      const plan = await db.select()
        .from(pricingPlans)
        .where(eq(pricingPlans.id, subscription.pricingPlanId));

      res.json({
        plan: plan[0]?.name || 'free',
        status: subscription.status,
        trialEndsAt: subscription.trialEndsAt,
        currentPeriodEnd: subscription.currentPeriodEnd,
        billingPeriod: subscription.billingPeriod,
        childrenCount: subscription.childrenCount,
        finalAmount: subscription.finalAmountUsd
      });
    } catch (error) {
      console.error('Error fetching subscription info:', error);
      res.status(500).json({ message: 'Failed to fetch subscription info' });
    }
  });

  // Content ingestion route (admin only for now)
  app.post('/api/admin/ingest-content', async (req, res) => {
    try {
      await contentIngestion.ingestAllContent();
      res.json({ message: 'Content ingestion completed successfully' });
    } catch (error: any) {
      console.error('Error during content ingestion:', error);
      res.status(500).json({ message: 'Content ingestion failed', error: error?.message || 'Unknown error' });
    }
  });

  // AI Usage Analytics routes
  app.get('/api/ai-usage/analytics/:childId/:timeRange', isAuthenticated, async (req: any, res) => {
    try {
      const { childId, timeRange } = req.params;
      const userId = req.user.claims.sub;

      // Calculate date range
      const now = new Date();
      const daysBack = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
      const startDate = new Date(now.getTime() - (daysBack * 24 * 60 * 60 * 1000));

      // Get AI usage data
      const usageData = await db.select()
        .from(aiUsage)
        .where(and(
          eq(aiUsage.childId, childId),
          gte(aiUsage.createdAt, startDate)
        ))
        .orderBy(desc(aiUsage.createdAt));

      // Get conversation data
      const conversations = await db.select()
        .from(aiConversations)
        .where(and(
          eq(aiConversations.childId, childId),
          gte(aiConversations.createdAt, startDate)
        ))
        .orderBy(desc(aiConversations.lastMessageAt));

      // Process analytics
      const analytics = {
        childId,
        thisMonth: {
          totalConversations: conversations.length,
          totalTokens: usageData.reduce((sum, usage) => sum + usage.tokensUsed, 0),
          totalCostCents: usageData.reduce((sum, usage) => sum + usage.costCents, 0),
          deepseekUsage: {
            conversations: usageData.filter(u => u.modelUsed === 'deepseek').length,
            tokens: usageData.filter(u => u.modelUsed === 'deepseek').reduce((sum, u) => sum + u.tokensUsed, 0),
            costCents: usageData.filter(u => u.modelUsed === 'deepseek').reduce((sum, u) => sum + u.costCents, 0)
          },
          openaiUsage: {
            conversations: usageData.filter(u => u.modelUsed === 'openai').length,
            tokens: usageData.filter(u => u.modelUsed === 'openai').reduce((sum, u) => sum + u.tokensUsed, 0),
            costCents: usageData.filter(u => u.modelUsed === 'openai').reduce((sum, u) => sum + u.costCents, 0)
          },
          dailyUsage: [] // Could calculate daily breakdown here
        },
        limits: {
          dailyTokenLimit: 2000, // 2,000 tokens for Explorer
          dailyRequestLimit: 5, // 5 requests for Explorer
          monthlyBudgetCents: null
        },
        recentInteractions: conversations.slice(0, 10).map(conv => ({
          id: conv.id,
          type: conv.type,
          subject: conv.subjectArea || 'General',
          duration: 15, // Mock duration
          timestamp: conv.lastMessageAt?.toISOString() || conv.createdAt.toISOString(),
          model: conv.primaryProvider || 'deepseek',
          tokens: conv.totalTokens,
          costCents: Math.round(parseFloat(conv.totalCost.toString()) * 100)
        }))
      };

      res.json(analytics);
    } catch (error) {
      console.error('Error fetching AI usage analytics:', error);
      res.status(500).json({ message: 'Failed to fetch AI usage analytics' });
    }
  });

  // The /api/children route is handled by child-profiles.ts

  app.get('/api/learning/progress/:childId', isAuthenticated, async (req: any, res) => {
    try {
      const { childId } = req.params;
      
      // Get learning progress data
      const progressData = await db.select()
        .from(activityProgress)
        .where(eq(activityProgress.childId, childId))
        .orderBy(desc(activityProgress.completedAt));

      // Calculate overall progress
      const totalActivities = progressData.length;
      const completedActivities = progressData.filter(p => p.status === 'completed').length;
      const overallProgress = totalActivities > 0 ? Math.round((completedActivities / totalActivities) * 100) : 0;

      // Calculate subject progress
      const subjectMap = new Map();
      progressData.forEach(progress => {
        const subject = progress.subjectArea || 'General';
        if (!subjectMap.has(subject)) {
          subjectMap.set(subject, { total: 0, completed: 0 });
        }
        const data = subjectMap.get(subject);
        data.total++;
        if (progress.status === 'completed') data.completed++;
      });

      const subjectProgress = Array.from(subjectMap.entries()).map(([subject, data]) => ({
        subject,
        progress: data.total > 0 ? Math.round((data.completed / data.total) * 100) : 0,
        lessonsCompleted: data.completed,
        totalLessons: data.total
      }));

      const learningProgress = {
        childId,
        overallProgress,
        lessonsCompleted: completedActivities,
        totalLessons: totalActivities,
        timeSpentMinutes: progressData.reduce((sum, p) => sum + (p.timeSpentMinutes || 0), 0),
        averageScore: progressData.length > 0 
          ? Math.round(progressData.reduce((sum, p) => sum + (p.score || 0), 0) / progressData.length)
          : 0,
        subjectProgress
      };

      res.json(learningProgress);
    } catch (error) {
      console.error('Error fetching learning progress:', error);
      res.status(500).json({ message: 'Failed to fetch learning progress' });
    }
  });

  app.get('/api/ai-usage/export', isAuthenticated, async (req: any, res) => {
    try {
      const { childId, timeRange } = req.query;
      const userId = req.user.claims.sub;

      // Calculate date range
      const now = new Date();
      const daysBack = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
      const startDate = new Date(now.getTime() - (daysBack * 24 * 60 * 60 * 1000));

      // Get detailed usage data
      const usageData = await db.select()
        .from(aiUsage)
        .where(and(
          eq(aiUsage.childId, childId),
          gte(aiUsage.createdAt, startDate)
        ))
        .orderBy(desc(aiUsage.createdAt));

      // Generate CSV
      const csvHeaders = 'Date,Time,Model,Interaction Type,Tokens Used,Cost (USD),Subject\n';
      const csvRows = usageData.map(usage => {
        const date = new Date(usage.createdAt);
        return [
          date.toLocaleDateString(),
          date.toLocaleTimeString(),
          usage.modelUsed,
          usage.interactionType,
          usage.tokensUsed,
          (usage.costCents / 100).toFixed(4),
          (usage.educationalContext as any)?.subject || 'General'
        ].join(',');
      }).join('\n');

      const csvContent = csvHeaders + csvRows;

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=ai-usage-${childId}-${timeRange}.csv`);
      res.send(csvContent);
    } catch (error) {
      console.error('Error exporting usage report:', error);
      res.status(500).json({ message: 'Failed to export usage report' });
    }
  });

  // Assessment routes
  app.get('/api/assessments/:childId', isAuthenticated, async (req, res) => {
    try {
      const { childId } = req.params;
      const assessments = await storage.getAssessments(childId);
      res.json(assessments);
    } catch (error) {
      console.error('Error fetching assessments:', error);
      res.status(500).json({ message: 'Failed to fetch assessments' });
    }
  });

  app.post('/api/assessments', isAuthenticated, async (req: any, res) => {
    try {
      const assessmentData = insertAssessmentSchema.parse(req.body);
      const assessment = await storage.createAssessment(assessmentData);
      res.json(assessment);
    } catch (error) {
      console.error('Error creating assessment:', error);
      res.status(500).json({ message: 'Failed to create assessment' });
    }
  });

  app.put('/api/assessments/:id/result', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const { result, recommendedPath } = req.body;

      // Update assessment directly
      const [assessment] = await db.update(assessments)
        .set({ 
          result,
          recommendedPath,
          updatedAt: new Date()
        })
        .where(eq(assessments.id, id))
        .returning();

      if (!assessment) {
        return res.status(404).json({ message: 'Assessment not found' });
      }

      res.json(assessment);
    } catch (error) {
      console.error('Error updating assessment result:', error);
      res.status(500).json({ message: 'Failed to update assessment result' });
    }
  });

  // Assessment Generation Route
  app.post('/api/assessments/generate', isAuthenticated, async (req: any, res) => {
    try {
      const { subject, childId, difficulty, concepts, questionCount } = req.body;
      
      // Get child info for age band
      const [child] = await db.select().from(children).where(eq(children.id, childId));
      if (!child) {
        return res.status(404).json({ message: 'Child not found' });
      }
      
      const assessmentService = new AssessmentService();
      const ageBand = child.age <= 4 ? '2-4' : child.age <= 7 ? '5-7' : child.age <= 10 ? '8-10' : '11-12';
      const curriculum = (child.learningPreferences as any)?.preferredCurriculum || 'US';
      
      const questions = await assessmentService.generateAssessmentQuestions(
        subject,
        ageBand,
        curriculum,
        difficulty || 'medium',
        concepts || [],
        questionCount || 10
      );
      
      res.json({ questions });
    } catch (error) {
      console.error('Error generating assessment:', error);
      res.status(500).json({ message: 'Failed to generate assessment questions' });
    }
  });

  // Assessment Grading Route
  app.post('/api/assessments/grade', isAuthenticated, async (req: any, res) => {
    try {
      const { questions, responses, childId } = req.body;
      
      // Get child age
      const [child] = await db.select().from(children).where(eq(children.id, childId));
      if (!child) {
        return res.status(404).json({ message: 'Child not found' });
      }
      
      const assessmentService = new AssessmentService();
      const gradingResult = await assessmentService.gradeAssessment(
        questions,
        responses,
        child.age,
        childId
      );
      
      // Save assessment attempt if assessment ID provided
      if (req.body.assessmentId) {
        const attemptId = nanoid();
        await db.insert(assessmentAttempts).values({
          id: attemptId,
          childId,
          assessmentId: req.body.assessmentId,
          responses,
          aiGrading: gradingResult.gradingResults,
          score: gradingResult.totalScore.toString(),
          percentage: gradingResult.percentage.toString(),
          grade: gradingResult.grade,
          timeSpent: req.body.timeSpent || 0,
          feedback: gradingResult.feedback,
          strengths: gradingResult.analytics?.strengths || [],
          weaknesses: gradingResult.analytics?.weaknesses || [],
          recommendations: gradingResult.analytics?.recommendations || [],
          learningGaps: gradingResult.analytics?.learningGaps || [],
          conceptMastery: gradingResult.analytics?.conceptMastery || {},
          startedAt: new Date(req.body.startedAt || Date.now()),
          completedAt: new Date()
        });
        
        gradingResult.attemptId = attemptId;
      }
      
      res.json(gradingResult);
    } catch (error) {
      console.error('Error grading assessment:', error);
      res.status(500).json({ message: 'Failed to grade assessment' });
    }
  });

  // Assessment Analytics Route
  app.get('/api/assessments/analytics/:childId', isAuthenticated, async (req, res) => {
    try {
      const { childId } = req.params;
      const { subject, daysBack } = req.query;
      
      const assessmentService = new AssessmentService();
      
      // Get progress over time
      const progress = subject ? 
        await assessmentService.trackProgressOverTime(
          childId, 
          subject as string,
          parseInt(daysBack as string) || 30
        ) : null;
      
      // Get recent assessment history
      const history = await assessmentService.getChildAssessmentHistory(childId, subject as string);
      
      // Get concept mastery from recent attempts
      const recentAttempt = await db
        .select()
        .from(assessmentAttempts)
        .where(eq(assessmentAttempts.childId, childId))
        .orderBy(desc(assessmentAttempts.completedAt))
        .limit(1);
      
      const analytics = {
        progress,
        history,
        recentPerformance: recentAttempt[0] ? {
          score: recentAttempt[0].score,
          percentage: recentAttempt[0].percentage,
          grade: recentAttempt[0].grade,
          strengths: recentAttempt[0].strengths,
          weaknesses: recentAttempt[0].weaknesses,
          recommendations: recentAttempt[0].recommendations,
          conceptMastery: recentAttempt[0].conceptMastery
        } : null
      };
      
      res.json(analytics);
    } catch (error) {
      console.error('Error fetching assessment analytics:', error);
      res.status(500).json({ message: 'Failed to fetch assessment analytics' });
    }
  });

  // Adaptive Assessment Generation Route
  app.post('/api/assessments/adaptive', isAuthenticated, async (req: any, res) => {
    try {
      const { childId, subject } = req.body;
      
      const assessmentService = new AssessmentService();
      const assessmentId = await assessmentService.createAdaptiveAssessment(childId, subject);
      
      // Fetch the created assessment
      const [assessment] = await db
        .select()
        .from(assessments)
        .where(eq(assessments.id, assessmentId));
      
      res.json(assessment);
    } catch (error) {
      console.error('Error creating adaptive assessment:', error);
      res.status(500).json({ message: 'Failed to create adaptive assessment' });
    }
  });

  // Learning Gap Analysis Route
  app.get('/api/assessments/learning-gaps/:childId', isAuthenticated, async (req, res) => {
    try {
      const { childId } = req.params;
      
      // Get all assessment attempts for analysis
      const attempts = await db
        .select()
        .from(assessmentAttempts)
        .where(eq(assessmentAttempts.childId, childId))
        .orderBy(desc(assessmentAttempts.completedAt))
        .limit(10);
      
      // Aggregate learning gaps
      const gapsMap = new Map<string, { mastery: number; count: number; activities: Set<string> }>();
      
      for (const attempt of attempts) {
        if (attempt.learningGaps) {
          for (const gap of attempt.learningGaps as any[]) {
            const existing = gapsMap.get(gap.concept);
            if (existing) {
              existing.mastery = (existing.mastery * existing.count + gap.mastery) / (existing.count + 1);
              existing.count++;
              gap.suggestedActivities?.forEach((a: string) => existing.activities.add(a));
            } else {
              gapsMap.set(gap.concept, {
                mastery: gap.mastery,
                count: 1,
                activities: new Set(gap.suggestedActivities || [])
              });
            }
          }
        }
      }
      
      // Convert to array and sort by mastery (lowest first)
      const learningGaps = Array.from(gapsMap.entries())
        .map(([concept, data]) => ({
          concept,
          mastery: Math.round(data.mastery),
          frequency: data.count,
          suggestedActivities: Array.from(data.activities)
        }))
        .sort((a, b) => a.mastery - b.mastery);
      
      res.json({ learningGaps });
    } catch (error) {
      console.error('Error analyzing learning gaps:', error);
      res.status(500).json({ message: 'Failed to analyze learning gaps' });
    }
  });

  // Enhanced curriculum achievement routes
  app.get('/api/children/:childId/curriculum-achievements', isAuthenticated, async (req, res) => {
    try {
      const { childId } = req.params;
      const achievements = await storage.getChildAchievements(childId);
      res.json(achievements);
    } catch (error) {
      console.error('Error fetching curriculum achievements:', error);
      res.status(500).json({ message: 'Failed to fetch curriculum achievements' });
    }
  });

  app.post('/api/children/:childId/curriculum-achievements', isAuthenticated, async (req, res) => {
    try {
      const { childId } = req.params;
      const { type, category, title, meta } = req.body;

      // Create an achievement if it doesn't exist and award it
      const achievement = await storage.awardAchievement(childId, type, meta?.location);

      res.json(achievement);
    } catch (error) {
      console.error('Error awarding curriculum achievement:', error);
      res.status(500).json({ message: 'Failed to award curriculum achievement' });
    }
  });

  // Standards mapping routes
  app.get('/api/standards/:region', async (req, res) => {
    try {
      const { region } = req.params;
      const { subject } = req.query;

      const mapping = await storage.getStandardsMapping(region.toUpperCase(), subject as string);
      res.json(mapping);
    } catch (error) {
      console.error('Error fetching standards mapping:', error);
      res.status(500).json({ message: 'Failed to fetch standards mapping' });
    }
  });

  // Onboarding routes
  app.post('/api/onboarding/complete', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const onboardingData = req.body;

      // Create child profile from onboarding data
      const childProfile = {
        name: onboardingData.childName,
        age: onboardingData.childAge,
        gender: onboardingData.childGender,
        learningStyle: onboardingData.learningStyle,
        interests: onboardingData.interests,
        educationalStandards: onboardingData.educationalStandards,
        focusAreas: onboardingData.focusAreas,
        culturalInterests: onboardingData.culturalInterests,
        currentLocation: onboardingData.currentLocation,
        plannedDestinations: onboardingData.plannedDestinations,
        primaryLanguage: onboardingData.primaryLanguage,
        additionalLanguages: onboardingData.additionalLanguages,
        learningGoals: onboardingData.learningGoals
      };

      const profile = await storage.createChildProfile(userId, childProfile);

      // Update user profile with family information
      await storage.updateUser(userId, {
        familyType: onboardingData.familyType,
        travelStyle: onboardingData.travelStyle,
        location: onboardingData.location,
        onboardingCompleted: true
      });

      // Create initial assessment for personalized path
      const ageBand = onboardingData.childAge >= 8 && onboardingData.childAge <= 12 ? 'tween_8_12' :
                      onboardingData.childAge >= 5 && onboardingData.childAge <= 7 ? 'junior_5_7' : 'toddler_2_4';

      const initialAssessment = {
        ageBand,
        domain: 'onboarding',
        title: 'Initial Onboarding Assessment',
        type: 'onboarding',
        questions: [],
        result: {
          learningStyle: onboardingData.learningStyle,
          interests: onboardingData.interests,
          focusAreas: onboardingData.focusAreas,
          ageLevel: onboardingData.childAge,
          standards: onboardingData.educationalStandards
        },
        recommendedPath: {
          ageBand,
          focusSubjects: onboardingData.focusAreas.slice(0, 3),
          learningPreferences: onboardingData.learningStyle,
          culturalContext: {
            location: onboardingData.currentLocation,
            interests: onboardingData.culturalInterests
          }
        }
      };

      await storage.createAssessment(initialAssessment);

      res.json({ 
        success: true, 
        message: 'Onboarding completed successfully',
        childProfile: profile,
        redirectTo: '/child-learning'
      });
    } catch (error) {
      console.error('Error completing onboarding:', error);
      res.status(500).json({ message: 'Failed to complete onboarding' });
    }
  });

  // Onboarding tracking routes
  app.post('/api/onboarding/track', async (req, res) => {
    try {
      const { sessionId, event, data, timestamp } = req.body;

      // Log tracking event (in-memory for now)
      console.log(`✅ Onboarding tracking: ${sessionId}`, {
        event,
        step: data?.step || 'landing',
        ageBand: data?.ageBand,
        activities: data?.activities || [],
        timestamp
      });

      // Send enhanced Slack notification for email captures
      if (event === 'email_captured' && data?.email) {
        await sendUserSignupNotification(data.email, req);
      }

      res.json({ success: true });
    } catch (error) {
      console.error('Error tracking onboarding:', error);
      res.status(500).json({ message: 'Failed to track onboarding' });
    }
  });

  app.post('/api/onboarding/progress', async (req, res) => {
    try {
      const { sessionId, currentStep, selectedAgeBand, completedActivities, responses, totalScore, totalStars, ageBand, childName, timeSpent, rewardLevel } = req.body;

      // Store onboarding progress with stars and achievements
      const progressData = {
        sessionId,
        currentStep,
        selectedAgeBand: selectedAgeBand || ageBand,
        completedActivities: completedActivities || [],
        responses,
        totalScore: totalScore || totalStars,
        totalStars,
        ageBand,
        childName,
        timeSpent,
        rewardLevel,
        timestamp: new Date().toISOString()
      };

      // Store in session for later retrieval after registration
      if (req.session) {
        req.session.onboardingProgress = progressData;
      }

      // Log for debugging
      console.log(`✅ Onboarding progress update: ${sessionId}`, progressData);

      res.json({ success: true, progressSaved: true });
    } catch (error) {
      console.error('Error updating onboarding progress:', error);
      res.status(500).json({ message: 'Failed to update progress' });
    }
  });

  // Get sample activities for age band
  app.get('/api/onboarding/sample-activities/:ageBand', async (req, res) => {
    try {
      const { ageBand } = req.params;

      const result = await pool.query(`
        SELECT * FROM sample_activities 
        WHERE age_band = $1 AND is_active = true 
        ORDER BY order_num
      `, [ageBand]);

      res.json(result.rows);
    } catch (error) {
      console.error('Error fetching sample activities:', error);
      res.status(500).json({ message: 'Failed to fetch sample activities' });
    }
  });

  // Record trial activity attempt
  app.post('/api/onboarding/trial-activity', async (req, res) => {
    try {
      const { sessionId, sampleActivityId, responses, timeSpentSec, engagementScore } = req.body;

      await pool.query(`
        INSERT INTO trial_activity_attempts 
        (session_id, sample_activity_id, responses, time_spent_sec, engagement_score, completed_at)
        VALUES ($1, $2, $3, $4, $5, NOW())
      `, [
        sessionId,
        sampleActivityId,
        JSON.stringify(responses),
        timeSpentSec,
        engagementScore
      ]);

      res.json({ success: true });
    } catch (error) {
      console.error('Error recording trial activity:', error);
      res.status(500).json({ message: 'Failed to record trial activity' });
    }
  });

  // Freemium system routes
  app.get('/api/subscription/info', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;

      // Mock subscription info - in real implementation this would check actual subscription
      const subscription = {
        tier: 'free', // free, premium, family
        status: 'active',
        validUntil: null,
        limits: {
          activitiesPerDay: 5,
          activitiesPerWeek: 25,
          activitiesPerMonth: 100,
          childrenMax: 1,
          features: ['basic_activities', 'progress_tracking']
        }
      };

      res.json(subscription);
    } catch (error) {
      sendErrorResponse(res, error, 'Failed to fetch subscription info');
    }
  });

  app.get('/api/freemium/usage', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;

      // Calculate usage from the current date
      const today = new Date();
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const startOfWeek = new Date(startOfDay);
      startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

      // Get child profiles for this user
      const childProfiles = await storage.getChildProfiles(userId);
      const childIds = childProfiles.map(c => c.id);

      // Mock activity counts - in real implementation, count from activity_usage table
      const usage = {
        activitiesToday: Math.floor(Math.random() * 3), // Random for demo
        activitiesThisWeek: Math.floor(Math.random() * 15),
        activitiesThisMonth: Math.floor(Math.random() * 50),
        childrenCount: childProfiles.length
      };

      res.json(usage);
    } catch (error) {
      sendErrorResponse(res, error, 'Failed to fetch usage info');
    }
  });

  app.post('/api/freemium/record-activity', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { childId, activityId, activityType } = req.body;

      // In real implementation, record this in activity_usage table
      // For now, just return success
      console.log(`Recording activity for child ${childId}: ${activityType} (${activityId})`);

      res.json({ success: true });
    } catch (error) {
      console.error('Error recording activity:', error);
      res.status(500).json({ message: 'Failed to record activity' });
    }
  });

  // Parent security setup
  app.post('/api/parent/setup-security', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { password, securityQuestion, securityAnswer } = req.body;

      // In a real implementation, we would:
      // 1. Hash the password with bcrypt
      // 2. Store the hashed password and security Q&A in a parent_security table
      // For now, we'll just simulate success
      console.log(`Setting up parent dashboard security for user ${userId}`);

      // Store in session or database
      // await storage.setParentSecurity(userId, hashedPassword, securityQuestion, hashedAnswer);

      res.json({ 
        success: true,
        message: 'Parent dashboard security configured successfully'
      });
    } catch (error) {
      console.error('Error setting up parent security:', error);
      res.status(500).json({ message: 'Failed to set up parent security' });
    }
  });

  // Setup parent dashboard security
  app.post('/api/parent/setup-security', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { password, securityQuestion, securityAnswer } = req.body;

      // In a real implementation, we would:
      // 1. Hash the password with bcrypt
      // 2. Store the hashed password and security Q&A in a parent_security table
      // For now, we'll just simulate success
      console.log(`Setting up parent dashboard security for user ${userId}`);

      // Store in session or database
      // await storage.setParentSecurity(userId, hashedPassword, securityQuestion, hashedAnswer);

      res.json({ 
        success: true,
        message: 'Parent dashboard security configured successfully'
      });
    } catch (error) {
      console.error('Error setting up parent security:', error);
      res.status(500).json({ message: 'Failed to set up parent security' });
    }
  });

  // Complete subscription onboarding
  app.post('/api/onboarding/complete-subscription', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { childId, allChildrenIds, completedAt } = req.body;

      // Validate that the number of children matches the subscription
      const [userSubscription] = await db
        .select()
        .from(userSubscriptions)
        .where(eq(userSubscriptions.userId, userId));

      if (userSubscription) {
        const expectedChildren = userSubscription.childrenCount || 1;
        const actualChildren = allChildrenIds ? allChildrenIds.length : 1;
        
        if (actualChildren !== expectedChildren) {
          console.warn(`❌ Children count mismatch: expected ${expectedChildren}, got ${actualChildren}`);
          return res.status(400).json({ 
            message: `Subscription requires ${expectedChildren} children, but ${actualChildren} were created.`,
            expectedChildren,
            actualChildren
          });
        }
        
        console.log(`✅ Validation passed: ${actualChildren} children created for subscription requiring ${expectedChildren}`);
      }

      // Mark onboarding as complete
      console.log(`Completing subscription onboarding for user ${userId}, child ${childId}, total children: ${allChildrenIds ? allChildrenIds.length : 1}`);

      res.json({ 
        success: true,
        message: 'Onboarding completed successfully',
        totalChildrenCreated: allChildrenIds ? allChildrenIds.length : 1,
        redirectTo: `/lesson/${childId}/first`
      });
    } catch (error) {
      console.error('Error completing onboarding:', error);
      res.status(500).json({ message: 'Failed to complete onboarding' });
    }
  });

  // Pricing calculation routes - TODO: Fix imports and implement
  /*
  app.post('/api/pricing/calculate', async (req, res) => {
    // Implementation placeholder - PricingCalculator import missing
    res.json({
      planName: req.body.planName,
      childrenCount: req.body.childrenCount,
      billingPeriod: req.body.billingPeriod,
      baseCostPerChild: req.body.planName === 'explorer' ? 0 : 1600,
      baseCostTotal: req.body.planName === 'explorer' ? 0 : 1600 * req.body.childrenCount,
      subtotal: req.body.planName === 'explorer' ? 0 : 1600 * req.body.childrenCount,
      siblingDiscount: { percentage: 0, amount: 0 },
      termDiscount: { percentage: 0, amount: 0 },
      totalDiscount: 0,
      finalAmount: req.body.planName === 'explorer' ? 0 : 1600 * req.body.childrenCount,
      effectiveMonthlyRate: req.body.planName === 'explorer' ? 0 : 1600 * req.body.childrenCount,
      appliedDiscounts: []
    });
  });
  */

  // Mount route handlers directly on app
  app.use('/api/stripe', stripeRoutes); // Stripe payment processing
  app.use('/api/voice', voiceRoutes); // Voice integration for OpenAI TTS/STT
  app.use('/api/nlu', nluRoutes);
  app.use('/api/parental-policies', parentalPoliciesRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/ai', aiAnalyticsRoutes);
  app.use('/api/ai', aiDemoRoutes);
  app.use('/api/ai', dualAiRoutes); // New dual AI routes with conversation-based limits
  app.use('/api/ai', demoDualAiRoutes); // Demo dual AI routes (no auth required)
  app.use('/api/ai-chat', aiChatRoutes); // Secure AI chat with dual provider support
  app.use('/api/ai-education', aiEducationRoutes); // Educational AI service with intelligent routing
  app.use('/api/curriculum', curriculumRoutes); // Curriculum structure and adaptive learning
  app.use('/api/ai', enhancedDualAiRoutes); // Enhanced dual AI with curriculum integration
  app.use('/api/auth', demoAuthRoutes); // Demo authentication for development
  // Commenting out conflicting route - child routes are handled by child-profiles.ts
  // app.use('/api/children', childAiPreferencesRoutes);
  app.use('/api/lessons', lessonsRoutes);
  app.use('/api/lessons', lessonDeliveryRoutes); // Enhanced lesson delivery with AI context
  app.use('/api/lessons', aiLessonHelpRoutes); // AI help within lessons
  app.use('/api/assessment-engine', assessmentEngineRoutes);
  app.use('/api/assessments', assessmentRoutes); // Intelligent assessment system with DeepSeek

  // AI permissions and enhanced AI routes
  app.use('/api/ai-permissions', aiPermissionsRouter);
  app.use('/api/ai-enhanced', enhancedAiRoutes);
  app.use('/api/ai', aiVoiceRoutes); // OpenAI voice demo routes for AI personalities

  // Monitoring Dashboard Routes
  app.use('/api/monitoring', monitoringDashboardRoutes);
  
  // AI Usage Analytics Routes
  app.use('/api/ai-analytics', aiUsageAnalyticsRoutes);
  
  // Content Management System
  app.use('/api/cms', cmsRoutes);
  
  // Register child profile routes
  registerChildProfileRoutes(app);

  const httpServer = createServer(app);
  return httpServer;
}