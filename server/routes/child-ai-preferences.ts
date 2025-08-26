import { Router } from "express";
import { storage } from "../storage";
import { z } from "zod";

const router = Router();

// AI Preferences schema for validation
const aiPreferencesSchema = z.object({
  preferredModel: z.enum(["deepseek", "openai", "auto"]).optional(),
  conversationStyle: z.enum(["friendly", "formal", "playful", "encouraging"]).optional(),
  voiceSettings: z.object({
    speed: z.number().min(0.5).max(2.0).optional(),
    pitch: z.number().min(0.5).max(2.0).optional(),
    voice: z.string().optional(),
    enabled: z.boolean().optional(),
  }).optional(),
  learningPreferences: z.object({
    explanationDepth: z.enum(["simple", "detailed", "comprehensive"]).optional(),
    encouragementLevel: z.enum(["minimal", "moderate", "high"]).optional(),
    challengeLevel: z.enum(["easy", "medium", "hard"]).optional(),
    interactionFrequency: z.enum(["low", "medium", "high"]).optional(),
  }).optional(),
  contentFilters: z.object({
    maxComplexity: z.number().min(1).max(10).optional(),
    avoidTopics: z.array(z.string()).optional(),
    culturalConsiderations: z.array(z.string()).optional(),
  }).optional(),
});

// Get all children for authenticated user
router.get("/", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const userId = req.user.claims.sub;
    const children = await storage.getChildren(userId);

    res.json({
      success: true,
      data: children,
    });

  } catch (error) {
    console.error("Error fetching children:", error);
    res.status(500).json({ 
      error: "Failed to fetch children",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Get AI preferences for a specific child
router.get("/:childId/ai-preferences", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId } = req.params;
    const userId = req.user.claims.sub;

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    res.json({
      success: true,
      data: child,
    });

  } catch (error) {
    console.error("Error fetching child AI preferences:", error);
    res.status(500).json({ 
      error: "Failed to fetch AI preferences",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Update AI preferences for a specific child
router.put("/:childId/ai-preferences", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId } = req.params;
    const userId = req.user.claims.sub;

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Validate AI preferences
    const aiPreferences = aiPreferencesSchema.parse(req.body);

    // Update child's AI preferences
    const updatedChild = await storage.updateChild(childId, {
      aiPreferences
    });

    if (!updatedChild) {
      return res.status(404).json({ error: "Child not found" });
    }

    res.json({
      success: true,
      data: updatedChild,
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: "Invalid AI preferences",
        details: error.errors
      });
    }

    console.error("Error updating child AI preferences:", error);
    res.status(500).json({ 
      error: "Failed to update AI preferences",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Get comprehensive AI usage statistics for a child
router.get("/:childId/ai-usage", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId } = req.params;
    const userId = req.user.claims.sub;
    const { period = "week" } = req.query;

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Get time range
    const getTimeRange = (range: string) => {
      const now = new Date();
      switch (range) {
        case 'day':
          return { start: new Date(now.getFullYear(), now.getMonth(), now.getDate()), end: now };
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          return { start: weekAgo, end: now };
        case 'month':
          return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: now };
        default:
          return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: now };
      }
    };

    const timeRange = getTimeRange(period as string);
    const usage = await storage.getAiUsage(childId, timeRange);

    // Calculate detailed statistics
    const stats = {
      totalInteractions: usage.length,
      totalTokens: usage.reduce((sum, u) => sum + (u.totalTokens || 0), 0),
      totalCost: usage.reduce((sum, u) => sum + parseFloat(u.cost?.toString() || "0"), 0),
      avgResponseTime: usage.length > 0 
        ? Math.round(usage.reduce((sum, u) => sum + (u.requestDurationMs || 0), 0) / usage.length)
        : 0,
      
      // Group by provider
      byProvider: usage.reduce((groups: any, item) => {
        const provider = item.provider;
        if (!groups[provider]) {
          groups[provider] = { 
            interactions: 0, 
            tokens: 0, 
            cost: 0, 
            avgResponseTime: 0,
            successRate: 0 
          };
        }
        groups[provider].interactions += 1;
        groups[provider].tokens += item.totalTokens || 0;
        groups[provider].cost += parseFloat(item.cost?.toString() || "0");
        groups[provider].avgResponseTime += item.requestDurationMs || 0;
        if (item.success) groups[provider].successRate += 1;
        return groups;
      }, {}),

      // Group by interaction type
      byInteractionType: usage.reduce((groups: any, item) => {
        const type = item.interactionType;
        if (!groups[type]) {
          groups[type] = { interactions: 0, tokens: 0, cost: 0 };
        }
        groups[type].interactions += 1;
        groups[type].tokens += item.totalTokens || 0;
        groups[type].cost += parseFloat(item.cost?.toString() || "0");
        return groups;
      }, {}),

      // Group by subject area
      bySubject: usage.reduce((groups: any, item) => {
        const subject = item.subjectArea || "General";
        if (!groups[subject]) {
          groups[subject] = { interactions: 0, tokens: 0, cost: 0 };
        }
        groups[subject].interactions += 1;
        groups[subject].tokens += item.totalTokens || 0;
        groups[subject].cost += parseFloat(item.cost?.toString() || "0");
        return groups;
      }, {}),

      // Recent activity timeline
      timeline: usage.slice(-10).map(item => ({
        timestamp: item.createdAt,
        type: item.interactionType,
        provider: item.provider,
        model: item.model,
        tokens: item.totalTokens,
        cost: parseFloat(item.cost?.toString() || "0"),
        subject: item.subjectArea,
        success: item.success
      }))
    };

    // Calculate averages for provider stats
    Object.keys(stats.byProvider).forEach(provider => {
      const providerStats = stats.byProvider[provider];
      if (providerStats.interactions > 0) {
        providerStats.avgResponseTime = Math.round(providerStats.avgResponseTime / providerStats.interactions);
        providerStats.successRate = Math.round((providerStats.successRate / providerStats.interactions) * 100);
      }
    });

    res.json({
      success: true,
      data: {
        child: { id: childId, name: child.name },
        period: period as string,
        timeRange,
        stats,
        usage: usage.slice(-20) // Return last 20 interactions
      },
    });

  } catch (error) {
    console.error("Error fetching AI usage:", error);
    res.status(500).json({ 
      error: "Failed to fetch AI usage",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

export default router;