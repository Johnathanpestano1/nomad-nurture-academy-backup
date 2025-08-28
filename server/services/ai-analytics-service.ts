import { db } from '../db';
import {
  aiUsage,
  aiUsageAnalytics,
  aiCostProjections,
  parentAiReports,
  educationalEffectiveness,
  aiInteractions,
  children,
  users,
  lessonSessions,
  learningContext
} from '@shared/schema';
import { eq, and, gte, lte, sql, desc, asc } from 'drizzle-orm';
import { startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subDays, addDays, format } from 'date-fns';
import { nanoid } from 'nanoid';

// Cost configuration per model (in cents per 1000 tokens)
const MODEL_COSTS = {
  deepseek: {
    input: 0.14,  // $0.0014 per 1K tokens
    output: 0.28, // $0.0028 per 1K tokens
  },
  openai: {
    input: 0.3,  // $0.003 per 1K tokens (GPT-4o mini)
    output: 1.2, // $0.012 per 1K tokens
  }
};

interface UsageMetrics {
  tokenCount: number;
  costCents: number;
  interactionCount: number;
}

interface ModelBreakdown {
  deepseek: UsageMetrics;
  openai: UsageMetrics;
}

interface InteractionTypeBreakdown {
  tutoring: number;
  assessment: number;
  voice: number;
  chat: number;
  lesson: number;
}

export class AIAnalyticsService {
  /**
   * Track AI usage for a specific interaction
   */
  async trackUsage(params: {
    childId: string;
    modelUsed: 'deepseek' | 'openai';
    interactionType: string;
    tokensUsed: number;
    isOutput?: boolean;
    context?: any;
    sessionId?: string;
    effectiveness?: any;
  }): Promise<void> {
    try {
      // Calculate cost based on model and token type
      const costPerThousand = params.isOutput 
        ? MODEL_COSTS[params.modelUsed].output 
        : MODEL_COSTS[params.modelUsed].input;
      
      const costCents = Math.ceil((params.tokensUsed / 1000) * costPerThousand * 100);

      // Record in aiUsage table
      await db.insert(aiUsage).values({
        childId: params.childId,
        modelUsed: params.modelUsed,
        interactionType: params.interactionType,
        tokensUsed: params.tokensUsed,
        costCents,
        conversationCount: 1,
        educationalContext: params.context,
      });

      // Update daily analytics aggregation
      await this.updateDailyAnalytics(params.childId, new Date());
      
      // Track educational effectiveness if provided
      if (params.effectiveness) {
        await this.trackEducationalEffectiveness({
          childId: params.childId,
          interactionType: params.interactionType,
          ...params.effectiveness
        });
      }

      console.log(`📊 AI Usage Tracked: ${params.tokensUsed} tokens, $${(costCents/100).toFixed(4)} for child ${params.childId}`);
    } catch (error) {
      console.error('Failed to track AI usage:', error);
    }
  }

  /**
   * Update daily analytics aggregation
   */
  private async updateDailyAnalytics(childId: string, date: Date): Promise<void> {
    const dateStr = format(date, 'yyyy-MM-dd');
    
    // Get today's usage data
    const todayUsage = await db
      .select({
        modelUsed: aiUsage.modelUsed,
        interactionType: aiUsage.interactionType,
        totalTokens: sql<number>`SUM(${aiUsage.tokensUsed})`,
        totalCost: sql<number>`SUM(${aiUsage.costCents})`,
        interactionCount: sql<number>`COUNT(*)`,
      })
      .from(aiUsage)
      .where(
        and(
          eq(aiUsage.childId, childId),
          gte(aiUsage.createdAt, startOfDay(date)),
          lte(aiUsage.createdAt, endOfDay(date))
        )
      )
      .groupBy(aiUsage.modelUsed, aiUsage.interactionType);

    // Aggregate metrics
    const metrics = {
      deepseekTokens: 0,
      deepseekCostCents: 0,
      deepseekInteractions: 0,
      openaiTokens: 0,
      openaiCostCents: 0,
      openaiInteractions: 0,
      tutoringInteractions: 0,
      assessmentInteractions: 0,
      voiceInteractions: 0,
      chatInteractions: 0,
    };

    todayUsage.forEach((usage) => {
      if (usage.modelUsed === 'deepseek') {
        metrics.deepseekTokens += usage.totalTokens || 0;
        metrics.deepseekCostCents += usage.totalCost || 0;
        metrics.deepseekInteractions += usage.interactionCount || 0;
      } else if (usage.modelUsed === 'openai') {
        metrics.openaiTokens += usage.totalTokens || 0;
        metrics.openaiCostCents += usage.totalCost || 0;
        metrics.openaiInteractions += usage.interactionCount || 0;
      }

      // Count by interaction type
      switch (usage.interactionType) {
        case 'tutoring':
          metrics.tutoringInteractions += usage.interactionCount || 0;
          break;
        case 'assessment':
          metrics.assessmentInteractions += usage.interactionCount || 0;
          break;
        case 'voice':
          metrics.voiceInteractions += usage.interactionCount || 0;
          break;
        case 'chat':
          metrics.chatInteractions += usage.interactionCount || 0;
          break;
      }
    });

    // Upsert analytics record
    const existingAnalytics = await db
      .select()
      .from(aiUsageAnalytics)
      .where(
        and(
          eq(aiUsageAnalytics.childId, childId),
          eq(aiUsageAnalytics.date, dateStr)
        )
      );

    if (existingAnalytics.length > 0) {
      // Update existing record
      await db
        .update(aiUsageAnalytics)
        .set({
          ...metrics,
          updatedAt: new Date(),
        })
        .where(eq(aiUsageAnalytics.id, existingAnalytics[0].id));
    } else {
      // Create new record
      await db.insert(aiUsageAnalytics).values({
        id: nanoid(),
        childId,
        date: dateStr,
        ...metrics,
      });
    }
  }

  /**
   * Track educational effectiveness metrics
   */
  private async trackEducationalEffectiveness(params: {
    childId: string;
    lessonId?: string;
    assessmentId?: string;
    interactionType: string;
    misconceptionsCorrected?: string[];
    conceptsReinforced?: string[];
    engagementLevel?: number;
    responseRelevance?: number;
    responseClarity?: number;
  }): Promise<void> {
    await db.insert(educationalEffectiveness).values({
      id: nanoid(),
      childId: params.childId,
      lessonId: params.lessonId,
      assessmentId: params.assessmentId,
      interactionType: params.interactionType,
      misconceptionsCorrected: params.misconceptionsCorrected || [],
      conceptsReinforced: params.conceptsReinforced || [],
      engagementLevel: params.engagementLevel,
      responseRelevance: params.responseRelevance,
      responseClarity: params.responseClarity,
    });
  }

  /**
   * Get real-time usage statistics for a child
   */
  async getRealTimeUsage(childId: string, timeframe: 'today' | 'week' | 'month'): Promise<{
    totalTokens: number;
    totalCostCents: number;
    totalInteractions: number;
    modelBreakdown: ModelBreakdown;
    interactionTypeBreakdown: InteractionTypeBreakdown;
    recentSessions: any[];
  }> {
    const now = new Date();
    let startDate: Date;

    switch (timeframe) {
      case 'today':
        startDate = startOfDay(now);
        break;
      case 'week':
        startDate = startOfWeek(now);
        break;
      case 'month':
        startDate = startOfMonth(now);
        break;
    }

    // Get usage data
    const usage = await db
      .select()
      .from(aiUsage)
      .where(
        and(
          eq(aiUsage.childId, childId),
          gte(aiUsage.createdAt, startDate)
        )
      );

    // Aggregate metrics
    const modelBreakdown: ModelBreakdown = {
      deepseek: { tokenCount: 0, costCents: 0, interactionCount: 0 },
      openai: { tokenCount: 0, costCents: 0, interactionCount: 0 },
    };

    const interactionTypeBreakdown: InteractionTypeBreakdown = {
      tutoring: 0,
      assessment: 0,
      voice: 0,
      chat: 0,
      lesson: 0,
    };

    let totalTokens = 0;
    let totalCostCents = 0;

    usage.forEach((record) => {
      totalTokens += record.tokensUsed;
      totalCostCents += record.costCents;

      // Model breakdown
      if (record.modelUsed === 'deepseek' || record.modelUsed === 'openai') {
        modelBreakdown[record.modelUsed].tokenCount += record.tokensUsed;
        modelBreakdown[record.modelUsed].costCents += record.costCents;
        modelBreakdown[record.modelUsed].interactionCount += 1;
      }

      // Interaction type breakdown
      const type = record.interactionType as keyof InteractionTypeBreakdown;
      if (type in interactionTypeBreakdown) {
        interactionTypeBreakdown[type] += 1;
      }
    });

    // Get recent sessions
    const recentSessions = await db
      .select({
        id: lessonSessions.id,
        lessonId: lessonSessions.lessonId,
        startedAt: lessonSessions.startedAt,
        completedAt: lessonSessions.completedAt,
        totalTimeSpent: lessonSessions.totalTimeSpent,
      })
      .from(lessonSessions)
      .where(eq(lessonSessions.childId, childId))
      .orderBy(desc(lessonSessions.startedAt))
      .limit(5);

    return {
      totalTokens,
      totalCostCents,
      totalInteractions: usage.length,
      modelBreakdown,
      interactionTypeBreakdown,
      recentSessions,
    };
  }

  /**
   * Calculate and update cost projections
   */
  async updateCostProjections(userId: string): Promise<void> {
    const now = new Date();
    
    // Get children for this user
    const userChildren = await db
      .select()
      .from(children)
      .where(eq(children.parentId, userId));

    if (userChildren.length === 0) return;

    const childIds = userChildren.map(c => c.id);

    // Calculate costs for different periods
    const dailyCost = await this.calculatePeriodCost(childIds, startOfDay(now), endOfDay(now));
    const weeklyCost = await this.calculatePeriodCost(childIds, startOfWeek(now), endOfWeek(now));
    const monthlyCost = await this.calculatePeriodCost(childIds, startOfMonth(now), endOfMonth(now));

    // Calculate trend based on last 7 days
    const lastWeekCost = await this.calculatePeriodCost(childIds, subDays(now, 14), subDays(now, 7));
    const thisWeekCost = await this.calculatePeriodCost(childIds, subDays(now, 7), now);
    
    let trendDirection: 'increasing' | 'stable' | 'decreasing' = 'stable';
    let trendPercentage = 0;
    
    if (lastWeekCost > 0) {
      const change = ((thisWeekCost - lastWeekCost) / lastWeekCost) * 100;
      trendPercentage = Math.round(change);
      
      if (change > 10) trendDirection = 'increasing';
      else if (change < -10) trendDirection = 'decreasing';
    }

    // Calculate model breakdown
    const modelCosts = await this.getModelCostBreakdown(childIds, startOfMonth(now), endOfMonth(now));

    // Project future costs based on trend
    const projectedDailyCost = Math.round(dailyCost * (1 + trendPercentage / 100));
    const projectedWeeklyCost = Math.round(weeklyCost * (1 + trendPercentage / 100));
    const projectedMonthlyCost = Math.round(monthlyCost * (1 + trendPercentage / 100));

    // Upsert projection record
    await db.insert(aiCostProjections).values({
      id: nanoid(),
      userId,
      projectionPeriod: 'monthly',
      currentDailyCostCents: dailyCost,
      currentWeeklyCostCents: weeklyCost,
      currentMonthlyCostCents: monthlyCost,
      projectedDailyCostCents: projectedDailyCost,
      projectedWeeklyCostCents: projectedWeeklyCost,
      projectedMonthlyCostCents: projectedMonthlyCost,
      trendDirection,
      trendPercentage: trendPercentage.toString(),
      modelCostBreakdown: modelCosts,
    });
  }

  /**
   * Calculate cost for a specific period
   */
  private async calculatePeriodCost(childIds: string[], startDate: Date, endDate: Date): Promise<number> {
    const result = await db
      .select({
        totalCost: sql<number>`SUM(${aiUsage.costCents})`,
      })
      .from(aiUsage)
      .where(
        and(
          sql`${aiUsage.childId} IN (${sql.join(childIds.map(id => sql`${id}`), sql`, `)})`,
          gte(aiUsage.createdAt, startDate),
          lte(aiUsage.createdAt, endDate)
        )
      );

    return result[0]?.totalCost || 0;
  }

  /**
   * Get model cost breakdown
   */
  private async getModelCostBreakdown(childIds: string[], startDate: Date, endDate: Date): Promise<any> {
    const costs = await db
      .select({
        modelUsed: aiUsage.modelUsed,
        totalCost: sql<number>`SUM(${aiUsage.costCents})`,
      })
      .from(aiUsage)
      .where(
        and(
          sql`${aiUsage.childId} IN (${sql.join(childIds.map(id => sql`${id}`), sql`, `)})`,
          gte(aiUsage.createdAt, startDate),
          lte(aiUsage.createdAt, endDate)
        )
      )
      .groupBy(aiUsage.modelUsed);

    const totalCost = costs.reduce((sum, c) => sum + (c.totalCost || 0), 0);
    const breakdown: any = {};

    costs.forEach((c) => {
      const percentage = totalCost > 0 ? ((c.totalCost || 0) / totalCost) * 100 : 0;
      breakdown[c.modelUsed] = {
        costCents: c.totalCost || 0,
        percentage: Math.round(percentage),
      };
    });

    return breakdown;
  }

  /**
   * Generate parent report
   */
  async generateParentReport(parentId: string, reportPeriod: 'daily' | 'weekly' | 'monthly'): Promise<string> {
    const now = new Date();
    let startDate: Date;
    let endDate: Date;

    switch (reportPeriod) {
      case 'daily':
        startDate = startOfDay(now);
        endDate = endOfDay(now);
        break;
      case 'weekly':
        startDate = startOfWeek(now);
        endDate = endOfWeek(now);
        break;
      case 'monthly':
        startDate = startOfMonth(now);
        endDate = endOfMonth(now);
        break;
    }

    // Get children for this parent
    const parentChildren = await db
      .select()
      .from(children)
      .where(eq(children.parentId, parentId));

    if (parentChildren.length === 0) {
      throw new Error('No children found for this parent');
    }

    // Collect analytics for each child
    const childrenAnalytics = [];
    let totalInteractions = 0;
    let totalTokensUsed = 0;
    let totalCostCents = 0;

    for (const child of parentChildren) {
      const usage = await this.getRealTimeUsage(child.id, reportPeriod === 'daily' ? 'today' : reportPeriod === 'weekly' ? 'week' : 'month');
      
      totalInteractions += usage.totalInteractions;
      totalTokensUsed += usage.totalTokens;
      totalCostCents += usage.totalCostCents;

      // Get learning insights
      const insights = await this.getLearningInsights(child.id, startDate, endDate);

      childrenAnalytics.push({
        childId: child.id,
        childName: child.name,
        interactions: usage.totalInteractions,
        tokenUsage: usage.totalTokens,
        costCents: usage.totalCostCents,
        topSubjects: insights.topSubjects,
        engagementScore: insights.engagementScore,
        learningInsights: insights.insights,
      });
    }

    // Get conversation summaries
    const conversationSummaries = await this.getConversationSummaries(parentChildren.map(c => c.id), startDate, endDate);

    // Get learning highlights
    const learningHighlights = await this.getLearningHighlights(parentChildren.map(c => c.id), startDate, endDate);

    // Calculate cost breakdowns
    const costByModel = await this.getModelCostBreakdown(parentChildren.map(c => c.id), startDate, endDate);
    
    // Project next period cost
    const projectedCost = Math.round(totalCostCents * 1.1); // Simple 10% growth projection

    // Create report
    const report = await db.insert(parentAiReports).values({
      id: nanoid(),
      parentId,
      reportPeriod,
      startDate: format(startDate, 'yyyy-MM-dd'),
      endDate: format(endDate, 'yyyy-MM-dd'),
      totalInteractions,
      totalTokensUsed,
      totalCostCents,
      childrenAnalytics,
      learningHighlights,
      conversationSummaries,
      costByModel,
      costByInteractionType: {}, // TODO: Calculate this
      projectedNextPeriodCost: projectedCost,
    }).returning();

    return report[0].id;
  }

  /**
   * Get learning insights for a child
   */
  private async getLearningInsights(childId: string, startDate: Date, endDate: Date): Promise<{
    topSubjects: string[];
    engagementScore: number;
    insights: string[];
  }> {
    // Get AI interactions
    const interactions = await db
      .select()
      .from(aiInteractions)
      .where(
        and(
          eq(aiInteractions.childId, childId),
          gte(aiInteractions.createdAt, startDate),
          lte(aiInteractions.createdAt, endDate)
        )
      );

    // Extract subjects from context
    const subjects = new Map<string, number>();
    interactions.forEach((interaction) => {
      const subject = interaction.context?.subject || 'General';
      subjects.set(subject, (subjects.get(subject) || 0) + 1);
    });

    // Sort subjects by frequency
    const topSubjects = Array.from(subjects.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([subject]) => subject);

    // Calculate engagement score
    const engagementScore = Math.min(10, Math.round(interactions.length / 5));

    // Generate insights
    const insights: string[] = [];
    if (interactions.length > 10) {
      insights.push('High engagement with AI tutoring');
    }
    if (topSubjects.includes('Math')) {
      insights.push('Strong focus on mathematical concepts');
    }
    if (engagementScore >= 7) {
      insights.push('Excellent learning momentum');
    }

    return { topSubjects, engagementScore, insights };
  }

  /**
   * Get conversation summaries
   */
  private async getConversationSummaries(childIds: string[], startDate: Date, endDate: Date): Promise<any[]> {
    const summaries = [];

    for (const childId of childIds) {
      const interactions = await db
        .select()
        .from(aiInteractions)
        .where(
          and(
            eq(aiInteractions.childId, childId),
            gte(aiInteractions.createdAt, startDate),
            lte(aiInteractions.createdAt, endDate)
          )
        )
        .limit(10);

      if (interactions.length > 0) {
        // Extract key topics and insights
        const keyTopics = new Set<string>();
        const misconceptions = new Set<string>();
        const strengths = new Set<string>();

        interactions.forEach((interaction) => {
          // Extract from effectiveness data
          if (interaction.effectiveness?.misconceptionsCorrected) {
            interaction.effectiveness.misconceptionsCorrected.forEach((m: string) => misconceptions.add(m));
          }
          if (interaction.effectiveness?.conceptsReinforced) {
            interaction.effectiveness.conceptsReinforced.forEach((c: string) => strengths.add(c));
          }
          // Extract topics from context
          if (interaction.context?.concepts) {
            interaction.context.concepts.forEach((c: string) => keyTopics.add(c));
          }
        });

        summaries.push({
          childId,
          subject: interactions[0].context?.subject || 'General Learning',
          keyTopics: Array.from(keyTopics).slice(0, 5),
          misconceptionsAddressed: Array.from(misconceptions).slice(0, 3),
          strengthsIdentified: Array.from(strengths).slice(0, 3),
        });
      }
    }

    return summaries;
  }

  /**
   * Get learning highlights
   */
  private async getLearningHighlights(childIds: string[], startDate: Date, endDate: Date): Promise<any[]> {
    const highlights = [];

    for (const childId of childIds) {
      const child = await db
        .select()
        .from(children)
        .where(eq(children.id, childId))
        .limit(1);

      if (child.length === 0) continue;

      // Get effectiveness metrics
      const effectiveness = await db
        .select()
        .from(educationalEffectiveness)
        .where(
          and(
            eq(educationalEffectiveness.childId, childId),
            gte(educationalEffectiveness.measuredAt, startDate),
            lte(educationalEffectiveness.measuredAt, endDate)
          )
        )
        .orderBy(desc(educationalEffectiveness.improvementPercentage))
        .limit(3);

      effectiveness.forEach((eff) => {
        if (eff.improvementPercentage && Number(eff.improvementPercentage) > 20) {
          highlights.push({
            childId,
            highlight: `${Number(eff.improvementPercentage).toFixed(0)}% improvement`,
            subject: eff.interactionType,
            achievement: eff.learningObjectiveMet ? 'Objective achieved' : 'Good progress',
          });
        }
      });
    }

    return highlights;
  }

  /**
   * Get usage patterns and trends
   */
  async getUsagePatterns(childId: string, days: number = 30): Promise<{
    dailyPatterns: any[];
    peakHours: number[];
    averageSessionLength: number;
    preferredModels: Record<string, number>;
  }> {
    const startDate = subDays(new Date(), days);

    // Get daily analytics
    const dailyData = await db
      .select()
      .from(aiUsageAnalytics)
      .where(
        and(
          eq(aiUsageAnalytics.childId, childId),
          gte(aiUsageAnalytics.date, format(startDate, 'yyyy-MM-dd'))
        )
      )
      .orderBy(asc(aiUsageAnalytics.date));

    // Calculate patterns
    const dailyPatterns = dailyData.map(day => ({
      date: day.date,
      totalInteractions: (day.deepseekInteractions || 0) + (day.openaiInteractions || 0),
      totalCost: ((day.deepseekCostCents || 0) + (day.openaiCostCents || 0)) / 100,
      totalTokens: (day.deepseekTokens || 0) + (day.openaiTokens || 0),
    }));

    // Get hourly distribution (mock data for now)
    const peakHours = [9, 14, 16, 19]; // Morning, early afternoon, late afternoon, evening

    // Calculate average session length
    const avgSessionLength = dailyData.reduce((sum, day) => sum + (day.totalSessionMinutes || 0), 0) / Math.max(dailyData.length, 1);

    // Calculate preferred models
    const totalDeepseek = dailyData.reduce((sum, day) => sum + (day.deepseekInteractions || 0), 0);
    const totalOpenAI = dailyData.reduce((sum, day) => sum + (day.openaiInteractions || 0), 0);
    const total = totalDeepseek + totalOpenAI;

    const preferredModels = {
      deepseek: total > 0 ? Math.round((totalDeepseek / total) * 100) : 0,
      openai: total > 0 ? Math.round((totalOpenAI / total) * 100) : 0,
    };

    return {
      dailyPatterns,
      peakHours,
      averageSessionLength: Math.round(avgSessionLength),
      preferredModels,
    };
  }

  /**
   * Export report data
   */
  async exportReport(reportId: string, format: 'json' | 'csv'): Promise<string | object> {
    const report = await db
      .select()
      .from(parentAiReports)
      .where(eq(parentAiReports.id, reportId))
      .limit(1);

    if (report.length === 0) {
      throw new Error('Report not found');
    }

    // Mark as exported
    await db
      .update(parentAiReports)
      .set({ exportedAt: new Date() })
      .where(eq(parentAiReports.id, reportId));

    if (format === 'json') {
      return report[0];
    } else {
      // Convert to CSV format
      const csvData = this.convertToCSV(report[0]);
      return csvData;
    }
  }

  /**
   * Convert report to CSV
   */
  private convertToCSV(report: any): string {
    const headers = ['Child Name', 'Interactions', 'Tokens Used', 'Cost ($)', 'Top Subjects', 'Engagement Score'];
    const rows: string[][] = [];

    report.childrenAnalytics.forEach((child: any) => {
      rows.push([
        child.childName,
        child.interactions.toString(),
        child.tokenUsage.toString(),
        (child.costCents / 100).toFixed(2),
        child.topSubjects.join('; '),
        child.engagementScore.toString(),
      ]);
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    return csvContent;
  }
}

// Export singleton instance
export const aiAnalyticsService = new AIAnalyticsService();