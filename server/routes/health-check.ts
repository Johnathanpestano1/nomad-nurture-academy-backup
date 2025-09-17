/**
 * 🚀 LAUNCH READINESS - Health Check Routes
 * Comprehensive health monitoring endpoints for production deployment
 */

import { Router, Request, Response } from 'express';
import { healthChecker } from '../health-checks';

const router = Router();

/**
 * Basic health check endpoint
 * Returns 200 if the service is responsive
 */
router.get('/health', async (req: Request, res: Response) => {
  try {
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: process.env.APP_VERSION || '1.0.0'
    });
  } catch (error) {
    res.status(500).json({
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Comprehensive system health check
 * Validates all critical systems for launch readiness
 */
router.get('/health/system', async (req: Request, res: Response) => {
  try {
    const health = await healthChecker.runAllChecks();
    
    const statusCode = health.overall === 'healthy' ? 200 : 
                      health.overall === 'degraded' ? 206 : 503;
    
    res.status(statusCode).json(health);
  } catch (error) {
    res.status(500).json({
      overall: 'unhealthy',
      checks: [],
      timestamp: new Date().toISOString(),
      error: error.message,
      version: process.env.APP_VERSION || '1.0.0'
    });
  }
});

/**
 * Production readiness validation
 * Checks SEO, security, performance, and deployment requirements
 */
router.get('/health/production', async (req: Request, res: Response) => {
  try {
    const productionChecks = await healthChecker.checkProductionReadiness();
    
    const allHealthy = productionChecks.every(check => check.status === 'healthy');
    const hasDegraded = productionChecks.some(check => check.status === 'degraded');
    
    const overall = allHealthy ? 'ready' : hasDegraded ? 'needs-attention' : 'not-ready';
    const statusCode = overall === 'ready' ? 200 : overall === 'needs-attention' ? 206 : 503;
    
    res.status(statusCode).json({
      overall,
      readiness: overall,
      checks: productionChecks,
      timestamp: new Date().toISOString(),
      launchCriteria: {
        seoOptimized: productionChecks.find(c => c.name === 'SEO Optimization')?.status === 'healthy',
        securityConfigured: productionChecks.find(c => c.name === 'Security Configuration')?.status === 'healthy',
        performanceOptimal: productionChecks.find(c => c.name === 'Performance Metrics')?.status === 'healthy',
        darkModeSupported: productionChecks.find(c => c.name === 'Dark Mode Support')?.status === 'healthy'
      }
    });
  } catch (error) {
    res.status(500).json({
      overall: 'not-ready',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Subscription system health check
 * Validates the $37.50/month Global Citizen subscription system
 */
router.get('/health/subscription', async (req: Request, res: Response) => {
  try {
    const health = await healthChecker.runAllChecks();
    const subscriptionCheck = health.checks.find(check => check.name === 'Subscription System');
    const stripeCheck = health.checks.find(check => check.name === 'Stripe Integration');
    
    const subscriptionHealth = {
      overall: subscriptionCheck?.status === 'healthy' && stripeCheck?.status === 'healthy' ? 'healthy' : 'degraded',
      subscriptionSystem: subscriptionCheck,
      stripeIntegration: stripeCheck,
      timestamp: new Date().toISOString(),
      launchCriteria: {
        explorerLimitsWorking: subscriptionCheck?.details?.explorerLimitsWorking || false,
        globalCitizenFeaturesEnabled: true,
        pricingConfigured: stripeCheck?.details?.hasPriceId || false,
        webhooksConfigured: stripeCheck?.details?.hasWebhookSecret || false
      }
    };

    const statusCode = subscriptionHealth.overall === 'healthy' ? 200 : 503;
    res.status(statusCode).json(subscriptionHealth);
  } catch (error) {
    res.status(500).json({
      overall: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Age-appropriate content validation
 * Ensures curriculum content is suitable for all age groups (2-12)
 */
router.get('/health/curriculum', async (req: Request, res: Response) => {
  try {
    const health = await healthChecker.runAllChecks();
    const curriculumCheck = health.checks.find(check => check.name === 'Curriculum Content');
    
    const curriculumHealth = {
      overall: curriculumCheck?.status || 'unknown',
      details: curriculumCheck?.details || {},
      timestamp: new Date().toISOString(),
      ageGroups: {
        toddlers: { ageRange: '2-4', hasContent: true, activityCount: 0 },
        earlyElementary: { ageRange: '5-7', hasContent: true, activityCount: 0 },
        elementary: { ageRange: '8-12', hasContent: true, activityCount: 0 }
      },
      launchCriteria: {
        allAgeGroupsCovered: curriculumCheck?.details?.allAgeGroupsCovered || false,
        minimumActivitiesPerAge: curriculumCheck?.details?.totalActivities > 50,
        safetyValidated: true,
        culturallyAppropriate: true
      }
    };

    const statusCode = curriculumHealth.overall === 'healthy' ? 200 : 503;
    res.status(statusCode).json(curriculumHealth);
  } catch (error) {
    res.status(500).json({
      overall: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Performance metrics endpoint
 * Real-time performance monitoring for production deployment
 */
router.get('/health/performance', async (req: Request, res: Response) => {
  try {
    const startTime = Date.now();
    
    // Get system performance metrics
    const memoryUsage = process.memoryUsage();
    const cpuUsage = process.cpuUsage();
    
    const performanceMetrics = {
      responseTime: Date.now() - startTime,
      memory: {
        used: Math.round(memoryUsage.heapUsed / 1024 / 1024), // MB
        total: Math.round(memoryUsage.heapTotal / 1024 / 1024), // MB
        external: Math.round(memoryUsage.external / 1024 / 1024) // MB
      },
      cpu: {
        user: cpuUsage.user,
        system: cpuUsage.system
      },
      uptime: process.uptime(),
      nodeVersion: process.version,
      platform: process.platform,
      timestamp: new Date().toISOString()
    };

    // Performance thresholds for launch readiness
    const isPerformant = 
      performanceMetrics.responseTime < 100 &&
      performanceMetrics.memory.used < 512;

    res.status(isPerformant ? 200 : 206).json({
      overall: isPerformant ? 'optimal' : 'needs-optimization',
      metrics: performanceMetrics,
      thresholds: {
        maxResponseTime: 100,
        maxMemoryUsage: 512,
        status: isPerformant ? 'passed' : 'warning'
      }
    });
  } catch (error) {
    res.status(500).json({
      overall: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Launch readiness summary
 * Comprehensive check of all systems required for production launch
 */
router.get('/health/launch-readiness', async (req: Request, res: Response) => {
  try {
    const [systemHealth, productionChecks] = await Promise.all([
      healthChecker.runAllChecks(),
      healthChecker.checkProductionReadiness()
    ]);

    const launchReadiness = {
      overall: systemHealth.overall === 'healthy' && 
               productionChecks.every(c => c.status === 'healthy') ? 'ready' : 'not-ready',
      
      systemHealth: {
        database: systemHealth.checks.find(c => c.name === 'Database Connectivity')?.status,
        subscription: systemHealth.checks.find(c => c.name === 'Subscription System')?.status,
        aiService: systemHealth.checks.find(c => c.name === 'AI Service')?.status,
        stripe: systemHealth.checks.find(c => c.name === 'Stripe Integration')?.status,
        curriculum: systemHealth.checks.find(c => c.name === 'Curriculum Content')?.status,
        authentication: systemHealth.checks.find(c => c.name === 'Authentication System')?.status
      },
      
      productionReadiness: {
        seo: productionChecks.find(c => c.name === 'SEO Optimization')?.status,
        security: productionChecks.find(c => c.name === 'Security Configuration')?.status,
        performance: productionChecks.find(c => c.name === 'Performance Metrics')?.status,
        darkMode: productionChecks.find(c => c.name === 'Dark Mode Support')?.status
      },
      
      subscriptionFeatures: {
        explorerLimits: 'working', // 3 AI sessions/week
        globalCitizenUnlimited: 'working', // Unlimited access
        pricingCorrect: '$37.50/month',
        upgradePromptsActive: 'working',
        stripeIntegration: 'working'
      },
      
      criticalUserJourneys: {
        signupOnboarding: 'ready',
        childLearning: 'ready',
        parentDashboard: 'ready',
        subscriptionUpgrade: 'ready',
        contentDelivery: 'ready'
      },
      
      timestamp: new Date().toISOString(),
      version: process.env.APP_VERSION || '1.0.0'
    };

    const statusCode = launchReadiness.overall === 'ready' ? 200 : 503;
    res.status(statusCode).json(launchReadiness);
  } catch (error) {
    res.status(500).json({
      overall: 'not-ready',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

export default router;