import express from 'express';
import { isAuthenticated } from '../replitAuth';
import { aiAnalyticsService } from '../services/ai-analytics-service';
import { db } from '../db';
import { children, parentAiReports, aiCostProjections } from '@shared/schema';
import { eq, and, desc } from 'drizzle-orm';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';

const router = express.Router();

/**
 * Get real-time usage statistics for a child
 */
router.get('/real-time/:childId', isAuthenticated, async (req: any, res) => {
  try {
    const { childId } = req.params;
    const { timeframe = 'today' } = req.query;
    const userId = req.user.claims.sub;

    // Verify parent has access to this child
    const [child] = await db
      .select()
      .from(children)
      .where(and(eq(children.id, childId), eq(children.parentId, userId)));

    if (!child) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const usage = await aiAnalyticsService.getRealTimeUsage(
      childId,
      timeframe as 'today' | 'week' | 'month'
    );

    res.json({
      success: true,
      data: {
        ...usage,
        childName: child.name,
        formattedCost: `$${(usage.totalCostCents / 100).toFixed(2)}`,
      },
    });
  } catch (error: any) {
    console.error('Error fetching real-time usage:', error);
    res.status(500).json({ error: 'Failed to fetch usage data' });
  }
});

/**
 * Get usage patterns and trends
 */
router.get('/patterns/:childId', isAuthenticated, async (req: any, res) => {
  try {
    const { childId } = req.params;
    const { days = 30 } = req.query;
    const userId = req.user.claims.sub;

    // Verify parent has access to this child
    const [child] = await db
      .select()
      .from(children)
      .where(and(eq(children.id, childId), eq(children.parentId, userId)));

    if (!child) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const patterns = await aiAnalyticsService.getUsagePatterns(childId, parseInt(days));

    res.json({
      success: true,
      data: patterns,
    });
  } catch (error: any) {
    console.error('Error fetching usage patterns:', error);
    res.status(500).json({ error: 'Failed to fetch usage patterns' });
  }
});

/**
 * Get cost projections for the parent account
 */
router.get('/cost-projections', isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;

    // Update projections
    await aiAnalyticsService.updateCostProjections(userId);

    // Get latest projection
    const [projection] = await db
      .select()
      .from(aiCostProjections)
      .where(eq(aiCostProjections.userId, userId))
      .orderBy(desc(aiCostProjections.calculatedAt))
      .limit(1);

    if (!projection) {
      return res.json({
        success: true,
        data: {
          currentMonthlyCost: 0,
          projectedMonthlyCost: 0,
          trend: 'stable',
          message: 'No usage data available yet',
        },
      });
    }

    res.json({
      success: true,
      data: {
        currentDailyCost: `$${(projection.currentDailyCostCents / 100).toFixed(2)}`,
        currentWeeklyCost: `$${(projection.currentWeeklyCostCents / 100).toFixed(2)}`,
        currentMonthlyCost: `$${(projection.currentMonthlyCostCents / 100).toFixed(2)}`,
        projectedDailyCost: `$${(projection.projectedDailyCostCents / 100).toFixed(2)}`,
        projectedWeeklyCost: `$${(projection.projectedWeeklyCostCents / 100).toFixed(2)}`,
        projectedMonthlyCost: `$${(projection.projectedMonthlyCostCents / 100).toFixed(2)}`,
        trend: projection.trendDirection,
        trendPercentage: projection.trendPercentage,
        modelBreakdown: projection.modelCostBreakdown,
        lastUpdated: projection.calculatedAt,
      },
    });
  } catch (error: any) {
    console.error('Error fetching cost projections:', error);
    res.status(500).json({ error: 'Failed to fetch cost projections' });
  }
});

/**
 * Generate parent report
 */
router.post('/generate-report', isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const { period = 'weekly' } = req.body;

    const reportId = await aiAnalyticsService.generateParentReport(
      userId,
      period as 'daily' | 'weekly' | 'monthly'
    );

    res.json({
      success: true,
      data: {
        reportId,
        message: `${period.charAt(0).toUpperCase() + period.slice(1)} report generated successfully`,
      },
    });
  } catch (error: any) {
    console.error('Error generating report:', error);
    res.status(500).json({ error: 'Failed to generate report' });
  }
});

/**
 * Get parent reports
 */
router.get('/reports', isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const { limit = 10 } = req.query;

    const reports = await db
      .select()
      .from(parentAiReports)
      .where(eq(parentAiReports.parentId, userId))
      .orderBy(desc(parentAiReports.generatedAt))
      .limit(parseInt(limit as string));

    res.json({
      success: true,
      data: reports.map(report => ({
        id: report.id,
        period: report.reportPeriod,
        startDate: report.startDate,
        endDate: report.endDate,
        totalInteractions: report.totalInteractions,
        totalCost: `$${(report.totalCostCents / 100).toFixed(2)}`,
        generatedAt: report.generatedAt,
        viewed: !!report.viewedAt,
        exported: !!report.exportedAt,
      })),
    });
  } catch (error: any) {
    console.error('Error fetching reports:', error);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

/**
 * Get specific report details
 */
router.get('/reports/:reportId', isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const { reportId } = req.params;

    const [report] = await db
      .select()
      .from(parentAiReports)
      .where(
        and(
          eq(parentAiReports.id, reportId),
          eq(parentAiReports.parentId, userId)
        )
      );

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Mark as viewed
    if (!report.viewedAt) {
      await db
        .update(parentAiReports)
        .set({ viewedAt: new Date() })
        .where(eq(parentAiReports.id, reportId));
    }

    res.json({
      success: true,
      data: {
        ...report,
        formattedCost: `$${(report.totalCostCents / 100).toFixed(2)}`,
        projectedCost: report.projectedNextPeriodCost 
          ? `$${(report.projectedNextPeriodCost / 100).toFixed(2)}`
          : null,
      },
    });
  } catch (error: any) {
    console.error('Error fetching report:', error);
    res.status(500).json({ error: 'Failed to fetch report' });
  }
});

/**
 * Export report
 */
router.get('/reports/:reportId/export', isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const { reportId } = req.params;
    const { format = 'json' } = req.query;

    // Verify ownership
    const [report] = await db
      .select()
      .from(parentAiReports)
      .where(
        and(
          eq(parentAiReports.id, reportId),
          eq(parentAiReports.parentId, userId)
        )
      );

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    const exportData = await aiAnalyticsService.exportReport(
      reportId,
      format as 'json' | 'csv'
    );

    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="ai-usage-report-${reportId}.csv"`);
      res.send(exportData);
    } else {
      res.json({
        success: true,
        data: exportData,
      });
    }
  } catch (error: any) {
    console.error('Error exporting report:', error);
    res.status(500).json({ error: 'Failed to export report' });
  }
});

/**
 * Get usage summary for dashboard
 */
router.get('/dashboard-summary', isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;

    // Get all children
    const userChildren = await db
      .select()
      .from(children)
      .where(eq(children.parentId, userId));

    if (userChildren.length === 0) {
      return res.json({
        success: true,
        data: {
          totalChildren: 0,
          todayUsage: { tokens: 0, cost: '$0.00', interactions: 0 },
          monthUsage: { tokens: 0, cost: '$0.00', interactions: 0 },
          topModel: 'None',
          message: 'Add children to start tracking AI usage',
        },
      });
    }

    // Aggregate today's usage
    let todayTokens = 0;
    let todayCost = 0;
    let todayInteractions = 0;
    let monthTokens = 0;
    let monthCost = 0;
    let monthInteractions = 0;

    for (const child of userChildren) {
      const todayUsage = await aiAnalyticsService.getRealTimeUsage(child.id, 'today');
      const monthUsage = await aiAnalyticsService.getRealTimeUsage(child.id, 'month');

      todayTokens += todayUsage.totalTokens;
      todayCost += todayUsage.totalCostCents;
      todayInteractions += todayUsage.totalInteractions;

      monthTokens += monthUsage.totalTokens;
      monthCost += monthUsage.totalCostCents;
      monthInteractions += monthUsage.totalInteractions;
    }

    // Determine top model
    const topModel = monthTokens > 0 ? 'DeepSeek V3' : 'None';

    res.json({
      success: true,
      data: {
        totalChildren: userChildren.length,
        todayUsage: {
          tokens: todayTokens,
          cost: `$${(todayCost / 100).toFixed(2)}`,
          interactions: todayInteractions,
        },
        monthUsage: {
          tokens: monthTokens,
          cost: `$${(monthCost / 100).toFixed(2)}`,
          interactions: monthInteractions,
        },
        topModel,
        lastUpdated: new Date().toISOString(),
      },
    });
  } catch (error: any) {
    console.error('Error fetching dashboard summary:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard summary' });
  }
});

/**
 * Set budget alert threshold
 */
router.post('/budget-alert', isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const { thresholdDollars } = req.body;

    if (!thresholdDollars || thresholdDollars < 0) {
      return res.status(400).json({ error: 'Invalid threshold amount' });
    }

    const thresholdCents = Math.round(thresholdDollars * 100);

    // Update or create cost projection with budget threshold
    await db
      .insert(aiCostProjections)
      .values({
        userId,
        projectionPeriod: 'monthly',
        budgetThresholdCents: thresholdCents,
        currentDailyCostCents: 0,
        currentWeeklyCostCents: 0,
        currentMonthlyCostCents: 0,
        projectedDailyCostCents: 0,
        projectedWeeklyCostCents: 0,
        projectedMonthlyCostCents: 0,
      })
      .onConflictDoUpdate({
        target: [aiCostProjections.userId, aiCostProjections.projectionPeriod],
        set: {
          budgetThresholdCents: thresholdCents,
          budgetAlertSent: false,
        },
      });

    res.json({
      success: true,
      message: `Budget alert set for $${thresholdDollars}`,
    });
  } catch (error: any) {
    console.error('Error setting budget alert:', error);
    res.status(500).json({ error: 'Failed to set budget alert' });
  }
});

/**
 * Track usage from other services (internal endpoint)
 */
router.post('/track', async (req, res) => {
  try {
    const {
      childId,
      modelUsed,
      interactionType,
      tokensUsed,
      isOutput,
      context,
      sessionId,
      effectiveness,
    } = req.body;

    await aiAnalyticsService.trackUsage({
      childId,
      modelUsed,
      interactionType,
      tokensUsed,
      isOutput,
      context,
      sessionId,
      effectiveness,
    });

    res.json({ success: true });
  } catch (error: any) {
    console.error('Error tracking usage:', error);
    res.status(500).json({ error: 'Failed to track usage' });
  }
});

export default router;