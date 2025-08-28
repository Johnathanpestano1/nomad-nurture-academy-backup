import { AIProvider, TokenUsage, calculateTokenCost } from '../config/ai-config';

export interface TokenUsageRecord extends TokenUsage {
  id: string;
  userId?: string;
  childId?: string;
  sessionId?: string;
  context: string; // 'tutoring', 'assessment', 'voice', etc.
}

export interface UsageSummary {
  provider: AIProvider;
  totalRequests: number;
  totalTokens: number;
  totalCost: number;
  timeframe: {
    start: Date;
    end: Date;
  };
}

class TokenTracker {
  private usageRecords: TokenUsageRecord[] = [];
  private readonly maxRecords = 10000; // Keep last 10k records in memory
  
  // Record token usage
  recordUsage(usage: TokenUsage, context: {
    userId?: string;
    childId?: string;
    sessionId?: string;
    context: string;
  }): TokenUsageRecord {
    const record: TokenUsageRecord = {
      id: this.generateId(),
      ...usage,
      ...context,
    };
    
    this.usageRecords.push(record);
    
    // Trim old records if we exceed max
    if (this.usageRecords.length > this.maxRecords) {
      this.usageRecords = this.usageRecords.slice(-this.maxRecords);
    }
    
    console.log(`[TOKEN-TRACKER] Recorded usage:`, {
      provider: record.provider,
      tokens: record.totalTokens,
      cost: `$${record.cost.toFixed(6)}`,
      context: record.context,
      userId: record.userId,
    });
    
    return record;
  }
  
  // Get usage summary for a time period
  getUsageSummary(options: {
    provider?: AIProvider;
    userId?: string;
    childId?: string;
    context?: string;
    startDate?: Date;
    endDate?: Date;
  } = {}): UsageSummary[] {
    const {
      provider,
      userId,
      childId,
      context,
      startDate = new Date(Date.now() - 24 * 60 * 60 * 1000), // Default: last 24 hours
      endDate = new Date(),
    } = options;
    
    // Filter records
    let filteredRecords = this.usageRecords.filter(record => {
      if (record.timestamp < startDate || record.timestamp > endDate) return false;
      if (provider && record.provider !== provider) return false;
      if (userId && record.userId !== userId) return false;
      if (childId && record.childId !== childId) return false;
      if (context && record.context !== context) return false;
      return true;
    });
    
    // Group by provider
    const summaries = new Map<AIProvider, UsageSummary>();
    
    for (const record of filteredRecords) {
      const existing = summaries.get(record.provider);
      if (existing) {
        existing.totalRequests++;
        existing.totalTokens += record.totalTokens;
        existing.totalCost += record.cost;
      } else {
        summaries.set(record.provider, {
          provider: record.provider,
          totalRequests: 1,
          totalTokens: record.totalTokens,
          totalCost: record.cost,
          timeframe: { start: startDate, end: endDate },
        });
      }
    }
    
    return Array.from(summaries.values());
  }
  
  // Check if user is approaching rate limits
  checkUsageLimits(userId: string, timeframe: 'hour' | 'day' | 'month' = 'hour'): {
    provider: AIProvider;
    usage: number;
    limit: number;
    percentage: number;
    nearLimit: boolean;
  }[] {
    const now = new Date();
    let startTime: Date;
    
    switch (timeframe) {
      case 'hour':
        startTime = new Date(now.getTime() - 60 * 60 * 1000);
        break;
      case 'day':
        startTime = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startTime = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
    }
    
    const summaries = this.getUsageSummary({
      userId,
      startDate: startTime,
      endDate: now,
    });
    
    // Define limits based on subscription tiers
    // Explorer: 2,000 tokens/day, Global Citizen: unlimited
    const limits = {
      hour: { deepseek: 250, openai: 250 }, // ~2000/day divided by 8 active hours
      day: { deepseek: 2000, openai: 2000 }, // 2,000 for Explorer, unlimited for Global Citizen
      month: { deepseek: 60000, openai: 60000 }, // ~2,000/day x 30 days
    };
    
    return summaries.map(summary => {
      const limit = limits[timeframe][summary.provider] || 1000;
      const percentage = (summary.totalTokens / limit) * 100;
      
      return {
        provider: summary.provider,
        usage: summary.totalTokens,
        limit,
        percentage: Math.round(percentage),
        nearLimit: percentage > 80, // Near limit if over 80%
      };
    });
  }
  
  // Get recent usage records
  getRecentUsage(userId?: string, limit = 50): TokenUsageRecord[] {
    let records = this.usageRecords;
    
    if (userId) {
      records = records.filter(record => record.userId === userId);
    }
    
    return records
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }
  
  // Calculate cost breakdown by context
  getCostBreakdown(userId?: string, days = 7): {
    context: string;
    totalCost: number;
    totalTokens: number;
    requestCount: number;
    averageCostPerRequest: number;
  }[] {
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const records = this.usageRecords.filter(record => {
      if (record.timestamp < startDate) return false;
      if (userId && record.userId !== userId) return false;
      return true;
    });
    
    const breakdown = new Map<string, {
      totalCost: number;
      totalTokens: number;
      requestCount: number;
    }>();
    
    for (const record of records) {
      const existing = breakdown.get(record.context);
      if (existing) {
        existing.totalCost += record.cost;
        existing.totalTokens += record.totalTokens;
        existing.requestCount++;
      } else {
        breakdown.set(record.context, {
          totalCost: record.cost,
          totalTokens: record.totalTokens,
          requestCount: 1,
        });
      }
    }
    
    return Array.from(breakdown.entries()).map(([context, data]) => ({
      context,
      totalCost: data.totalCost,
      totalTokens: data.totalTokens,
      requestCount: data.requestCount,
      averageCostPerRequest: data.totalCost / data.requestCount,
    }));
  }
  
  private generateId(): string {
    return `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Export usage data (for reporting or backup)
  exportUsageData(userId?: string, startDate?: Date, endDate?: Date): TokenUsageRecord[] {
    return this.usageRecords.filter(record => {
      if (userId && record.userId !== userId) return false;
      if (startDate && record.timestamp < startDate) return false;
      if (endDate && record.timestamp > endDate) return false;
      return true;
    });
  }
  
  // Clear old usage data
  clearOldData(olderThanDays = 30): number {
    const cutoff = new Date(Date.now() - olderThanDays * 24 * 60 * 60 * 1000);
    const initialLength = this.usageRecords.length;
    
    this.usageRecords = this.usageRecords.filter(record => record.timestamp >= cutoff);
    
    const removedCount = initialLength - this.usageRecords.length;
    console.log(`[TOKEN-TRACKER] Cleared ${removedCount} old usage records`);
    
    return removedCount;
  }
}

// Singleton instance
export const tokenTracker = new TokenTracker();

// Auto-cleanup old data every hour
setInterval(() => {
  tokenTracker.clearOldData(30); // Keep 30 days of data
}, 60 * 60 * 1000);