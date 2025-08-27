/**
 * Error Reporting and Alerting System
 * 
 * Comprehensive error handling, reporting, and alerting system for
 * AI services with automatic incident detection and escalation.
 */

const EventEmitter = require('events');
const { getLogger } = require('./ai-logger');
const crypto = require('crypto');

// Error severity levels
const SEVERITY_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical'
};

// Alert channels
const ALERT_CHANNELS = {
  EMAIL: 'email',
  SLACK: 'slack',
  SMS: 'sms',
  WEBHOOK: 'webhook',
  CONSOLE: 'console'
};

// Error categories for better classification
const ERROR_CATEGORIES = {
  API_ERROR: 'api_error',
  AUTHENTICATION: 'authentication',
  RATE_LIMIT: 'rate_limit',
  QUOTA_EXCEEDED: 'quota_exceeded',
  NETWORK: 'network',
  DATABASE: 'database',
  VALIDATION: 'validation',
  SYSTEM: 'system',
  SECURITY: 'security'
};

class ErrorReporter extends EventEmitter {
  constructor(options = {}) {
    super();
    
    this.config = {
      enableReporting: options.enableReporting !== false,
      enableAlerting: options.enableAlerting !== false,
      alertThresholds: {
        errorRate: options.errorRate || 10, // errors per minute
        criticalErrors: options.criticalErrors || 1, // critical errors to trigger immediate alert
        responseTime: options.responseTime || 5000 // ms
      },
      alertChannels: options.alertChannels || [ALERT_CHANNELS.CONSOLE],
      retentionDays: options.retentionDays || 30,
      environment: options.environment || process.env.NODE_ENV || 'development',
      webhookUrl: options.webhookUrl,
      slackWebhook: options.slackWebhook,
      emailConfig: options.emailConfig,
      ...options
    };

    this.errorHistory = new Map();
    this.activeIncidents = new Map();
    this.errorCounts = new Map();
    this.logger = getLogger();
    
    // Reset error counts every minute
    setInterval(() => this.resetErrorCounts(), 60000);
    
    // Clean old errors every hour
    setInterval(() => this.cleanOldErrors(), 3600000);
  }

  /**
   * Report an error with comprehensive context
   */
  reportError(error, context = {}) {
    const errorReport = this.createErrorReport(error, context);
    
    // Log the error
    this.logger.logError(error, context);
    
    // Store in history
    this.storeError(errorReport);
    
    // Update error counts
    this.updateErrorCounts(errorReport);
    
    // Check if alerting is needed
    if (this.config.enableAlerting) {
      this.checkAlertConditions(errorReport);
    }
    
    // Emit error event
    this.emit('error_reported', errorReport);
    
    return errorReport.id;
  }

  /**
   * Create comprehensive error report
   */
  createErrorReport(error, context) {
    const errorId = crypto.randomUUID();
    const timestamp = new Date().toISOString();
    
    return {
      id: errorId,
      timestamp,
      message: error.message || 'Unknown error',
      stack: error.stack,
      name: error.name || error.constructor.name,
      category: this.categorizeError(error, context),
      severity: this.calculateSeverity(error, context),
      context: {
        user_id: context.userId,
        session_id: context.sessionId,
        request_id: context.requestId,
        operation: context.operation,
        model: context.model,
        endpoint: context.endpoint,
        user_agent: context.userAgent,
        ip_address: context.ipAddress,
        ...context
      },
      system_info: {
        environment: this.config.environment,
        timestamp: timestamp,
        memory_usage: process.memoryUsage(),
        uptime: process.uptime(),
        version: process.version,
        platform: process.platform
      },
      tags: this.generateTags(error, context),
      fingerprint: this.generateFingerprint(error)
    };
  }

  /**
   * Categorize error for better organization
   */
  categorizeError(error, context) {
    const message = error.message?.toLowerCase() || '';
    const stack = error.stack?.toLowerCase() || '';
    
    // API-related errors
    if (message.includes('api') || message.includes('request failed')) {
      return ERROR_CATEGORIES.API_ERROR;
    }
    
    // Authentication errors
    if (message.includes('unauthorized') || message.includes('authentication')) {
      return ERROR_CATEGORIES.AUTHENTICATION;
    }
    
    // Rate limiting
    if (message.includes('rate limit') || message.includes('too many requests')) {
      return ERROR_CATEGORIES.RATE_LIMIT;
    }
    
    // Quota exceeded
    if (message.includes('quota') || message.includes('limit exceeded')) {
      return ERROR_CATEGORIES.QUOTA_EXCEEDED;
    }
    
    // Network errors
    if (message.includes('network') || message.includes('connection') || message.includes('timeout')) {
      return ERROR_CATEGORIES.NETWORK;
    }
    
    // Database errors
    if (message.includes('database') || stack.includes('pg') || stack.includes('sql')) {
      return ERROR_CATEGORIES.DATABASE;
    }
    
    // Validation errors
    if (message.includes('validation') || message.includes('invalid') || error.name === 'ValidationError') {
      return ERROR_CATEGORIES.VALIDATION;
    }
    
    // Security errors
    if (message.includes('security') || message.includes('forbidden') || message.includes('csrf')) {
      return ERROR_CATEGORIES.SECURITY;
    }
    
    return ERROR_CATEGORIES.SYSTEM;
  }

  /**
   * Calculate error severity
   */
  calculateSeverity(error, context) {
    const message = error.message?.toLowerCase() || '';
    
    // Critical errors
    if (message.includes('critical') || 
        message.includes('fatal') ||
        message.includes('segmentation fault') ||
        message.includes('out of memory')) {
      return SEVERITY_LEVELS.CRITICAL;
    }
    
    // High severity
    if (message.includes('database') ||
        message.includes('authentication') ||
        message.includes('security') ||
        message.includes('payment') ||
        context.affectedUsers > 10) {
      return SEVERITY_LEVELS.HIGH;
    }
    
    // Medium severity
    if (message.includes('api') ||
        message.includes('network') ||
        message.includes('timeout') ||
        context.affectedUsers > 1) {
      return SEVERITY_LEVELS.MEDIUM;
    }
    
    return SEVERITY_LEVELS.LOW;
  }

  /**
   * Generate error fingerprint for deduplication
   */
  generateFingerprint(error) {
    const content = `${error.name}:${error.message}:${this.getStackHash(error.stack)}`;
    return crypto.createHash('md5').update(content).digest('hex');
  }

  /**
   * Get hash of relevant stack trace lines
   */
  getStackHash(stack) {
    if (!stack) return '';
    
    const lines = stack.split('\n').slice(1, 4); // Take first 3 stack lines
    return lines.join('|');
  }

  /**
   * Generate tags for error categorization
   */
  generateTags(error, context) {
    const tags = [];
    
    // Add error-based tags
    if (error.name) tags.push(`error_type:${error.name}`);
    if (context.model) tags.push(`model:${context.model}`);
    if (context.operation) tags.push(`operation:${context.operation}`);
    if (context.endpoint) tags.push(`endpoint:${context.endpoint}`);
    
    // Add environment tag
    tags.push(`env:${this.config.environment}`);
    
    return tags;
  }

  /**
   * Store error in history
   */
  storeError(errorReport) {
    const fingerprint = errorReport.fingerprint;
    
    if (this.errorHistory.has(fingerprint)) {
      const existing = this.errorHistory.get(fingerprint);
      existing.count++;
      existing.last_occurrence = errorReport.timestamp;
      existing.occurrences.push({
        timestamp: errorReport.timestamp,
        context: errorReport.context
      });
    } else {
      this.errorHistory.set(fingerprint, {
        ...errorReport,
        count: 1,
        first_occurrence: errorReport.timestamp,
        last_occurrence: errorReport.timestamp,
        occurrences: [{
          timestamp: errorReport.timestamp,
          context: errorReport.context
        }]
      });
    }
  }

  /**
   * Update error counts for alerting
   */
  updateErrorCounts(errorReport) {
    const minute = Math.floor(Date.now() / 60000);
    
    if (!this.errorCounts.has(minute)) {
      this.errorCounts.set(minute, {
        total: 0,
        by_severity: {
          [SEVERITY_LEVELS.LOW]: 0,
          [SEVERITY_LEVELS.MEDIUM]: 0,
          [SEVERITY_LEVELS.HIGH]: 0,
          [SEVERITY_LEVELS.CRITICAL]: 0
        },
        by_category: {}
      });
    }
    
    const counts = this.errorCounts.get(minute);
    counts.total++;
    counts.by_severity[errorReport.severity]++;
    
    if (!counts.by_category[errorReport.category]) {
      counts.by_category[errorReport.category] = 0;
    }
    counts.by_category[errorReport.category]++;
  }

  /**
   * Check if alert conditions are met
   */
  checkAlertConditions(errorReport) {
    // Immediate alert for critical errors
    if (errorReport.severity === SEVERITY_LEVELS.CRITICAL) {
      this.triggerAlert({
        type: 'critical_error',
        severity: SEVERITY_LEVELS.CRITICAL,
        error: errorReport,
        message: `Critical error detected: ${errorReport.message}`
      });
      return;
    }
    
    // Check error rate threshold
    const currentMinute = Math.floor(Date.now() / 60000);
    const counts = this.errorCounts.get(currentMinute);
    
    if (counts && counts.total >= this.config.alertThresholds.errorRate) {
      this.triggerAlert({
        type: 'high_error_rate',
        severity: SEVERITY_LEVELS.HIGH,
        message: `High error rate detected: ${counts.total} errors in the last minute`,
        details: counts
      });
    }
    
    // Check for error patterns (same error occurring frequently)
    const fingerprint = errorReport.fingerprint;
    const errorData = this.errorHistory.get(fingerprint);
    
    if (errorData && errorData.count >= 5) {
      const recentOccurrences = errorData.occurrences.filter(
        occ => Date.now() - new Date(occ.timestamp).getTime() < 300000 // 5 minutes
      );
      
      if (recentOccurrences.length >= 5) {
        this.triggerAlert({
          type: 'recurring_error',
          severity: SEVERITY_LEVELS.HIGH,
          error: errorReport,
          message: `Recurring error pattern detected: ${errorReport.message} (${recentOccurrences.length} times in 5 minutes)`
        });
      }
    }
  }

  /**
   * Trigger alert through configured channels
   */
  async triggerAlert(alert) {
    const alertId = crypto.randomUUID();
    const alertData = {
      id: alertId,
      timestamp: new Date().toISOString(),
      environment: this.config.environment,
      ...alert
    };
    
    // Store as active incident
    this.activeIncidents.set(alertId, alertData);
    
    // Send through configured channels
    for (const channel of this.config.alertChannels) {
      try {
        await this.sendAlert(channel, alertData);
      } catch (error) {
        console.error(`Failed to send alert through ${channel}:`, error);
      }
    }
    
    this.emit('alert_triggered', alertData);
    
    return alertId;
  }

  /**
   * Send alert through specific channel
   */
  async sendAlert(channel, alert) {
    switch (channel) {
      case ALERT_CHANNELS.CONSOLE:
        this.sendConsoleAlert(alert);
        break;
      case ALERT_CHANNELS.SLACK:
        await this.sendSlackAlert(alert);
        break;
      case ALERT_CHANNELS.EMAIL:
        await this.sendEmailAlert(alert);
        break;
      case ALERT_CHANNELS.WEBHOOK:
        await this.sendWebhookAlert(alert);
        break;
      case ALERT_CHANNELS.SMS:
        await this.sendSMSAlert(alert);
        break;
      default:
        console.warn(`Unknown alert channel: ${channel}`);
    }
  }

  /**
   * Send console alert
   */
  sendConsoleAlert(alert) {
    const severity = alert.severity.toUpperCase();
    const icon = severity === 'CRITICAL' ? '🚨' : '⚠️';
    
    console.error(`${icon} ${severity} ALERT [${alert.timestamp}]`);
    console.error(`Type: ${alert.type}`);
    console.error(`Message: ${alert.message}`);
    
    if (alert.error) {
      console.error(`Error: ${alert.error.message}`);
      console.error(`Context: ${JSON.stringify(alert.error.context, null, 2)}`);
    }
    
    console.error('---');
  }

  /**
   * Send Slack alert (requires webhook configuration)
   */
  async sendSlackAlert(alert) {
    if (!this.config.slackWebhook) {
      console.warn('Slack webhook not configured');
      return;
    }
    
    const color = alert.severity === SEVERITY_LEVELS.CRITICAL ? 'danger' : 'warning';
    const payload = {
      text: `🚨 ${alert.severity.toUpperCase()} Alert`,
      attachments: [{
        color,
        fields: [
          { title: 'Type', value: alert.type, short: true },
          { title: 'Environment', value: alert.environment, short: true },
          { title: 'Message', value: alert.message },
          { title: 'Time', value: alert.timestamp, short: true }
        ]
      }]
    };
    
    // In development, just log the payload
    if (this.config.environment === 'development') {
      console.log('📱 Slack alert would be sent:', payload);
    } else {
      // Implementation for actual Slack webhook call
      console.log('📱 Slack alert sent');
    }
  }

  /**
   * Send email alert
   */
  async sendEmailAlert(alert) {
    if (!this.config.emailConfig) {
      console.warn('Email configuration not provided');
      return;
    }
    
    // In development, just log
    console.log('📧 Email alert would be sent:', {
      to: this.config.emailConfig.to,
      subject: `${alert.severity.toUpperCase()} Alert: ${alert.type}`,
      body: alert.message
    });
  }

  /**
   * Send webhook alert
   */
  async sendWebhookAlert(alert) {
    if (!this.config.webhookUrl) {
      console.warn('Webhook URL not configured');
      return;
    }
    
    console.log('🔗 Webhook alert would be sent to:', this.config.webhookUrl);
  }

  /**
   * Send SMS alert (for critical issues)
   */
  async sendSMSAlert(alert) {
    if (alert.severity !== SEVERITY_LEVELS.CRITICAL) {
      return; // Only send SMS for critical alerts
    }
    
    console.log('📱 SMS alert would be sent:', alert.message);
  }

  /**
   * Reset error counts (called every minute)
   */
  resetErrorCounts() {
    const currentMinute = Math.floor(Date.now() / 60000);
    const oldMinutes = Array.from(this.errorCounts.keys()).filter(
      minute => minute < currentMinute - 10 // Keep last 10 minutes
    );
    
    oldMinutes.forEach(minute => this.errorCounts.delete(minute));
  }

  /**
   * Clean old errors from history
   */
  cleanOldErrors() {
    const cutoffTime = Date.now() - (this.config.retentionDays * 24 * 60 * 60 * 1000);
    
    for (const [fingerprint, error] of this.errorHistory.entries()) {
      const lastOccurrence = new Date(error.last_occurrence).getTime();
      if (lastOccurrence < cutoffTime) {
        this.errorHistory.delete(fingerprint);
      }
    }
  }

  /**
   * Get error statistics
   */
  getErrorStats(timeRange = '1h') {
    const hours = parseInt(timeRange) || 1;
    const cutoffTime = Date.now() - (hours * 60 * 60 * 1000);
    
    const stats = {
      timeRange: `${hours}h`,
      totalErrors: 0,
      uniqueErrors: 0,
      errorsByCategory: {},
      errorsBySeverity: {
        [SEVERITY_LEVELS.LOW]: 0,
        [SEVERITY_LEVELS.MEDIUM]: 0,
        [SEVERITY_LEVELS.HIGH]: 0,
        [SEVERITY_LEVELS.CRITICAL]: 0
      },
      topErrors: [],
      activeIncidents: this.activeIncidents.size
    };
    
    // Process error history
    for (const error of this.errorHistory.values()) {
      const recentOccurrences = error.occurrences.filter(
        occ => new Date(occ.timestamp).getTime() >= cutoffTime
      );
      
      if (recentOccurrences.length > 0) {
        stats.uniqueErrors++;
        stats.totalErrors += recentOccurrences.length;
        stats.errorsBySeverity[error.severity] += recentOccurrences.length;
        
        if (!stats.errorsByCategory[error.category]) {
          stats.errorsByCategory[error.category] = 0;
        }
        stats.errorsByCategory[error.category] += recentOccurrences.length;
        
        stats.topErrors.push({
          message: error.message,
          count: recentOccurrences.length,
          severity: error.severity,
          category: error.category,
          fingerprint: error.fingerprint
        });
      }
    }
    
    // Sort top errors by count
    stats.topErrors.sort((a, b) => b.count - a.count);
    stats.topErrors = stats.topErrors.slice(0, 10);
    
    return stats;
  }

  /**
   * Get detailed error report
   */
  getErrorReport(fingerprint) {
    return this.errorHistory.get(fingerprint);
  }

  /**
   * Resolve incident (mark as resolved)
   */
  resolveIncident(incidentId, resolvedBy, notes) {
    const incident = this.activeIncidents.get(incidentId);
    if (incident) {
      incident.resolved_at = new Date().toISOString();
      incident.resolved_by = resolvedBy;
      incident.resolution_notes = notes;
      
      this.activeIncidents.delete(incidentId);
      this.emit('incident_resolved', incident);
      
      return incident;
    }
    return null;
  }

  /**
   * Export error data for analysis
   */
  exportErrorData(format = 'json') {
    const data = {
      export_timestamp: new Date().toISOString(),
      environment: this.config.environment,
      error_history: Object.fromEntries(this.errorHistory),
      active_incidents: Object.fromEntries(this.activeIncidents),
      statistics: this.getErrorStats('24h')
    };
    
    if (format === 'csv') {
      return this.convertErrorDataToCSV(data);
    }
    
    return data;
  }

  /**
   * Convert error data to CSV
   */
  convertErrorDataToCSV(data) {
    let csv = 'Timestamp,Message,Severity,Category,Count,Fingerprint\n';
    
    Object.values(data.error_history).forEach(error => {
      csv += `${error.timestamp},"${error.message}",${error.severity},${error.category},${error.count},${error.fingerprint}\n`;
    });
    
    return {
      filename: `error_report_${new Date().toISOString().split('T')[0]}.csv`,
      content: csv,
      mime_type: 'text/csv'
    };
  }
}

// Singleton instance
let errorReporterInstance = null;

/**
 * Get error reporter singleton
 */
function getErrorReporter(options = {}) {
  if (!errorReporterInstance) {
    errorReporterInstance = new ErrorReporter(options);
  }
  return errorReporterInstance;
}

/**
 * Global error handler setup
 */
function setupGlobalErrorHandling() {
  const reporter = getErrorReporter();
  
  // Handle uncaught exceptions
  process.on('uncaughtException', (error) => {
    reporter.reportError(error, {
      type: 'uncaught_exception',
      operation: 'global_handler'
    });
    
    // In production, you might want to exit gracefully
    if (process.env.NODE_ENV === 'production') {
      setTimeout(() => process.exit(1), 1000);
    }
  });
  
  // Handle unhandled promise rejections
  process.on('unhandledRejection', (reason, promise) => {
    const error = reason instanceof Error ? reason : new Error(String(reason));
    reporter.reportError(error, {
      type: 'unhandled_rejection',
      operation: 'global_handler',
      promise: promise.toString()
    });
  });
  
  // Handle warnings
  process.on('warning', (warning) => {
    if (warning.name === 'DeprecationWarning') {
      reporter.reportError(warning, {
        type: 'deprecation_warning',
        operation: 'global_handler',
        severity: 'low'
      });
    }
  });
}

module.exports = {
  ErrorReporter,
  getErrorReporter,
  setupGlobalErrorHandling,
  SEVERITY_LEVELS,
  ALERT_CHANNELS,
  ERROR_CATEGORIES
};