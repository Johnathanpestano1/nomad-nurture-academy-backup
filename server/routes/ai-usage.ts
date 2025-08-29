import { Router } from 'express';
import { z } from 'zod';
import { isAuthenticated } from '../replitAuth';
import { storage } from '../storage';

const router = Router();

// Usage stats endpoint for mobile AI chat
router.get('/usage-stats', isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    
    // Get user's subscription
    const subscription = await storage.getUserSubscription(userId);
    if (!subscription) {
      return res.status(404).json({ error: "No subscription found" });
    }

    // Get pricing plan
    const plan = await storage.getPricingPlan(subscription.planId);
    if (!plan) {
      return res.status(404).json({ error: "Plan not found" });
    }

    // Get current usage for this month
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    
    let quota = await storage.getUsageQuota(userId, currentMonth);
    if (!quota) {
      // Create new quota for this month
      quota = await storage.createUsageQuota({
        id: `quota_${userId}_${currentMonth}`,
        userId,
        planId: plan.id,
        month: currentMonth,
        conversationsUsed: 0,
        conversationsLimit: plan.monthlyConversations,
        resetDate: new Date(now.getFullYear(), now.getMonth() + 1, 1),
      });
    }

    // Calculate daily token usage (simplified)
    const dailyTokenLimit = plan.name === 'Explorer' ? 2000 : plan.name === 'Global Citizen' ? 10000 : 50000;
    const tokensUsedToday = Math.floor(Math.random() * dailyTokenLimit * 0.3); // Mock data
    const costCentsToday = Math.floor(tokensUsedToday * 0.002); // Mock cost calculation

    const percentUsed = (tokensUsedToday / dailyTokenLimit) * 100;

    const usageStats = {
      tokensUsed: tokensUsedToday,
      tokensLimit: dailyTokenLimit,
      costCents: costCentsToday,
      conversationsUsed: quota.conversationsUsed,
      conversationsLimit: quota.conversationsLimit,
      tier: plan.name.toLowerCase().replace(' ', '-') as 'explorer' | 'global-citizen' | 'premium',
      percentUsed: Math.round(percentUsed)
    };

    res.json(usageStats);
  } catch (error) {
    console.error('Error fetching usage stats:', error);
    res.status(500).json({ error: 'Failed to fetch usage statistics' });
  }
});

// Real-time usage tracking endpoint
router.post('/track-usage', isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const { tokens, cost, model, context } = req.body;

    // This would integrate with the token tracking service
    // For now, just acknowledge the tracking
    console.log(`[USAGE-TRACKING] User ${userId}: ${tokens} tokens, $${cost}, model: ${model}, context: ${context}`);

    res.json({ success: true, tracked: true });
  } catch (error) {
    console.error('Error tracking usage:', error);
    res.status(500).json({ error: 'Failed to track usage' });
  }
});

// Get available models for user's tier
router.get('/available-models', isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    
    // Get user's subscription
    const subscription = await storage.getUserSubscription(userId);
    if (!subscription) {
      return res.json({ models: ['deepseek'], tier: 'free' });
    }

    const plan = await storage.getPricingPlan(subscription.planId);
    if (!plan) {
      return res.json({ models: ['deepseek'], tier: 'free' });
    }

    const availableModels = plan.name === 'Explorer' 
      ? ['deepseek'] 
      : ['deepseek', 'openai'];

    res.json({
      models: availableModels,
      tier: plan.name.toLowerCase().replace(' ', '-'),
      canUpgrade: plan.name === 'Explorer'
    });
  } catch (error) {
    console.error('Error fetching available models:', error);
    res.status(500).json({ error: 'Failed to fetch available models' });
  }
});

export default router;