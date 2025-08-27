/**
 * Monitoring Dashboard API Routes
 * 
 * Comprehensive API endpoints for monitoring dashboards including
 * AI health, performance metrics, cost analytics, and system status.
 */

import { Router } from 'express';
import { getHealthMonitor, createHealthDashboard } from '../utils/health-monitor';
import { getBenchmark } from '../utils/performance-benchmark';
import { getErrorReporter } from '../utils/error-reporter';
import { getLogger } from '../utils/ai-logger';
import { getConfigManager } from '../utils/config-manager';
import { calculateMonthlyBilling } from '../utils/cost-calculator';

const router = Router();

/**
 * Get comprehensive dashboard overview
 */
router.get('/dashboard', async (req, res) => {
  try {
    const healthMonitor = getHealthMonitor();
    const errorReporter = getErrorReporter();
    const benchmark = getBenchmark();
    const logger = getLogger();
    const config = getConfigManager();

    // Get current time and calculate time ranges
    const now = new Date();
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const last7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Gather all dashboard data
    const [
      healthData,
      errorStats,
      performanceReport,
      analyticsData
    ] = await Promise.all([
      healthMonitor.getHealthReport(),
      errorReporter.getErrorStats('24h'),
      benchmark.generatePerformanceReport('24h'),
      logger.analytics({ period: '24h' })
    ]);

    const dashboard = {
      timestamp: now.toISOString(),
      environment: config.environment,
      overview: {
        status: healthData.overall_status,
        total_services: healthData.summary.total_services,
        healthy_services: healthData.summary.healthy_services,
        total_errors_24h: errorStats.totalErrors,
        total_interactions_24h: analyticsData.summary?.total_interactions || 0,
        average_response_time: healthData.summary.average_response_time,
        uptime: calculateSystemUptime()
      },
      health: {
        services: healthData.services,
        last_check: healthData.timestamp,
        alerts: errorStats.activeIncidents
      },
      performance: {
        models: performanceReport.modelPerformance,
        trends: performanceReport.trends,
        benchmarks_run: performanceReport.summary?.totalBenchmarks || 0
      },
      errors: {
        total_24h: errorStats.totalErrors,
        by_severity: errorStats.errorsBySeverity,
        by_category: errorStats.errorsByCategory,
        top_errors: errorStats.topErrors.slice(0, 5)
      },
      analytics: {
        interactions: analyticsData.summary?.total_interactions || 0,
        unique_users: analyticsData.summary?.unique_users || 0,
        total_cost: analyticsData.summary?.total_cost || 0,
        model_usage: analyticsData.summary?.model_usage || {}
      },
      system: {
        memory_usage: process.memoryUsage(),
        uptime: process.uptime(),
        version: process.version,
        platform: process.platform,
        node_env: process.env.NODE_ENV
      }
    };

    res.json(dashboard);
  } catch (error) {
    console.error('Dashboard API error:', error);
    res.status(500).json({
      error: 'Failed to generate dashboard data',
      message: error.message
    });
  }
});

/**
 * Get AI services health status
 */
router.get('/health', async (req, res) => {
  try {
    const healthMonitor = getHealthMonitor();
    const report = healthMonitor.getHealthReport();
    
    res.json({
      ...report,
      checks_enabled: healthMonitor.monitoringActive
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to get health status',
      message: error.message
    });
  }
});

/**
 * Get performance metrics
 */
router.get('/performance', async (req, res) => {
  try {
    const { service, hours = '24' } = req.query;
    const healthMonitor = getHealthMonitor();
    
    const metrics = healthMonitor.getPerformanceMetrics(
      service as string,
      parseInt(hours as string)
    );
    
    res.json(metrics);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to get performance metrics',
      message: error.message
    });
  }
});

/**
 * Get error analytics
 */
router.get('/errors', async (req, res) => {
  try {
    const { timeRange = '24h' } = req.query;
    const errorReporter = getErrorReporter();
    
    const stats = errorReporter.getErrorStats(timeRange as string);
    
    res.json(stats);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to get error analytics',
      message: error.message
    });
  }
});

/**
 * Get specific error details
 */
router.get('/errors/:fingerprint', async (req, res) => {
  try {
    const { fingerprint } = req.params;
    const errorReporter = getErrorReporter();
    
    const errorReport = errorReporter.getErrorReport(fingerprint);
    
    if (!errorReport) {
      return res.status(404).json({
        error: 'Error not found',
        fingerprint
      });
    }
    
    res.json(errorReport);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to get error details',
      message: error.message
    });
  }
});

/**
 * Get AI usage analytics
 */
router.get('/analytics', async (req, res) => {
  try {
    const { 
      period = '24h',
      includeDetails = false 
    } = req.query;
    
    const logger = getLogger();
    const analytics = await logger.analytics({
      period: period as string,
      includeDetails: includeDetails === 'true'
    });
    
    res.json(analytics);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to get analytics',
      message: error.message
    });
  }
});

/**
 * Get cost analytics
 */
router.get('/costs', async (req, res) => {
  try {
    const { 
      userId,
      timeRange = '30d',
      groupBy = 'day'
    } = req.query;
    
    // This would integrate with your actual cost tracking
    // For now, return mock data structure
    const costAnalytics = {
      timeRange,
      groupBy,
      total_cost: 0,
      cost_breakdown: {
        deepseek: 0,
        openai: 0,
        voice: 0
      },
      daily_costs: [],
      top_users: [],
      cost_trends: {
        trend: 'stable',
        change_percentage: 0
      }
    };
    
    res.json(costAnalytics);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to get cost analytics',
      message: error.message
    });
  }
});

/**
 * Get system configuration
 */
router.get('/config', async (req, res) => {
  try {
    const configManager = getConfigManager();
    const config = configManager.getAll();
    
    // Remove sensitive information
    const sanitizedConfig = sanitizeConfig(config);
    
    res.json({
      environment: configManager.environment,
      config: sanitizedConfig,
      last_updated: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to get configuration',
      message: error.message
    });
  }
});

/**
 * Update configuration (development only)
 */
router.patch('/config', async (req, res) => {
  try {
    const configManager = getConfigManager();
    
    // Only allow config updates in development
    if (configManager.environment !== 'development') {
      return res.status(403).json({
        error: 'Configuration updates only allowed in development'
      });
    }
    
    const { path, value } = req.body;
    
    if (!path || value === undefined) {
      return res.status(400).json({
        error: 'Path and value are required'
      });
    }
    
    configManager.set(path, value);
    
    res.json({
      success: true,
      path,
      value,
      updated_at: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to update configuration',
      message: error.message
    });
  }
});

/**
 * Trigger manual health check
 */
router.post('/health/check', async (req, res) => {
  try {
    const healthMonitor = getHealthMonitor();
    const results = await healthMonitor.performHealthChecks();
    
    res.json({
      success: true,
      results,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to perform health check',
      message: error.message
    });
  }
});

/**
 * Run performance benchmark
 */
router.post('/performance/benchmark', async (req, res) => {
  try {
    const { 
      models = ['deepseek', 'openai'],
      type = 'standard',
      options = {}
    } = req.body;
    
    const benchmark = getBenchmark();
    
    // For API safety, limit to standard benchmarks
    if (type !== 'standard') {
      return res.status(400).json({
        error: 'Only standard benchmarks allowed via API'
      });
    }
    
    const results = await benchmark.runBenchmarkSuite(models, {
      ...options,
      types: ['standard'] // Force standard only
    });
    
    res.json(results);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to run benchmark',
      message: error.message
    });
  }
});

/**
 * Export monitoring data
 */
router.get('/export', async (req, res) => {
  try {
    const { 
      type = 'all',
      format = 'json',
      timeRange = '24h'
    } = req.query;
    
    let data: any = {};
    
    switch (type) {
      case 'health':
        const healthMonitor = getHealthMonitor();
        data = healthMonitor.exportHealthData(format as string);
        break;
        
      case 'errors':
        const errorReporter = getErrorReporter();
        data = errorReporter.exportErrorData(format as string);
        break;
        
      case 'performance':
        const benchmark = getBenchmark();
        data = benchmark.exportResults(format as string, { timeRange });
        break;
        
      case 'all':
      default:
        const healthMon = getHealthMonitor();
        const errorRep = getErrorReporter();
        const benchMark = getBenchmark();
        
        data = {
          health: healthMon.exportHealthData(format as string),
          errors: errorRep.exportErrorData(format as string),
          performance: benchMark.exportResults(format as string, { timeRange }),
          exported_at: new Date().toISOString()
        };
    }
    
    if (format === 'csv' && data.mime_type) {
      res.setHeader('Content-Type', data.mime_type);
      res.setHeader('Content-Disposition', `attachment; filename="${data.filename}"`);
      res.send(data.content);
    } else {
      res.json(data);
    }
  } catch (error) {
    res.status(500).json({
      error: 'Failed to export data',
      message: error.message
    });
  }
});

/**
 * Get system status for status page
 */
router.get('/status', async (req, res) => {
  try {
    const healthMonitor = getHealthMonitor();
    const errorReporter = getErrorReporter();
    
    const healthData = healthMonitor.getHealthReport();
    const errorStats = errorReporter.getErrorStats('1h');
    
    const status = {
      overall_status: healthData.overall_status,
      services: Object.entries(healthData.services).map(([name, service]) => ({
        name,
        status: service.status,
        uptime: service.uptime,
        response_time: service.response_time
      })),
      incidents: {
        active: errorStats.activeIncidents,
        recent: errorStats.topErrors.slice(0, 3)
      },
      last_updated: healthData.timestamp
    };
    
    // Set appropriate HTTP status based on system health
    const httpStatus = healthData.overall_status === 'healthy' ? 200 : 
                      healthData.overall_status === 'degraded' ? 207 : 503;
    
    res.status(httpStatus).json(status);
  } catch (error) {
    res.status(500).json({
      overall_status: 'unknown',
      error: 'Failed to get system status',
      message: error.message
    });
  }
});

/**
 * Webhook for external monitoring systems
 */
router.post('/webhook/alert', async (req, res) => {
  try {
    const { source, alert_type, severity, message, metadata } = req.body;
    
    console.log(`📡 External alert received from ${source}:`, {
      alert_type,
      severity,
      message
    });
    
    // Process external alert
    const errorReporter = getErrorReporter();
    const alert = {
      type: 'external_alert',
      severity: severity || 'medium',
      message: `External alert from ${source}: ${message}`,
      source,
      metadata
    };
    
    await errorReporter.triggerAlert(alert);
    
    res.json({
      success: true,
      alert_id: alert.id,
      message: 'Alert processed successfully'
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to process webhook alert',
      message: error.message
    });
  }
});

/**
 * Utility functions
 */

function calculateSystemUptime(): number {
  return Math.round(process.uptime());
}

function sanitizeConfig(config: any): any {
  const sanitized = JSON.parse(JSON.stringify(config));
  
  // Remove sensitive configuration values
  const sensitiveKeys = ['password', 'secret', 'key', 'token', 'credential'];
  
  function removeSensitiveData(obj: any, path: string = ''): any {
    if (typeof obj !== 'object' || obj === null) {
      return obj;
    }
    
    Object.keys(obj).forEach(key => {
      const fullPath = path ? `${path}.${key}` : key;
      
      if (sensitiveKeys.some(sensitive => key.toLowerCase().includes(sensitive))) {
        obj[key] = '[REDACTED]';
      } else if (typeof obj[key] === 'object') {
        removeSensitiveData(obj[key], fullPath);
      }
    });
    
    return obj;
  }
  
  return removeSensitiveData(sanitized);
}

export default router;