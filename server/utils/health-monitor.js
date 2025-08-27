/**
 * AI Services Health Monitor
 * 
 * Comprehensive health monitoring system for DeepSeek and OpenAI APIs
 * including uptime tracking, performance metrics, and alerting.
 */

const EventEmitter = require('events');
const { simulateHealthCheck } = require('./ai-testing');

class HealthMonitor extends EventEmitter {
  constructor(options = {}) {
    super();
    
    this.config = {
      checkInterval: options.checkInterval || 60000, // 1 minute
      alertThreshold: options.alertThreshold || 3, // 3 consecutive failures
      services: options.services || ['deepseek', 'openai'],
      retentionDays: options.retentionDays || 30,
      ...options
    };

    this.serviceStatus = new Map();
    this.healthHistory = new Map();
    this.alertCounts = new Map();
    this.monitoringActive = false;
    this.intervalId = null;

    // Initialize service status
    this.config.services.forEach(service => {
      this.serviceStatus.set(service, {
        status: 'unknown',
        lastCheck: null,
        uptime: 0,
        responseTime: null,
        errorCount: 0,
        consecutiveFailures: 0
      });
      
      this.healthHistory.set(service, []);
      this.alertCounts.set(service, 0);
    });
  }

  /**
   * Start health monitoring
   */
  start() {
    if (this.monitoringActive) {
      console.log('Health monitoring already active');
      return;
    }

    console.log('🔍 Starting AI services health monitoring...');
    this.monitoringActive = true;
    
    // Perform initial health checks
    this.performHealthChecks();
    
    // Set up recurring checks
    this.intervalId = setInterval(() => {
      this.performHealthChecks();
    }, this.config.checkInterval);

    this.emit('monitor_started', {
      services: this.config.services,
      interval: this.config.checkInterval
    });
  }

  /**
   * Stop health monitoring
   */
  stop() {
    if (!this.monitoringActive) {
      return;
    }

    console.log('⏹️ Stopping health monitoring...');
    this.monitoringActive = false;
    
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    this.emit('monitor_stopped');
  }

  /**
   * Perform health checks on all services
   */
  async performHealthChecks() {
    const timestamp = new Date().toISOString();
    const results = [];

    for (const service of this.config.services) {
      try {
        const result = await this.checkServiceHealth(service);
        results.push(result);
        this.updateServiceStatus(service, result);
        this.recordHealthHistory(service, result);
      } catch (error) {
        console.error(`Health check failed for ${service}:`, error);
        const errorResult = {
          service,
          status: 'unhealthy',
          error: error.message,
          timestamp
        };
        results.push(errorResult);
        this.updateServiceStatus(service, errorResult);
      }
    }

    // Clean old history
    this.cleanOldHistory();

    // Check for alerts
    this.checkAlerts();

    this.emit('health_check_completed', {
      timestamp,
      results,
      overall_status: this.getOverallStatus()
    });

    return results;
  }

  /**
   * Check health of individual service
   */
  async checkServiceHealth(service) {
    const startTime = Date.now();
    
    try {
      // In development, use simulated health checks
      // In production, this would make actual API calls
      const healthData = process.env.NODE_ENV === 'production' 
        ? await this.realHealthCheck(service)
        : simulateHealthCheck(service);

      const responseTime = Date.now() - startTime;
      
      return {
        ...healthData,
        responseTime,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        service,
        status: 'unhealthy',
        error: error.message,
        responseTime: Date.now() - startTime,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Real health check for production
   */
  async realHealthCheck(service) {
    // This would implement actual API health checks
    // For now, return simulated data
    return simulateHealthCheck(service);
  }

  /**
   * Update service status based on health check result
   */
  updateServiceStatus(service, result) {
    const currentStatus = this.serviceStatus.get(service);
    const isHealthy = result.status === 'healthy';
    
    const updatedStatus = {
      ...currentStatus,
      status: result.status,
      lastCheck: result.timestamp,
      responseTime: result.responseTime,
      consecutiveFailures: isHealthy ? 0 : currentStatus.consecutiveFailures + 1,
      errorCount: isHealthy ? currentStatus.errorCount : currentStatus.errorCount + 1
    };

    // Calculate uptime (percentage over last 24 hours)
    updatedStatus.uptime = this.calculateUptime(service);

    this.serviceStatus.set(service, updatedStatus);

    // Emit status change events
    if (currentStatus.status !== result.status) {
      this.emit('status_changed', {
        service,
        previousStatus: currentStatus.status,
        newStatus: result.status,
        timestamp: result.timestamp
      });
    }
  }

  /**
   * Record health check in history
   */
  recordHealthHistory(service, result) {
    const history = this.healthHistory.get(service) || [];
    
    history.push({
      timestamp: result.timestamp,
      status: result.status,
      responseTime: result.responseTime,
      details: result.details || {}
    });

    this.healthHistory.set(service, history);
  }

  /**
   * Calculate service uptime percentage
   */
  calculateUptime(service) {
    const history = this.healthHistory.get(service) || [];
    if (history.length === 0) return 100;

    // Calculate uptime over last 24 hours
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentHistory = history.filter(h => new Date(h.timestamp) >= twentyFourHoursAgo);
    
    if (recentHistory.length === 0) return 100;

    const healthyChecks = recentHistory.filter(h => h.status === 'healthy').length;
    return Math.round((healthyChecks / recentHistory.length) * 100);
  }

  /**
   * Clean old history data
   */
  cleanOldHistory() {
    const cutoffDate = new Date(Date.now() - this.config.retentionDays * 24 * 60 * 60 * 1000);

    this.config.services.forEach(service => {
      const history = this.healthHistory.get(service) || [];
      const recentHistory = history.filter(h => new Date(h.timestamp) >= cutoffDate);
      this.healthHistory.set(service, recentHistory);
    });
  }

  /**
   * Check for alert conditions
   */
  checkAlerts() {
    this.config.services.forEach(service => {
      const status = this.serviceStatus.get(service);
      
      if (status.consecutiveFailures >= this.config.alertThreshold) {
        const alertCount = this.alertCounts.get(service) || 0;
        
        // Only alert once per incident (until service recovers)
        if (alertCount === 0) {
          this.triggerAlert(service, status);
          this.alertCounts.set(service, 1);
        }
      } else if (status.status === 'healthy') {
        // Reset alert count when service recovers
        this.alertCounts.set(service, 0);
      }
    });
  }

  /**
   * Trigger alert for service issues
   */
  triggerAlert(service, status) {
    const alert = {
      service,
      type: 'service_down',
      severity: 'high',
      message: `${service} service has failed ${status.consecutiveFailures} consecutive health checks`,
      timestamp: new Date().toISOString(),
      details: {
        consecutiveFailures: status.consecutiveFailures,
        lastError: status.lastError,
        uptime: status.uptime
      }
    };

    console.error('🚨 ALERT:', alert.message);
    
    this.emit('alert', alert);
    
    // In production, this would send notifications (email, Slack, etc.)
    this.sendAlert(alert);
  }

  /**
   * Send alert notifications
   */
  async sendAlert(alert) {
    // Implementation would depend on notification preferences
    // For development, just log to console
    console.log('📧 Alert notification would be sent:', alert);
    
    // In production, implement:
    // - Email notifications
    // - Slack/Discord webhooks
    // - SMS alerts for critical issues
    // - PagerDuty integration
  }

  /**
   * Get overall system status
   */
  getOverallStatus() {
    const statuses = Array.from(this.serviceStatus.values());
    
    if (statuses.some(s => s.status === 'unhealthy')) {
      return 'unhealthy';
    } else if (statuses.some(s => s.status === 'degraded')) {
      return 'degraded';
    } else if (statuses.every(s => s.status === 'healthy')) {
      return 'healthy';
    } else {
      return 'unknown';
    }
  }

  /**
   * Get comprehensive health report
   */
  getHealthReport() {
    const report = {
      timestamp: new Date().toISOString(),
      overall_status: this.getOverallStatus(),
      services: {},
      summary: {
        total_services: this.config.services.length,
        healthy_services: 0,
        degraded_services: 0,
        unhealthy_services: 0,
        average_response_time: 0
      }
    };

    let totalResponseTime = 0;
    let responseTimeCount = 0;

    this.config.services.forEach(service => {
      const status = this.serviceStatus.get(service);
      const history = this.healthHistory.get(service) || [];
      
      report.services[service] = {
        status: status.status,
        uptime: status.uptime,
        last_check: status.lastCheck,
        response_time: status.responseTime,
        consecutive_failures: status.consecutiveFailures,
        total_errors: status.errorCount,
        checks_24h: history.filter(h => 
          new Date(h.timestamp) >= new Date(Date.now() - 24 * 60 * 60 * 1000)
        ).length
      };

      // Update summary
      switch (status.status) {
        case 'healthy':
          report.summary.healthy_services++;
          break;
        case 'degraded':
          report.summary.degraded_services++;
          break;
        case 'unhealthy':
          report.summary.unhealthy_services++;
          break;
      }

      if (status.responseTime) {
        totalResponseTime += status.responseTime;
        responseTimeCount++;
      }
    });

    if (responseTimeCount > 0) {
      report.summary.average_response_time = Math.round(totalResponseTime / responseTimeCount);
    }

    return report;
  }

  /**
   * Get performance metrics
   */
  getPerformanceMetrics(service = null, hours = 24) {
    const services = service ? [service] : this.config.services;
    const cutoffTime = new Date(Date.now() - hours * 60 * 60 * 1000);
    const metrics = {};

    services.forEach(svc => {
      const history = this.healthHistory.get(svc) || [];
      const recentHistory = history.filter(h => new Date(h.timestamp) >= cutoffTime);
      
      if (recentHistory.length === 0) {
        metrics[svc] = { error: 'No data available' };
        return;
      }

      const responseTimes = recentHistory.map(h => h.responseTime).filter(rt => rt);
      const healthyChecks = recentHistory.filter(h => h.status === 'healthy').length;

      metrics[svc] = {
        total_checks: recentHistory.length,
        healthy_checks: healthyChecks,
        uptime_percentage: Math.round((healthyChecks / recentHistory.length) * 100),
        average_response_time: responseTimes.length > 0 
          ? Math.round(responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length)
          : null,
        min_response_time: responseTimes.length > 0 ? Math.min(...responseTimes) : null,
        max_response_time: responseTimes.length > 0 ? Math.max(...responseTimes) : null,
        p95_response_time: responseTimes.length > 0 
          ? responseTimes.sort((a, b) => a - b)[Math.floor(responseTimes.length * 0.95)]
          : null
      };
    });

    return {
      period_hours: hours,
      metrics,
      generated_at: new Date().toISOString()
    };
  }

  /**
   * Reset service statistics
   */
  resetServiceStats(service) {
    if (this.serviceStatus.has(service)) {
      const currentStatus = this.serviceStatus.get(service);
      currentStatus.errorCount = 0;
      currentStatus.consecutiveFailures = 0;
      this.serviceStatus.set(service, currentStatus);
      
      console.log(`📊 Reset statistics for ${service}`);
    }
  }

  /**
   * Export health data for analysis
   */
  exportHealthData(format = 'json') {
    const data = {
      export_timestamp: new Date().toISOString(),
      config: this.config,
      current_status: Object.fromEntries(this.serviceStatus),
      health_history: Object.fromEntries(this.healthHistory),
      performance_metrics: this.getPerformanceMetrics()
    };

    switch (format) {
      case 'csv':
        return this.convertHealthDataToCSV(data);
      case 'json':
      default:
        return data;
    }
  }

  /**
   * Convert health data to CSV format
   */
  convertHealthDataToCSV(data) {
    let csv = 'Service,Timestamp,Status,Response Time,Uptime\n';
    
    Object.entries(data.health_history).forEach(([service, history]) => {
      history.forEach(entry => {
        csv += `${service},${entry.timestamp},${entry.status},${entry.responseTime || ''},${entry.uptime || ''}\n`;
      });
    });

    return {
      filename: `health_report_${new Date().toISOString().split('T')[0]}.csv`,
      content: csv,
      mime_type: 'text/csv'
    };
  }
}

// Singleton instance
let healthMonitorInstance = null;

/**
 * Get health monitor singleton
 */
function getHealthMonitor(options = {}) {
  if (!healthMonitorInstance) {
    healthMonitorInstance = new HealthMonitor(options);
  }
  return healthMonitorInstance;
}

/**
 * Create health monitoring dashboard data
 */
function createHealthDashboard() {
  const monitor = getHealthMonitor();
  const report = monitor.getHealthReport();
  const metrics = monitor.getPerformanceMetrics();

  return {
    dashboard: {
      title: 'AI Services Health Dashboard',
      generated_at: new Date().toISOString(),
      overall_status: report.overall_status,
      services: report.services,
      summary: report.summary,
      performance: metrics,
      alerts: {
        active_alerts: 0, // Would track active alerts
        last_24h_alerts: 0 // Would track recent alerts
      }
    },
    monitoring: {
      is_active: monitor.monitoringActive,
      check_interval: monitor.config.checkInterval,
      next_check: monitor.monitoringActive 
        ? new Date(Date.now() + monitor.config.checkInterval).toISOString()
        : null
    }
  };
}

module.exports = {
  HealthMonitor,
  getHealthMonitor,
  createHealthDashboard
};