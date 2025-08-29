import { Router } from 'express';
import { aiMonitoringService } from '../services/ai-monitoring';
import { isAuthenticated } from '../replitAuth';

const router = Router();

/**
 * GET /api/ai-monitoring/dashboard - Main monitoring dashboard data
 */
router.get('/dashboard', isAuthenticated, async (req, res) => {
  try {
    // Only allow admin access
    const user = (req as any).user;
    if (!user.claims.sub.includes('admin')) {
      return res.status(403).json({ error: 'Admin access required for monitoring dashboard' });
    }

    const systemHealth = await aiMonitoringService.getSystemHealth();
    const performanceMetrics = aiMonitoringService.getPerformanceMetrics();
    const activeAlerts = aiMonitoringService.getActiveAlerts();

    res.json({
      success: true,
      dashboard: {
        systemHealth,
        performanceMetrics,
        activeAlerts: activeAlerts.slice(0, 10), // Latest 10 alerts
        summary: {
          status: systemHealth.status,
          uptime: Math.round(systemHealth.uptime / 3600), // Hours
          totalAlerts: activeAlerts.length,
          criticalAlerts: activeAlerts.filter(a => a.severity === 'critical').length
        }
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Monitoring Dashboard Error:', error);
    res.status(500).json({
      error: 'Failed to load monitoring dashboard',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * GET /api/ai-monitoring/health - System health check
 */
router.get('/health', async (req, res) => {
  try {
    const health = await aiMonitoringService.getSystemHealth();
    
    const statusCode = health.status === 'healthy' ? 200 : 
                      health.status === 'degraded' ? 206 : 503;

    res.status(statusCode).json({
      ...health,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Health Check Error:', error);
    res.status(503).json({
      status: 'unhealthy',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * GET /api/ai-monitoring/metrics - Performance metrics
 */
router.get('/metrics', isAuthenticated, async (req, res) => {
  try {
    const user = (req as any).user;
    if (!user.claims.sub.includes('admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const metrics = aiMonitoringService.getPerformanceMetrics();
    
    res.json({
      success: true,
      metrics,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Metrics Error:', error);
    res.status(500).json({
      error: 'Failed to retrieve metrics',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * GET /api/ai-monitoring/alerts - Get alerts with pagination
 */
router.get('/alerts', isAuthenticated, async (req, res) => {
  try {
    const user = (req as any).user;
    if (!user.claims.sub.includes('admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;
    const activeOnly = req.query.active === 'true';

    let alerts = aiMonitoringService.getAlerts(limit, offset);
    
    if (activeOnly) {
      alerts = alerts.filter(alert => !alert.resolved);
    }

    res.json({
      success: true,
      alerts,
      pagination: {
        limit,
        offset,
        total: alerts.length
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Alerts Error:', error);
    res.status(500).json({
      error: 'Failed to retrieve alerts',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * POST /api/ai-monitoring/alerts/:id/resolve - Resolve an alert
 */
router.post('/alerts/:id/resolve', isAuthenticated, async (req, res) => {
  try {
    const user = (req as any).user;
    if (!user.claims.sub.includes('admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { id } = req.params;
    const resolved = aiMonitoringService.resolveAlert(id);

    if (resolved) {
      res.json({
        success: true,
        message: 'Alert resolved successfully',
        alertId: id
      });
    } else {
      res.status(404).json({
        error: 'Alert not found',
        alertId: id
      });
    }

  } catch (error) {
    console.error('Resolve Alert Error:', error);
    res.status(500).json({
      error: 'Failed to resolve alert',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * GET /api/ai-monitoring/report - Generate comprehensive monitoring report
 */
router.get('/report', isAuthenticated, async (req, res) => {
  try {
    const user = (req as any).user;
    if (!user.claims.sub.includes('admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const timeRange = req.query.timeRange as string || '24h';
    const report = await aiMonitoringService.generateReport(timeRange);

    res.json({
      success: true,
      report,
      generatedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Report Generation Error:', error);
    res.status(500).json({
      error: 'Failed to generate monitoring report',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * POST /api/ai-monitoring/alerts/create - Create manual alert (testing)
 */
router.post('/alerts/create', isAuthenticated, async (req, res) => {
  try {
    const user = (req as any).user;
    if (!user.claims.sub.includes('admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { type, severity, message, metadata } = req.body;

    if (!type || !severity || !message) {
      return res.status(400).json({
        error: 'Missing required fields: type, severity, message'
      });
    }

    aiMonitoringService.createAlert(type, severity, message, metadata);

    res.json({
      success: true,
      message: 'Alert created successfully'
    });

  } catch (error) {
    console.error('Create Alert Error:', error);
    res.status(500).json({
      error: 'Failed to create alert',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * WebSocket endpoint for real-time monitoring (if implemented)
 */
router.get('/stream', isAuthenticated, (req, res) => {
  // Set up Server-Sent Events for real-time monitoring
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': '*'
  });

  const user = (req as any).user;
  if (!user.claims.sub.includes('admin')) {
    res.write('data: {"error": "Admin access required"}\\n\\n');
    res.end();
    return;
  }

  // Send initial status
  res.write('data: {"type": "connected", "timestamp": "' + new Date().toISOString() + '"}\\n\\n');

  // Set up monitoring event listeners
  const onAlert = (alert: any) => {
    res.write(`data: ${JSON.stringify({ type: 'alert', data: alert })}\\n\\n`);
  };

  const onMetrics = (metrics: any) => {
    res.write(`data: ${JSON.stringify({ type: 'metrics', data: metrics })}\\n\\n`);
  };

  aiMonitoringService.on('alert', onAlert);
  
  // Send periodic health updates
  const healthInterval = setInterval(async () => {
    try {
      const health = await aiMonitoringService.getSystemHealth();
      res.write(`data: ${JSON.stringify({ type: 'health', data: health })}\\n\\n`);
    } catch (error) {
      res.write(`data: ${JSON.stringify({ type: 'error', error: error.message })}\\n\\n`);
    }
  }, 30000); // Every 30 seconds

  // Cleanup on disconnect
  req.on('close', () => {
    aiMonitoringService.removeListener('alert', onAlert);
    clearInterval(healthInterval);
  });
});

export default router;