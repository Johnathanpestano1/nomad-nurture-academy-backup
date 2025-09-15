import { Router } from "express";
import { z } from "zod";
import { storage } from "../storage";
import { curriculumGenerator } from "../services/curriculum-generator";
import { isAuthenticated } from "../replitAuth";
import { SubjectEnum } from "@shared/schema";
import type { Request, Response, NextFunction } from "express";

const router = Router();

// Admin authorization middleware
interface AdminRequest extends Request {
  user?: any; // Replit auth user object with claims
}

/**
 * Middleware to require admin role for sensitive operations
 */
async function requireAdmin(req: AdminRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user?.claims?.sub) {
      return res.status(401).json({
        error: "Authentication required",
        message: "You must be logged in to access this endpoint"
      });
    }

    // Get user from database to check role
    const user = await storage.getUser(req.user.claims.sub);
    
    if (!user) {
      return res.status(401).json({
        error: "User not found",
        message: "Your account could not be found in the system"
      });
    }

    if (user.role !== 'admin') {
      console.warn(`[SECURITY] Non-admin user ${user.email} attempted to access admin endpoint`);
      return res.status(403).json({
        error: "Admin access required",
        message: "This endpoint requires administrator privileges",
        userRole: user.role
      });
    }

    // Log admin action for security audit
    console.log(`[ADMIN ACCESS] User ${user.email} (${user.role}) accessing admin endpoint: ${req.method} ${req.originalUrl}`);
    
    next();
  } catch (error) {
    console.error("Admin authorization error:", error);
    res.status(500).json({
      error: "Authorization check failed",
      message: "Unable to verify admin status"
    });
  }
}

/**
 * Rate limiter specifically for admin curriculum generation operations
 * Prevents abuse of the computationally expensive curriculum generation
 */
const adminCurriculumRateLimiter = (() => {
  const requests = new Map<string, { count: number; resetTime: number; lastRequest: number }>();
  
  // Clean up old entries every 5 minutes
  setInterval(() => {
    const now = Date.now();
    for (const [key, data] of Array.from(requests.entries())) {
      if (now > data.resetTime) {
        requests.delete(key);
      }
    }
  }, 5 * 60 * 1000);
  
  return (req: AdminRequest, res: Response, next: NextFunction) => {
    const userId = req.user?.claims?.sub || req.ip;
    const key = `admin-curriculum-${userId}`;
    const now = Date.now();
    const windowMs = 10 * 60 * 1000; // 10 minutes window
    const maxRequests = 5; // Max 5 curriculum generations per 10 minutes
    const minInterval = 30 * 1000; // Minimum 30 seconds between requests
    
    let rateLimitData = requests.get(key);
    
    // Initialize or reset window if expired
    if (!rateLimitData || now > rateLimitData.resetTime) {
      rateLimitData = { count: 0, resetTime: now + windowMs, lastRequest: 0 };
    }
    
    // Check if too many requests in window
    if (rateLimitData.count >= maxRequests) {
      const resetTimeMinutes = Math.ceil((rateLimitData.resetTime - now) / 60000);
      return res.status(429).json({
        error: "Rate limit exceeded",
        message: `Too many curriculum generation requests. Maximum ${maxRequests} requests per 10 minutes.`,
        retryAfter: resetTimeMinutes,
        resetTime: new Date(rateLimitData.resetTime).toISOString()
      });
    }
    
    // Check minimum interval between requests
    if (rateLimitData.lastRequest && (now - rateLimitData.lastRequest) < minInterval) {
      const waitSeconds = Math.ceil((minInterval - (now - rateLimitData.lastRequest)) / 1000);
      return res.status(429).json({
        error: "Rate limit exceeded",
        message: `Please wait ${waitSeconds} seconds before generating another curriculum.`,
        retryAfter: waitSeconds
      });
    }
    
    // Update counters
    rateLimitData.count++;
    rateLimitData.lastRequest = now;
    requests.set(key, rateLimitData);
    
    // Add rate limit headers for client awareness
    res.set({
      'X-RateLimit-Limit': maxRequests.toString(),
      'X-RateLimit-Remaining': Math.max(0, maxRequests - rateLimitData.count).toString(),
      'X-RateLimit-Reset': Math.ceil(rateLimitData.resetTime / 1000).toString(),
      'X-RateLimit-Window': '600' // 10 minutes in seconds
    });
    
    next();
  };
})();

// Request validation schemas
const getCurriculumSchema = z.object({
  age: z.string().transform(val => parseInt(val, 10)).refine(val => val >= 2 && val <= 12, {
    message: "Age must be between 2 and 12"
  }),
  subject: SubjectEnum
});

const generateCurriculumSchema = z.object({
  age: z.number().min(2).max(12),
  subject: SubjectEnum,
  force: z.boolean().default(false) // Whether to regenerate existing curriculum
});

const progressUpdateSchema = z.object({
  childId: z.string(),
  activityId: z.string(),
  completionStatus: z.enum(['not_started', 'in_progress', 'completed']),
  childRating: z.number().min(1).max(5).optional(),
  parentRating: z.number().min(1).max(5).optional(),
  timeSpentMinutes: z.number().optional(),
  engagementLevel: z.enum(['low', 'medium', 'high']).optional(),
  childReflection: z.string().optional(),
  parentNotes: z.string().optional()
});

/**
 * GET /api/curriculum/ages/:age/subjects/:subject/weeks
 * Retrieve curriculum weeks for a specific age and subject
 */
router.get("/ages/:age/subjects/:subject/weeks", isAuthenticated, async (req, res) => {
  try {
    const validation = getCurriculumSchema.safeParse({
      age: req.params.age,
      subject: req.params.subject
    });

    if (!validation.success) {
      return res.status(400).json({
        error: "Invalid parameters",
        details: validation.error.format()
      });
    }

    const { age, subject } = validation.data;

    // Get curriculum weeks from storage
    const weeks = await storage.getWeeks({ age, subject });

    if (weeks.length === 0) {
      return res.status(404).json({
        message: `No curriculum found for age ${age}, subject ${subject}`,
        suggestion: "Use POST /api/curriculum/admin/curriculum/generate to create curriculum"
      });
    }

    res.json({
      success: true,
      data: {
        age,
        subject,
        totalWeeks: weeks.length,
        weeks: weeks.map(week => ({
          id: week.id,
          weekNumber: week.week_number,
          theme: week.theme,
          learningObjectives: week.learning_objectives,
          countryStandards: week.country_standards,
          isOfflineReady: week.is_offline_ready,
          contentPackSizeMb: Math.round((week.content_pack_size_bytes || 0) / (1024 * 1024)),
          priority: week.pack_priority
        }))
      }
    });
  } catch (error) {
    console.error("Error fetching curriculum weeks:", error);
    res.status(500).json({
      error: "Failed to fetch curriculum",
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

/**
 * GET /api/curriculum/weeks/:weekId/activities
 * Get daily activities for a specific curriculum week
 */
router.get("/weeks/:weekId/activities", isAuthenticated, async (req, res) => {
  try {
    const { weekId } = req.params;

    if (!weekId) {
      return res.status(400).json({ error: "Week ID is required" });
    }

    const activities = await storage.getDailyActivities(weekId);

    res.json({
      success: true,
      data: {
        weekId,
        totalActivities: activities.length,
        activities: activities.map(activity => ({
          id: activity.id,
          dayNumber: activity.day_number,
          title: activity.activity_title,
          description: activity.activity_description,
          materialsNeeded: activity.materials_needed,
          stepByStepInstructions: activity.step_by_step_instructions,
          learningObjectives: activity.learning_objectives,
          assessmentCriteria: activity.assessment_criteria,
          successIndicators: activity.success_indicators,
          estimatedTimeMinutes: activity.estimated_time_minutes,
          difficultyLevel: activity.difficulty_level,
          requiresAdultSupervision: activity.requires_adult_supervision,
          isOfflineCapable: activity.is_offline_capable,
          completionPoints: activity.completion_points,
          bonusChallenges: activity.bonus_challenges,
          culturalAdaptations: activity.cultural_adaptations
        }))
      }
    });
  } catch (error) {
    console.error("Error fetching daily activities:", error);
    res.status(500).json({
      error: "Failed to fetch activities",
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

/**
 * GET /api/curriculum/children/:childId/progress
 * Get curriculum progress for a specific child
 */
router.get("/children/:childId/progress", isAuthenticated, async (req, res) => {
  try {
    const { childId } = req.params;
    const { age, subject } = req.query;

    if (!childId) {
      return res.status(400).json({ error: "Child ID is required" });
    }

    if (!age || !subject) {
      return res.status(400).json({ error: "Age and subject parameters are required" });
    }

    const validation = getCurriculumSchema.safeParse({
      age: age as string,
      subject: subject as string
    });

    if (!validation.success) {
      return res.status(400).json({
        error: "Invalid age or subject",
        details: validation.error.format()
      });
    }

    const progressData = await storage.getCurriculumProgress(
      childId,
      validation.data.age,
      validation.data.subject
    );

    res.json({
      success: true,
      data: {
        childId,
        age: validation.data.age,
        subject: validation.data.subject,
        ...progressData
      }
    });
  } catch (error) {
    console.error("Error fetching curriculum progress:", error);
    res.status(500).json({
      error: "Failed to fetch progress",
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

/**
 * POST /api/curriculum/progress
 * Update child's progress on a specific activity
 */
router.post("/progress", isAuthenticated, async (req, res) => {
  try {
    const validation = progressUpdateSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        error: "Invalid progress data",
        details: validation.error.format()
      });
    }

    const progressData = validation.data;

    const updatedProgress = await storage.upsertChildProgress({
      child_id: progressData.childId,
      activity_id: progressData.activityId,
      completion_status: progressData.completionStatus,
      child_rating: progressData.childRating,
      parent_rating: progressData.parentRating,
      time_spent_minutes: progressData.timeSpentMinutes,
      engagement_level: progressData.engagementLevel,
      child_reflection: progressData.childReflection,
      parent_notes: progressData.parentNotes,
      completed_at: progressData.completionStatus === 'completed' ? new Date() : undefined
    });

    res.json({
      success: true,
      message: "Progress updated successfully",
      data: updatedProgress
    });
  } catch (error) {
    console.error("Error updating progress:", error);
    res.status(500).json({
      error: "Failed to update progress",
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

/**
 * POST /api/curriculum/admin/curriculum/generate
 * Generate new curriculum for a specific age and subject (ADMIN ONLY)
 * 
 * Security: Requires admin role + rate limiting
 * Performance: Computationally expensive operation
 */
router.post("/admin/curriculum/generate", isAuthenticated, requireAdmin, adminCurriculumRateLimiter, async (req, res) => {
  try {
    // Admin authentication and rate limiting handled by middleware
    const userId = (req.user as any)?.claims?.sub || '';
    const adminUser = await storage.getUser(userId);

    const validation = generateCurriculumSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        error: "Invalid generation parameters",
        details: validation.error.format()
      });
    }

    const { age, subject, force } = validation.data;

    // Enhanced validation and safety checks
    const existingWeeks = await storage.getWeeks({ age, subject });
    
    if (!force && existingWeeks.length > 0) {
      return res.status(409).json({
        error: "Curriculum already exists",
        message: `Found ${existingWeeks.length} existing weeks for age ${age}, subject ${subject}`,
        suggestion: "Use force: true to regenerate existing curriculum",
        existingData: {
          weeks: existingWeeks.length,
          createdAt: existingWeeks[0]?.created_at || null,
          lastUpdated: existingWeeks[0]?.updated_at || null
        }
      });
    }

    // Security audit log for force regeneration
    if (force && existingWeeks.length > 0) {
      console.warn(`[ADMIN ACTION] ${adminUser?.email} is force-regenerating curriculum for age ${age}, subject ${subject}. Existing weeks: ${existingWeeks.length}`);
    }

    // Ensure consistent age group mapping with validation
    const ageGroup = age >= 2 && age <= 4 ? "toddler_2_4" : 
                    age >= 5 && age <= 7 ? "junior_5_7" : 
                    age >= 8 && age <= 12 ? "tween_8_12" : "unknown";
    
    if (ageGroup === "unknown") {
      return res.status(400).json({
        error: "Invalid age range",
        message: `Age ${age} is not supported. Valid ranges are: 2-4, 5-7, 8-12`,
        supportedAges: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
      });
    }

    console.log(`Starting curriculum generation for ${subject}, age ${age}...`);
    
    // Generate the curriculum using our deterministic generator
    const generated = curriculumGenerator.generateCurriculum({
      age,
      subject,
      ageGroup
    });

    // Validate the generated curriculum
    const validation_result = curriculumGenerator.validateCurriculum(generated);
    if (!validation_result.isValid) {
      return res.status(500).json({
        error: "Generated curriculum is invalid",
        details: validation_result.errors
      });
    }

    console.log(`Generated ${generated.weeks.length} weeks and ${generated.activities.length} activities`);

    // Store the curriculum weeks first
    const storedWeeks = await storage.batchUpsertWeeks(generated.weeks);
    console.log(`Stored ${storedWeeks.length} curriculum weeks`);

    // Map week IDs to activities and store them
    const activitiesWithWeekIds = generated.activities.map((activity, index) => {
      const weekIndex = Math.floor(index / 5); // 5 activities per week
      const correspondingWeek = storedWeeks[weekIndex];
      
      return {
        ...activity,
        week_id: correspondingWeek.id
      };
    });

    const storedActivities = await storage.batchUpsertDaily(activitiesWithWeekIds);
    console.log(`Stored ${storedActivities.length} daily activities`);

    // Final validation
    if (storedWeeks.length !== 52 || storedActivities.length !== 260) {
      console.error(`Storage mismatch: ${storedWeeks.length} weeks, ${storedActivities.length} activities`);
      return res.status(500).json({
        error: "Storage operation incomplete",
        message: `Expected 52 weeks and 260 activities, got ${storedWeeks.length} weeks and ${storedActivities.length} activities`
      });
    }

    res.json({
      success: true,
      message: "Curriculum generated successfully",
      data: {
        age,
        subject,
        ageGroup,
        summary: generated.summary,
        storage: {
          weeksStored: storedWeeks.length,
          activitiesStored: storedActivities.length
        },
        validation: validation_result
      }
    });

  } catch (error) {
    console.error("Error generating curriculum:", error);
    res.status(500).json({
      error: "Failed to generate curriculum",
      message: error instanceof Error ? error.message : "Unknown error",
      stack: process.env.NODE_ENV === 'development' && error instanceof Error ? error.stack : undefined
    });
  }
});

/**
 * GET /api/curriculum/admin/curriculum/stats
 * Get overall curriculum statistics (ADMIN ONLY)
 */
router.get("/admin/curriculum/stats", isAuthenticated, requireAdmin, async (req, res) => {
  try {
    // Admin role checking handled by middleware

    const stats = {
      subjects: ['Math', 'Reading', 'Science', 'SocialStudies', 'Arts'],
      ages: Array.from({length: 11}, (_, i) => i + 2), // Ages 2-12
      availability: {} as Record<string, Record<number, boolean>>
    };

    // Check curriculum availability for each subject and age
    for (const subject of stats.subjects) {
      stats.availability[subject] = {};
      for (const age of stats.ages) {
        const weeks = await storage.getWeeks({ age, subject: subject as any });
        stats.availability[subject][age] = weeks.length === 52;
      }
    }

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error("Error fetching curriculum stats:", error);
    res.status(500).json({
      error: "Failed to fetch stats",
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

export default router;