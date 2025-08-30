import express from "express";
import { z } from "zod";
import { storage } from "../storage";

const router = express.Router();

// Enhanced parent controls schema for validation
const enhancedControlsSchema = z.object({
  contentToggles: z.object({
    dailyAffirmationsEnabled: z.boolean().default(true),
    inspirationalQuotesEnabled: z.boolean().default(true),
    screenFreeActivitiesEnabled: z.boolean().default(true),
    aiVoiceInteractionsEnabled: z.boolean().default(true),
    culturalContentEnabled: z.boolean().default(true),
    realtimeFeedbackEnabled: z.boolean().default(true),
  }),
  screenTimeGuardian: z.object({
    enabled: z.boolean().default(true),
    dailyLimitMinutes: z.number().min(15).max(480).default(120),
    weeklyLimitMinutes: z.number().min(105).max(3360).default(840),
    sessionWarningMinutes: z.number().min(5).max(60).default(15),
    gracefulTransitionEnabled: z.boolean().default(true),
    offlineTransitionAt: z.number().min(80).max(100).default(90),
    weekendMultiplier: z.number().min(0.5).max(2).default(1.2),
    allowOverride: z.boolean().default(false),
    overridePassword: z.string().optional(),
  }),
  learningPhilosophy: z.object({
    approach: z.enum(['traditional', 'exploratory', 'balanced']).default('balanced'),
    structureLevel: z.number().min(1).max(10).default(5),
    assessmentStyle: z.enum(['formal', 'informal', 'mixed', 'none']).default('mixed'),
    paceControl: z.enum(['child-led', 'parent-guided', 'curriculum-driven']).default('parent-guided'),
    errorHandling: z.enum(['supportive', 'corrective', 'exploratory']).default('supportive'),
    celebrationStyle: z.enum(['immediate', 'milestone', 'both']).default('both'),
  }),
  realWorldPriority: z.object({
    priority: z.number().min(1).max(10).default(5),
    outdoorActivityRatio: z.number().min(0).max(1).default(0.3),
    handsOnLearningRatio: z.number().min(0).max(1).default(0.4),
    screenBasedLearningRatio: z.number().min(0).max(1).default(0.3),
    autoSuggestOfflineAlternatives: z.boolean().default(true),
    weatherBasedAdjustments: z.boolean().default(true),
  }),
});

// Screen time session schema
const screenTimeSessionSchema = z.object({
  deviceType: z.enum(['desktop', 'tablet', 'mobile']),
  activityType: z.enum(['learning', 'entertainment', 'mixed']),
});

// Get enhanced parent controls for a child
router.get('/:childId/enhanced-controls', async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId } = req.params;
    const userId = req.user.claims?.sub || req.user.id;

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Try to get existing enhanced controls
    let controls;
    try {
      controls = await storage.getEnhancedParentControls(childId);
    } catch (error) {
      // Return default controls if none exist
      controls = {
        contentToggles: {
          dailyAffirmationsEnabled: true,
          inspirationalQuotesEnabled: true,
          screenFreeActivitiesEnabled: true,
          aiVoiceInteractionsEnabled: true,
          culturalContentEnabled: true,
          realtimeFeedbackEnabled: true,
        },
        screenTimeGuardian: {
          enabled: true,
          dailyLimitMinutes: 120,
          weeklyLimitMinutes: 840,
          sessionWarningMinutes: 15,
          gracefulTransitionEnabled: true,
          offlineTransitionAt: 90,
          weekendMultiplier: 1.2,
          allowOverride: false,
        },
        learningPhilosophy: {
          approach: 'balanced',
          structureLevel: 5,
          assessmentStyle: 'mixed',
          paceControl: 'parent-guided',
          errorHandling: 'supportive',
          celebrationStyle: 'both',
        },
        realWorldPriority: {
          priority: 5,
          outdoorActivityRatio: 0.3,
          handsOnLearningRatio: 0.4,
          screenBasedLearningRatio: 0.3,
          autoSuggestOfflineAlternatives: true,
          weatherBasedAdjustments: true,
        },
      };
    }

    res.json(controls);
  } catch (error) {
    console.error('Error fetching enhanced controls:', error);
    res.status(500).json({ error: 'Failed to fetch enhanced controls' });
  }
});

// Update enhanced parent controls for a child
router.put('/:childId/enhanced-controls', async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId } = req.params;
    const userId = req.user.claims?.sub || req.user.id;

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Validate the controls data
    const validatedControls = enhancedControlsSchema.parse(req.body);

    // Save enhanced controls
    const updatedControls = await storage.updateEnhancedParentControls(childId, validatedControls);

    res.json({
      success: true,
      data: updatedControls,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid controls data', details: error.errors });
    } else {
      console.error('Error updating enhanced controls:', error);
      res.status(500).json({ error: 'Failed to update enhanced controls' });
    }
  }
});

// Get screen time data for a child
router.get('/:childId/screen-time', async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId } = req.params;
    const userId = req.user.claims?.sub || req.user.id;

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Get screen time data
    const screenTimeData = await storage.getScreenTimeData(childId);

    res.json(screenTimeData);
  } catch (error) {
    console.error('Error fetching screen time data:', error);
    res.status(500).json({ error: 'Failed to fetch screen time data' });
  }
});

// Start a new screen time session
router.post('/:childId/screen-time/start', async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId } = req.params;
    const userId = req.user.claims?.sub || req.user.id;

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Validate session data
    const sessionData = screenTimeSessionSchema.parse(req.body);

    // Check if there's already an active session
    const existingSessions = await storage.getActiveScreenTimeSessions(childId);
    if (existingSessions.length > 0) {
      return res.status(400).json({ error: 'Active session already exists' });
    }

    // Check daily limits
    const screenTimeData = await storage.getScreenTimeData(childId);
    const controls = await storage.getEnhancedParentControls(childId);
    
    if (screenTimeData.todayMinutes >= (controls?.screenTimeGuardian?.dailyLimitMinutes || 120)) {
      return res.status(400).json({ 
        error: 'Daily screen time limit reached',
        allowOfflineMode: true
      });
    }

    // Create new session
    const session = await storage.createScreenTimeSession(childId, {
      ...sessionData,
      startTime: new Date(),
    });

    res.json(session);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid session data', details: error.errors });
    } else {
      console.error('Error starting screen time session:', error);
      res.status(500).json({ error: 'Failed to start screen time session' });
    }
  }
});

// End a screen time session
router.put('/:childId/screen-time/:sessionId/end', async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId, sessionId } = req.params;
    const userId = req.user.claims?.sub || req.user.id;

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // End the session
    const session = await storage.endScreenTimeSession(sessionId);

    res.json(session);
  } catch (error) {
    console.error('Error ending screen time session:', error);
    res.status(500).json({ error: 'Failed to end screen time session' });
  }
});

// Request screen time extension
router.post('/:childId/screen-time/extend', async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId } = req.params;
    const { sessionId, additionalMinutes } = req.body;
    const userId = req.user.claims?.sub || req.user.id;

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Validate extension request
    if (!sessionId || !additionalMinutes || additionalMinutes < 1 || additionalMinutes > 30) {
      return res.status(400).json({ error: 'Invalid extension request' });
    }

    // Check if extensions are allowed
    const controls = await storage.getEnhancedParentControls(childId);
    if (!controls?.screenTimeGuardian?.allowOverride) {
      return res.status(403).json({ error: 'Screen time extensions not allowed' });
    }

    // Grant extension
    const extension = await storage.grantScreenTimeExtension(sessionId, additionalMinutes);

    res.json({
      success: true,
      extension,
      message: `Granted ${additionalMinutes} minutes of additional screen time`
    });
  } catch (error) {
    console.error('Error extending screen time:', error);
    res.status(500).json({ error: 'Failed to extend screen time' });
  }
});

// Get offline activity suggestions
router.get('/:childId/offline-activities', async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId } = req.params;
    const userId = req.user.claims?.sub || req.user.id;

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Get personalized offline activities
    const activities = await storage.getOfflineActivities(childId);

    res.json(activities);
  } catch (error) {
    console.error('Error fetching offline activities:', error);
    res.status(500).json({ error: 'Failed to fetch offline activities' });
  }
});

// Learning Evidence Tracking
router.get('/:childId/learning-evidence', async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId } = req.params;
    const userId = req.user.claims?.sub || req.user.id;

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Get learning evidence and concrete skills mastered
    const evidence = await storage.getLearningEvidence(childId);

    res.json(evidence);
  } catch (error) {
    console.error('Error fetching learning evidence:', error);
    res.status(500).json({ error: 'Failed to fetch learning evidence' });
  }
});

// Screen vs Real-World Balance Report
router.get('/:childId/balance-report', async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId } = req.params;
    const { timeRange = '30d' } = req.query;
    const userId = req.user.claims?.sub || req.user.id;

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Generate balance report showing screen vs real-world learning
    const balanceReport = await storage.getScreenRealWorldBalanceReport(childId, timeRange as string);

    res.json(balanceReport);
  } catch (error) {
    console.error('Error generating balance report:', error);
    res.status(500).json({ error: 'Failed to generate balance report' });
  }
});

// Data Ownership - Export family data
router.get('/:childId/data-export', async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId } = req.params;
    const { format = 'json' } = req.query;
    const userId = req.user.claims?.sub || req.user.id;

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Export all child's learning data
    const exportData = await storage.exportChildData(childId, format as string);

    // Set appropriate headers for download
    res.setHeader('Content-Disposition', `attachment; filename="child-${childId}-data.${format}"`);
    res.setHeader('Content-Type', format === 'csv' ? 'text/csv' : 'application/json');
    
    res.send(exportData);
  } catch (error) {
    console.error('Error exporting child data:', error);
    res.status(500).json({ error: 'Failed to export child data' });
  }
});

// Emergency stop all AI interactions
router.post('/:childId/emergency-stop', async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId } = req.params;
    const userId = req.user.claims?.sub || req.user.id;

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Emergency stop all interactions
    await storage.emergencyStopChildInteractions(childId);

    res.json({
      success: true,
      message: 'All AI interactions have been stopped immediately',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error during emergency stop:', error);
    res.status(500).json({ error: 'Failed to execute emergency stop' });
  }
});

export default router;