import { db } from "../../db";
import { dailyUsage, children, userSubscriptions, pricingPlans } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { getPlanFeatures } from "./calculator";

export interface UsageCheckResult {
  canProceed: boolean;
  reason?: string;
  limitsExceeded?: {
    tokens?: boolean;
    requests?: boolean;
  };
  remainingToday?: {
    tokens: number | null;
    requests: number | null;
  };
}

export class UsageTracker {
  /**
   * Check if a child can make an AI request and track usage
   */
  async checkAndTrackUsage(
    childId: string, 
    userId: string, 
    tokensToUse: number = 0
  ): Promise<UsageCheckResult> {
    try {
      // Get child's subscription plan
      const subscription = await this.getActiveSubscription(userId);
      if (!subscription) {
        return {
          canProceed: false,
          reason: "No active subscription found"
        };
      }

      const plan = await this.getPlan(subscription.planId);
      if (!plan) {
        return {
          canProceed: false,
          reason: "Plan not found"
        };
      }

      const planFeatures = getPlanFeatures(plan.name);
      
      // If unlimited plan, allow and track
      if (planFeatures.dailyTokenLimit === null && planFeatures.dailyRequestLimit === null) {
        await this.trackUsage(childId, userId, subscription.planId, tokensToUse, 1);
        return {
          canProceed: true,
          remainingToday: {
            tokens: null,
            requests: null
          }
        };
      }

      // Get today's usage
      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
      const todayUsage = await this.getTodayUsage(childId, today);

      // Check limits
      const tokensUsed = todayUsage?.tokensUsed || 0;
      const requestsUsed = todayUsage?.requestsUsed || 0;

      const limitsExceeded = {
        tokens: planFeatures.dailyTokenLimit ? (tokensUsed + tokensToUse) > planFeatures.dailyTokenLimit : false,
        requests: planFeatures.dailyRequestLimit ? (requestsUsed + 1) > planFeatures.dailyRequestLimit : false
      };

      if (limitsExceeded.tokens || limitsExceeded.requests) {
        return {
          canProceed: false,
          reason: "Daily limits exceeded",
          limitsExceeded,
          remainingToday: {
            tokens: planFeatures.dailyTokenLimit ? Math.max(0, planFeatures.dailyTokenLimit - tokensUsed) : null,
            requests: planFeatures.dailyRequestLimit ? Math.max(0, planFeatures.dailyRequestLimit - requestsUsed) : null
          }
        };
      }

      // Track usage and allow
      await this.trackUsage(childId, userId, subscription.planId, tokensToUse, 1);

      return {
        canProceed: true,
        remainingToday: {
          tokens: planFeatures.dailyTokenLimit ? Math.max(0, planFeatures.dailyTokenLimit - tokensUsed - tokensToUse) : null,
          requests: planFeatures.dailyRequestLimit ? Math.max(0, planFeatures.dailyRequestLimit - requestsUsed - 1) : null
        }
      };

    } catch (error) {
      console.error("Usage check error:", error);
      return {
        canProceed: false,
        reason: "System error checking usage limits"
      };
    }
  }

  /**
   * Get usage stats for a child today
   */
  async getTodayUsageStats(childId: string): Promise<{
    tokensUsed: number;
    requestsUsed: number;
    limits: {
      tokens: number | null;
      requests: number | null;
    };
  }> {
    const today = new Date().toISOString().split('T')[0];
    const todayUsage = await this.getTodayUsage(childId, today);
    
    // Get child's plan limits
    const child = await db.select().from(children).where(eq(children.id, childId)).limit(1);
    if (!child[0]) {
      throw new Error("Child not found");
    }

    const subscription = await this.getActiveSubscription(child[0].parentId);
    if (!subscription) {
      throw new Error("No active subscription");
    }

    const plan = await this.getPlan(subscription.planId);
    if (!plan) {
      throw new Error("Plan not found");
    }

    const planFeatures = getPlanFeatures(plan.name);

    return {
      tokensUsed: todayUsage?.tokensUsed || 0,
      requestsUsed: todayUsage?.requestsUsed || 0,
      limits: {
        tokens: planFeatures.dailyTokenLimit,
        requests: planFeatures.dailyRequestLimit
      }
    };
  }

  private async getTodayUsage(childId: string, date: string) {
    const usage = await db
      .select()
      .from(dailyUsage)
      .where(and(
        eq(dailyUsage.childId, childId),
        eq(dailyUsage.date, date)
      ))
      .limit(1);

    return usage[0];
  }

  private async trackUsage(
    childId: string, 
    userId: string, 
    planId: string, 
    tokens: number, 
    requests: number
  ) {
    const today = new Date().toISOString().split('T')[0];

    // Upsert today's usage
    const existingUsage = await this.getTodayUsage(childId, today);

    if (existingUsage) {
      // Update existing record
      await db
        .update(dailyUsage)
        .set({
          tokensUsed: existingUsage.tokensUsed + tokens,
          requestsUsed: existingUsage.requestsUsed + requests,
          updatedAt: new Date()
        })
        .where(eq(dailyUsage.id, existingUsage.id));
    } else {
      // Create new record
      await db
        .insert(dailyUsage)
        .values({
          id: `usage_${childId}_${today}_${Date.now()}`,
          childId,
          userId,
          date: today,
          tokensUsed: tokens,
          requestsUsed: requests,
          planId
        });
    }
  }

  private async getActiveSubscription(userId: string) {
    const subscriptions = await db
      .select()
      .from(userSubscriptions)
      .where(and(
        eq(userSubscriptions.userId, userId),
        eq(userSubscriptions.status, "active")
      ))
      .limit(1);

    return subscriptions[0];
  }

  private async getPlan(planId: string) {
    const plans = await db
      .select()
      .from(pricingPlans)
      .where(eq(pricingPlans.id, planId))
      .limit(1);

    return plans[0];
  }
}

export const usageTracker = new UsageTracker();