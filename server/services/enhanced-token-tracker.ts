import { storage } from '../storage';
import { AIProvider } from '../config/ai-config';

export interface EnhancedTokenUsage {
  childId: string;
  provider: AIProvider;
  model: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  cost: number;
  conversationId: string;
  responseTime: number;
  fallbackUsed?: boolean;
  cached?: boolean;
  requestType: 'chat' | 'voice' | 'assess' | 'generate';
  timestamp: Date;
}

export interface UsageAnalytics {
  totalTokens: number;
  totalCost: number;
  requestCount: number;
  averageResponseTime: number;
  providerBreakdown: Record<AIProvider, {
    tokens: number;
    cost: number;
    requests: number;
    averageResponseTime: number;
  }>;
  requestTypeBreakdown: Record<string, {
    tokens: number;
    cost: number;
    requests: number;
  }>;
  dailyUsage: Array<{
    date: string;
    tokens: number;
    cost: number;
    requests: number;
  }>;
  costSavings: {
    cachingTokensSaved: number;
    cachingCostSaved: number;
    intelligentRoutingSaved: number;
  };
}

class EnhancedTokenTracker {
  private usageBuffer: EnhancedTokenUsage[] = [];
  private readonly BUFFER_SIZE = 100;
  private readonly FLUSH_INTERVAL = 30000; // 30 seconds
  
  // Cost tracking cache
  private costCache = new Map<string, number>();
  private readonly COST_CACHE_TTL = 3600000; // 1 hour

  constructor() {
    // Periodic flush to database
    setInterval(() => {
      this.flushBuffer();
    }, this.FLUSH_INTERVAL);

    // Cleanup old cache entries
    setInterval(() => {
      this.cleanupCostCache();
    }, 300000); // 5 minutes
  }

  /**
   * Track token usage with enhanced metrics
   */
  async trackTokenUsage(usage: EnhancedTokenUsage): Promise<void> {
    // Add to buffer for batch processing
    this.usageBuffer.push({
      ...usage,
      timestamp: new Date()
    });

    // Immediate flush if buffer is full
    if (this.usageBuffer.length >= this.BUFFER_SIZE) {
      await this.flushBuffer();
    }

    // Track real-time metrics
    this.updateRealTimeMetrics(usage);
  }

  /**
   * Flush usage buffer to persistent storage
   */
  private async flushBuffer(): Promise<void> {
    if (this.usageBuffer.length === 0) return;

    const batch = [...this.usageBuffer];
    this.usageBuffer = [];

    try {
      await storage.batchInsertTokenUsage(batch);
      console.log(`[TOKEN-TRACKER] Flushed ${batch.length} usage records`);
    } catch (error) {
      console.error('[TOKEN-TRACKER] Failed to flush usage buffer:', error);
      // Re-add to buffer for retry
      this.usageBuffer.unshift(...batch);
    }
  }

  /**
   * Update real-time metrics
   */
  private updateRealTimeMetrics(usage: EnhancedTokenUsage): void {
    // Implement real-time metrics updates
    // This could update Redis cache, memory cache, or emit events
    const key = `metrics:${usage.childId}:${usage.requestType}`;
    
    // Simple memory cache for real-time data
    const existing = this.costCache.get(key) || 0;
    this.costCache.set(key, existing + usage.cost);
  }

  /**
   * Get comprehensive usage analytics
   */
  async getUsageAnalytics(childId: string, timeRange: string): Promise<UsageAnalytics> {
    try {
      const { startDate, endDate } = this.parseTimeRange(timeRange);
      
      // Fetch usage data from storage
      const usageData = await storage.getTokenUsageByChild(childId, startDate, endDate);
      
      if (!usageData || usageData.length === 0) {
        return this.getEmptyAnalytics();
      }

      // Calculate analytics
      const analytics: UsageAnalytics = {
        totalTokens: usageData.reduce((sum, u) => sum + u.totalTokens, 0),
        totalCost: usageData.reduce((sum, u) => sum + u.cost, 0),
        requestCount: usageData.length,
        averageResponseTime: usageData.reduce((sum, u) => sum + (u.responseTime || 0), 0) / usageData.length,
        
        providerBreakdown: this.calculateProviderBreakdown(usageData),
        requestTypeBreakdown: this.calculateRequestTypeBreakdown(usageData),
        dailyUsage: this.calculateDailyUsage(usageData),
        costSavings: this.calculateCostSavings(usageData)
      };

      return analytics;
    } catch (error) {
      console.error('[TOKEN-TRACKER] Error getting usage analytics:', error);
      throw error;
    }
  }

  /**
   * Parse time range string to dates
   */
  private parseTimeRange(timeRange: string): { startDate: Date; endDate: Date } {
    const endDate = new Date();
    const startDate = new Date();

    switch (timeRange) {
      case '1d':
        startDate.setDate(endDate.getDate() - 1);
        break;
      case '7d':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(endDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(endDate.getDate() - 90);
        break;
      default:
        startDate.setDate(endDate.getDate() - 7);
    }

    return { startDate, endDate };
  }

  /**
   * Calculate provider breakdown
   */
  private calculateProviderBreakdown(usageData: any[]): Record<AIProvider, any> {
    const breakdown: Record<AIProvider, any> = {
      deepseek: { tokens: 0, cost: 0, requests: 0, averageResponseTime: 0 },
      openai: { tokens: 0, cost: 0, requests: 0, averageResponseTime: 0 }
    };

    usageData.forEach(usage => {
      const provider = usage.provider as AIProvider;
      if (breakdown[provider]) {
        breakdown[provider].tokens += usage.totalTokens;
        breakdown[provider].cost += usage.cost;
        breakdown[provider].requests += 1;
        breakdown[provider].averageResponseTime += usage.responseTime || 0;
      }
    });

    // Calculate averages
    Object.keys(breakdown).forEach(provider => {
      const p = provider as AIProvider;
      if (breakdown[p].requests > 0) {
        breakdown[p].averageResponseTime = breakdown[p].averageResponseTime / breakdown[p].requests;
      }
    });

    return breakdown;
  }

  /**
   * Calculate request type breakdown
   */
  private calculateRequestTypeBreakdown(usageData: any[]): Record<string, any> {
    const breakdown: Record<string, any> = {};

    usageData.forEach(usage => {
      const type = usage.requestType || 'chat';
      if (!breakdown[type]) {
        breakdown[type] = { tokens: 0, cost: 0, requests: 0 };
      }
      breakdown[type].tokens += usage.totalTokens;
      breakdown[type].cost += usage.cost;
      breakdown[type].requests += 1;
    });

    return breakdown;
  }

  /**
   * Calculate daily usage
   */
  private calculateDailyUsage(usageData: any[]): Array<any> {
    const dailyMap = new Map<string, { tokens: number; cost: number; requests: number }>();

    usageData.forEach(usage => {
      const date = new Date(usage.timestamp).toISOString().split('T')[0];
      const existing = dailyMap.get(date) || { tokens: 0, cost: 0, requests: 0 };
      
      dailyMap.set(date, {
        tokens: existing.tokens + usage.totalTokens,
        cost: existing.cost + usage.cost,
        requests: existing.requests + 1
      });
    });

    return Array.from(dailyMap.entries()).map(([date, data]) => ({
      date,
      ...data
    })).sort((a, b) => a.date.localeCompare(b.date));
  }

  /**
   * Calculate cost savings from optimizations
   */
  private calculateCostSavings(usageData: any[]): any {
    const cachedRequests = usageData.filter(u => u.cached).length;
    const fallbackRequests = usageData.filter(u => u.fallbackUsed).length;
    
    // Estimate savings (cached requests save ~90% cost, intelligent routing saves ~60%)
    const cachingTokensSaved = cachedRequests * 100; // Estimated average tokens per request
    const cachingCostSaved = cachedRequests * 0.001; // Estimated cost savings per cached request
    const intelligentRoutingSaved = fallbackRequests * 0.002; // Estimated savings from smart routing

    return {
      cachingTokensSaved,
      cachingCostSaved,
      intelligentRoutingSaved
    };
  }

  /**
   * Get empty analytics structure
   */
  private getEmptyAnalytics(): UsageAnalytics {
    return {
      totalTokens: 0,
      totalCost: 0,
      requestCount: 0,
      averageResponseTime: 0,
      providerBreakdown: {
        deepseek: { tokens: 0, cost: 0, requests: 0, averageResponseTime: 0 },
        openai: { tokens: 0, cost: 0, requests: 0, averageResponseTime: 0 }
      },
      requestTypeBreakdown: {},
      dailyUsage: [],
      costSavings: {
        cachingTokensSaved: 0,
        cachingCostSaved: 0,
        intelligentRoutingSaved: 0
      }
    };
  }

  /**
   * Clean up old cost cache entries
   */
  private cleanupCostCache(): void {
    // Simple cleanup - could be enhanced with timestamp tracking
    if (this.costCache.size > 1000) {
      const entries = Array.from(this.costCache.entries());
      const toKeep = entries.slice(-500); // Keep most recent 500
      this.costCache.clear();
      toKeep.forEach(([key, value]) => this.costCache.set(key, value));
    }
  }

  /**
   * Get real-time usage for a child
   */
  async getRealTimeUsage(childId: string): Promise<any> {
    const today = new Date().toISOString().split('T')[0];
    const key = `metrics:${childId}:${today}`;
    
    // Get from cache and recent buffer
    const bufferedUsage = this.usageBuffer
      .filter(u => u.childId === childId)
      .reduce((acc, u) => {
        acc.tokens += u.totalTokens;
        acc.cost += u.cost;
        acc.requests += 1;
        return acc;
      }, { tokens: 0, cost: 0, requests: 0 });

    return bufferedUsage;
  }

  /**
   * Get system-wide analytics (admin only)
   */
  async getSystemAnalytics(timeRange: string): Promise<any> {
    try {
      const { startDate, endDate } = this.parseTimeRange(timeRange);
      const systemUsage = await storage.getSystemTokenUsage(startDate, endDate);
      
      return {
        totalUsers: systemUsage.uniqueUsers || 0,
        totalTokens: systemUsage.totalTokens || 0,
        totalCost: systemUsage.totalCost || 0,
        totalRequests: systemUsage.totalRequests || 0,
        averageResponseTime: systemUsage.averageResponseTime || 0,
        topUsers: systemUsage.topUsers || [],
        hourlyUsage: systemUsage.hourlyUsage || [],
        errorRate: systemUsage.errorRate || 0
      };
    } catch (error) {
      console.error('[TOKEN-TRACKER] Error getting system analytics:', error);
      throw error;
    }
  }

  /**
   * Health check for token tracker
   */
  healthCheck(): any {
    return {
      status: 'healthy',
      bufferSize: this.usageBuffer.length,
      cacheSize: this.costCache.size,
      memoryUsage: process.memoryUsage(),
      uptime: process.uptime()
    };
  }
}

export const enhancedTokenTracker = new EnhancedTokenTracker();