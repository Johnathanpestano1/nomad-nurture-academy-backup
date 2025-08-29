import { EventEmitter } from 'events';
import { aiClient } from './ai-client';
import { aiRouter } from './ai-router';
import { aiCacheManager } from './ai-cache-manager';
import { enhancedTokenTracker } from './enhanced-token-tracker';
import { AIProvider } from '../config/ai-config';

export interface MonitoringAlert {
  id: string;
  type: 'performance' | 'error' | 'cost' | 'health';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  timestamp: Date;
  metadata?: any;
  resolved?: boolean;
}

export interface PerformanceMetrics {
  averageResponseTime: number;
  errorRate: number;
  throughput: number;
  activeConnections: number;
  memoryUsage: number;
  cacheHitRate: number;
}

export interface SystemHealth {
  status: 'healthy' | 'degraded' | 'unhealthy';
  providers: Record<AIProvider, any>;
  services: {
    router: any;
    cache: any;
    tokenTracker: any;
  };
  alerts: MonitoringAlert[];
  uptime: number;
}

class AIMonitoringService extends EventEmitter {
  private alerts: MonitoringAlert[] = [];
  private metrics: Map<string, any> = new Map();
  private readonly MAX_ALERTS = 1000;
  private readonly MONITORING_INTERVAL = 30000; // 30 seconds
  private readonly ALERT_COOLDOWN = 300000; // 5 minutes
  
  private alertCooldowns = new Map<string, number>();
  private isMonitoring = false;

  constructor() {
    super();
    this.startMonitoring();
  }

  /**
   * Start continuous monitoring
   */
  startMonitoring(): void {
    if (this.isMonitoring) return;
    
    this.isMonitoring = true;
    console.log('[AI-MONITORING] Starting continuous monitoring...');

    // Performance monitoring
    setInterval(() => {
      this.checkPerformanceMetrics();
    }, this.MONITORING_INTERVAL);

    // Health monitoring
    setInterval(() => {
      this.checkSystemHealth();
    }, this.MONITORING_INTERVAL * 2);

    // Cost monitoring
    setInterval(() => {
      this.checkCostThresholds();
    }, this.MONITORING_INTERVAL * 4);

    // Alert cleanup
    setInterval(() => {
      this.cleanupAlerts();
    }, 3600000); // 1 hour
  }

  /**
   * Stop monitoring
   */
  stopMonitoring(): void {
    this.isMonitoring = false;
    console.log('[AI-MONITORING] Monitoring stopped');
  }

  /**
   * Check performance metrics
   */
  private async checkPerformanceMetrics(): Promise<void> {
    try {
      const cacheStats = aiCacheManager.getStats();
      const systemHealth = await this.getSystemHealth();
      
      const metrics: PerformanceMetrics = {
        averageResponseTime: systemHealth.services.router.averageResponseTime || 0,
        errorRate: this.calculateErrorRate(),
        throughput: this.calculateThroughput(),
        activeConnections: this.getActiveConnections(),
        memoryUsage: process.memoryUsage().heapUsed / 1024 / 1024, // MB
        cacheHitRate: cacheStats.hitRate
      };

      this.metrics.set('performance', { ...metrics, timestamp: Date.now() });

      // Check thresholds
      this.checkPerformanceThresholds(metrics);

    } catch (error) {
      console.error('[AI-MONITORING] Performance check failed:', error);
      this.createAlert('error', 'high', `Performance monitoring failed: ${error.message}`);
    }
  }

  /**
   * Check system health
   */
  private async checkSystemHealth(): Promise<void> {
    try {
      const health = await this.getSystemHealth();
      
      if (health.status === 'unhealthy') {
        this.createAlert('health', 'critical', 'System is unhealthy', health);
      } else if (health.status === 'degraded') {
        this.createAlert('health', 'medium', 'System performance is degraded', health);
      }

      // Check individual provider health
      Object.entries(health.providers).forEach(([provider, status]) => {
        if (status.status !== 'healthy') {
          this.createAlert('health', 'high', `Provider ${provider} is ${status.status}`, status);
        }
      });

    } catch (error) {
      console.error('[AI-MONITORING] Health check failed:', error);
      this.createAlert('error', 'critical', `Health check failed: ${error.message}`);
    }
  }

  /**
   * Check cost thresholds
   */
  private async checkCostThresholds(): Promise<void> {
    try {
      // Get system-wide cost metrics for today
      const systemAnalytics = await enhancedTokenTracker.getSystemAnalytics('1d');
      
      const dailyCostThreshold = 100; // $100 per day
      const hourlyTokenThreshold = 100000; // 100k tokens per hour
      
      if (systemAnalytics.totalCost > dailyCostThreshold) {
        this.createAlert('cost', 'high', `Daily cost threshold exceeded: $${systemAnalytics.totalCost.toFixed(2)}`, {
          threshold: dailyCostThreshold,
          actual: systemAnalytics.totalCost
        });
      }

      if (systemAnalytics.totalTokens > hourlyTokenThreshold) {
        this.createAlert('cost', 'medium', `Hourly token usage high: ${systemAnalytics.totalTokens} tokens`);
      }

    } catch (error) {
      console.error('[AI-MONITORING] Cost check failed:', error);
    }
  }

  /**
   * Check performance thresholds
   */
  private checkPerformanceThresholds(metrics: PerformanceMetrics): void {
    // Response time threshold
    if (metrics.averageResponseTime > 5000) { // 5 seconds
      this.createAlert('performance', 'high', `High response time: ${metrics.averageResponseTime}ms`);
    }

    // Error rate threshold
    if (metrics.errorRate > 0.05) { // 5%
      this.createAlert('performance', 'high', `High error rate: ${(metrics.errorRate * 100).toFixed(2)}%`);
    }

    // Memory usage threshold
    if (metrics.memoryUsage > 1000) { // 1GB
      this.createAlert('performance', 'medium', `High memory usage: ${metrics.memoryUsage.toFixed(0)}MB`);
    }

    // Cache hit rate threshold
    if (metrics.cacheHitRate < 20) { // 20%
      this.createAlert('performance', 'low', `Low cache hit rate: ${metrics.cacheHitRate.toFixed(1)}%`);
    }
  }

  /**
   * Create monitoring alert
   */
  createAlert(
    type: MonitoringAlert['type'], 
    severity: MonitoringAlert['severity'], 
    message: string, 
    metadata?: any
  ): void {
    const alertKey = `${type}:${message}`;
    const now = Date.now();
    
    // Check cooldown
    const lastAlert = this.alertCooldowns.get(alertKey);
    if (lastAlert && (now - lastAlert) < this.ALERT_COOLDOWN) {
      return; // Skip duplicate alert
    }

    const alert: MonitoringAlert = {
      id: `alert_${now}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      severity,
      message,
      timestamp: new Date(),
      metadata,
      resolved: false
    };

    this.alerts.unshift(alert);
    this.alertCooldowns.set(alertKey, now);

    // Limit alert history
    if (this.alerts.length > this.MAX_ALERTS) {
      this.alerts = this.alerts.slice(0, this.MAX_ALERTS);
    }

    // Emit alert event
    this.emit('alert', alert);

    console.log(`[AI-MONITORING] ${severity.toUpperCase()} ${type} alert: ${message}`);
  }

  /**
   * Get system health
   */
  async getSystemHealth(): Promise<SystemHealth> {
    try {
      const routerHealth = await aiRouter.healthCheck();
      const cacheHealth = aiCacheManager.healthCheck();
      const trackerHealth = enhancedTokenTracker.healthCheck();
      
      // Determine overall status
      const healthStatuses = [
        routerHealth.status,
        cacheHealth.status,
        trackerHealth.status
      ];
      
      let status: SystemHealth['status'] = 'healthy';
      if (healthStatuses.some(s => s === 'unhealthy')) {
        status = 'unhealthy';
      } else if (healthStatuses.some(s => s === 'warning' || s === 'degraded')) {
        status = 'degraded';
      }

      return {
        status,
        providers: routerHealth.providers || {},
        services: {
          router: routerHealth,
          cache: cacheHealth,
          tokenTracker: trackerHealth
        },
        alerts: this.getActiveAlerts(),
        uptime: process.uptime()
      };

    } catch (error) {
      return {
        status: 'unhealthy',
        providers: {},
        services: {
          router: { status: 'error', error: error.message },
          cache: { status: 'error' },
          tokenTracker: { status: 'error' }
        },
        alerts: this.getActiveAlerts(),
        uptime: process.uptime()
      };
    }
  }

  /**
   * Get active (unresolved) alerts
   */
  getActiveAlerts(): MonitoringAlert[] {
    return this.alerts.filter(alert => !alert.resolved);
  }

  /**
   * Get all alerts with pagination
   */
  getAlerts(limit: number = 50, offset: number = 0): MonitoringAlert[] {
    return this.alerts.slice(offset, offset + limit);
  }

  /**
   * Resolve alert
   */
  resolveAlert(alertId: string): boolean {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.resolved = true;
      this.emit('alertResolved', alert);
      return true;
    }
    return false;
  }

  /**
   * Get performance metrics
   */
  getPerformanceMetrics(): PerformanceMetrics | null {
    const data = this.metrics.get('performance');
    return data ? { ...data } : null;
  }

  /**
   * Calculate error rate
   */
  private calculateErrorRate(): number {
    // Simple calculation based on recent metrics
    // In production, this would use more sophisticated tracking
    const recentErrors = this.alerts
      .filter(a => a.type === 'error' && !a.resolved)
      .filter(a => Date.now() - a.timestamp.getTime() < 3600000) // Last hour
      .length;
    
    return Math.min(recentErrors / 100, 1); // Cap at 100%
  }

  /**
   * Calculate throughput
   */
  private calculateThroughput(): number {
    // Requests per minute based on cache statistics
    const cacheStats = aiCacheManager.getStats();
    const uptimeMinutes = process.uptime() / 60;
    
    return uptimeMinutes > 0 ? Math.round((cacheStats.hits + cacheStats.misses) / uptimeMinutes) : 0;
  }

  /**
   * Get active connections
   */
  private getActiveConnections(): number {
    // Simplified - in production would track actual connections
    return Math.floor(Math.random() * 50) + 10;
  }

  /**
   * Clean up old alerts
   */
  private cleanupAlerts(): void {
    const oneWeekAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
    
    const initialCount = this.alerts.length;
    this.alerts = this.alerts.filter(alert => 
      alert.timestamp.getTime() > oneWeekAgo || !alert.resolved
    );
    
    const cleanedCount = initialCount - this.alerts.length;
    if (cleanedCount > 0) {
      console.log(`[AI-MONITORING] Cleaned up ${cleanedCount} old alerts`);
    }
  }

  /**
   * Generate monitoring report
   */
  async generateReport(timeRange: string = '24h'): Promise<any> {
    try {
      const systemHealth = await this.getSystemHealth();
      const performanceMetrics = this.getPerformanceMetrics();
      const systemAnalytics = await enhancedTokenTracker.getSystemAnalytics('1d');
      const cacheStats = aiCacheManager.getStats();

      return {
        timestamp: new Date().toISOString(),
        timeRange,
        overview: {
          status: systemHealth.status,
          uptime: systemHealth.uptime,
          totalAlerts: this.alerts.length,
          activeAlerts: this.getActiveAlerts().length
        },
        performance: performanceMetrics,
        usage: {
          totalRequests: systemAnalytics.totalRequests,
          totalTokens: systemAnalytics.totalTokens,
          totalCost: systemAnalytics.totalCost,
          averageResponseTime: systemAnalytics.averageResponseTime
        },
        caching: {
          hitRate: cacheStats.hitRate,
          tokensSaved: cacheStats.tokensSaved,
          costSaved: cacheStats.costSaved
        },
        providers: systemHealth.providers,
        alerts: this.getActiveAlerts(),
        recommendations: this.generateRecommendations(systemHealth, performanceMetrics)
      };

    } catch (error) {
      throw new Error(`Failed to generate monitoring report: ${error.message}`);
    }
  }

  /**
   * Generate optimization recommendations
   */
  private generateRecommendations(health: SystemHealth, metrics: PerformanceMetrics | null): string[] {
    const recommendations: string[] = [];

    if (metrics) {
      if (metrics.cacheHitRate < 30) {
        recommendations.push('Consider improving cache strategies to increase hit rate');
      }
      
      if (metrics.averageResponseTime > 3000) {
        recommendations.push('Investigate slow response times and consider optimization');
      }
      
      if (metrics.memoryUsage > 800) {
        recommendations.push('Monitor memory usage and consider scaling or optimization');
      }
    }

    if (health.status === 'degraded') {
      recommendations.push('Review system health and address degraded services');
    }

    const criticalAlerts = this.getActiveAlerts().filter(a => a.severity === 'critical');
    if (criticalAlerts.length > 0) {
      recommendations.push('Address critical alerts immediately');
    }

    return recommendations;
  }

  /**
   * Health check for monitoring service
   */
  healthCheck(): any {
    return {
      status: this.isMonitoring ? 'healthy' : 'stopped',
      isMonitoring: this.isMonitoring,
      alertCount: this.alerts.length,
      activeAlerts: this.getActiveAlerts().length,
      metricsCount: this.metrics.size,
      memoryUsage: process.memoryUsage()
    };
  }
}

export const aiMonitoringService = new AIMonitoringService();