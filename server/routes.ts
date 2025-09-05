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
import consentRoutes from './routes/consent';

// Continue with the rest of the existing imports...

const router = Router();

// Import all route modules
import aiAnalyticsRoutes from './routes/ai-analytics';
import aiChatRoutes from './routes/ai-chat';
import aiDemoRoutes from './routes/ai-demo';
import aiEducationRoutes from './routes/ai-education';
import aiLessonHelpRoutes from './routes/ai-lesson-help';
import aiUsageAnalyticsRoutes from './routes/ai-usage-analytics';
import aiVoiceRoutes from './routes/ai-voice-routes';
import aiRoutes from './routes/ai';
import analyticsRoutes from './routes/analytics';
import assessmentEngineRoutes from './routes/assessment-engine';
import assessmentRoutes from './routes/assessment-routes';
import childAiPreferencesRoutes from './routes/child-ai-preferences';
import childProfilesRoutes from './routes/child-profiles';
import cmsRoutes from './routes/cms';
import curriculumRoutes from './routes/curriculum';
import demoAuthRoutes from './routes/demo-auth';
import demoDualAiRoutes from './routes/demo-dual-ai';
import dualAiRoutes from './routes/dual-ai';
import enhancedAiRoutes from './routes/enhanced-ai-routes';
import enhancedDualAiRoutes from './routes/enhanced-dual-ai';
import lessonDeliveryRoutes from './routes/lesson-routes';
import lessonRoutes from './routes/lessons';
import monitoringDashboardRoutes from './routes/monitoring-dashboard';

// Main route registration function
export function setupRoutes(app: Express): Server {
  // Set up authentication
  setupAuth(app);

  // Global middleware
  app.use('/api/ai', globalAIRateLimiter);

  // Authentication routes
  app.use('/api/demo-auth', demoAuthRoutes);

  // Consent Management Routes - MUST be mounted before other routes
  app.use('/api/consent', consentRoutes);
  console.log('✓ Consent API routes registered at /api/consent');

  // AI and ML routes
  app.use('/api/ai', requireAIAccess, trackAIUsage, aiRoutes);
  app.use('/api/ai-demo', aiDemoRoutes);
  app.use('/api/ai-health', aiHealthRouter);
  app.use('/api/ai-education', aiEducationRoutes);
  app.use('/api/ai-chat', aiChatRoutes);
  app.use('/api/dual-ai', demoDualAiRoutes); // Demo dual AI
  app.use('/api/enhanced-dual-ai', enhancedDualAiRoutes);
  app.use('/api/enhanced-ai', enhancedAiRoutes);
  app.use('/api/dual-ai', dualAiRoutes);

  // Child profile and AI preferences
  app.use('/api/child-profiles', childProfilesRoutes);
  app.use('/api/child-ai-preferences', childAiPreferencesRoutes);

  // Voice and NLU
  app.use('/api/voice', voiceRoutes);
  app.use('/api/nlu', nluRoutes);

  // Parental controls and policies
  app.use('/api/parental-policies', parentalPoliciesRoutes);

  // Curriculum and Learning
  app.use('/api/curriculum', curriculumRoutes);
  app.use('/api/lessons', lessonRoutes);
  app.use('/api/lessons', lessonDeliveryRoutes); // Enhanced lesson delivery with AI context
  app.use('/api/lessons', aiLessonHelpRoutes); // AI help within lessons

  // Assessment system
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

  // Payment processing
  if (stripe) {
    app.use('/api/stripe', stripeRoutes);
  }

  // Analytics
  app.use('/api/analytics', analyticsRoutes);

  // Register child profile routes
  registerChildProfileRoutes(app);

  const httpServer = createServer(app);
  return httpServer;
}

// Child profile route registration function
function registerChildProfileRoutes(app: Express) {
  // Child profile creation
  app.post('/api/child-profiles', isAuthenticated, async (req, res) => {
    try {
      const profileData = insertChildProfileSchema.parse(req.body);

      const [profile] = await db
        .insert(children)
        .values({
          id: nanoid(),
          ...profileData,
          created_at: new Date(),
          updated_at: new Date()
        })
        .returning();

      res.json({ success: true, profile });
    } catch (error) {
      console.error('Error creating child profile:', error);
      res.status(400).json({ error: 'Failed to create profile' });
    }
  });

  // Get child profiles for user
  app.get('/api/child-profiles', isAuthenticated, async (req, res) => {
    try {
      // In a real app, you'd filter by parent/user ID
      const profiles = await db
        .select()
        .from(children)
        .orderBy(desc(children.created_at));

      res.json({ profiles });
    } catch (error) {
      console.error('Error fetching child profiles:', error);
      res.status(500).json({ error: 'Failed to fetch profiles' });
    }
  });
}