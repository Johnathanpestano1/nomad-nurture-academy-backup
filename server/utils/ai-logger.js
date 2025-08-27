/**
 * AI Interaction Logger
 * 
 * Comprehensive logging system for AI interactions, costs, performance,
 * and educational analytics with structured data and search capabilities.
 */

const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

// Log levels and their numeric priorities
const LOG_LEVELS = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3,
  TRACE: 4
};

// Log categories for better organization
const LOG_CATEGORIES = {
  AI_INTERACTION: 'ai_interaction',
  COST_TRACKING: 'cost_tracking',
  PERFORMANCE: 'performance',
  ERROR: 'error',
  SECURITY: 'security',
  USAGE_ANALYTICS: 'usage_analytics',
  EDUCATIONAL: 'educational'
};

class AILogger {
  constructor(options = {}) {
    this.config = {
      logLevel: options.logLevel || LOG_LEVELS.INFO,
      logDirectory: options.logDirectory || 'logs',
      maxFileSize: options.maxFileSize || 10 * 1024 * 1024, // 10MB
      maxFiles: options.maxFiles || 10,
      enableConsole: options.enableConsole !== false,
      enableFile: options.enableFile !== false,
      enableStructured: options.enableStructured !== false,
      environment: options.environment || process.env.NODE_ENV || 'development'
    };

    this.buffer = [];
    this.flushInterval = 5000; // 5 seconds
    this.flushTimer = null;

    this.init();
  }

  async init() {
    // Create log directory if it doesn't exist
    try {
      await fs.mkdir(this.config.logDirectory, { recursive: true });
    } catch (error) {
      console.error('Failed to create log directory:', error);
    }

    // Start buffer flush timer
    this.startFlushTimer();
  }

  /**
   * Log AI interaction with comprehensive metadata
   */
  logAIInteraction(data) {
    const logEntry = {
      category: LOG_CATEGORIES.AI_INTERACTION,
      level: LOG_LEVELS.INFO,
      timestamp: new Date().toISOString(),
      interaction_id: data.interactionId || crypto.randomUUID(),
      session_id: data.sessionId,
      user_id: data.userId,
      child_id: data.childId,
      model: data.model,
      request: {
        message: data.request?.message || '',
        tokens: data.request?.tokens || 0,
        context: data.request?.context || {}
      },
      response: {
        message: data.response?.message || '',
        tokens: data.response?.tokens || 0,
        latency_ms: data.response?.latencyMs || 0,
        quality_score: data.response?.qualityScore
      },
      cost: {
        input_cost: data.cost?.inputCost || 0,
        output_cost: data.cost?.outputCost || 0,
        total_cost: data.cost?.totalCost || 0
      },
      educational: {
        subject: data.educational?.subject,
        grade_level: data.educational?.gradeLevel,
        learning_objective: data.educational?.learningObjective,
        difficulty: data.educational?.difficulty
      },
      metadata: {
        user_agent: data.metadata?.userAgent,
        ip_address: data.metadata?.ipAddress,
        location: data.metadata?.location,
        device_type: data.metadata?.deviceType,
        ...data.metadata
      }
    };

    this.log(logEntry);
    return logEntry.interaction_id;
  }

  /**
   * Log cost tracking events
   */
  logCostEvent(data) {
    const logEntry = {
      category: LOG_CATEGORIES.COST_TRACKING,
      level: LOG_LEVELS.INFO,
      timestamp: new Date().toISOString(),
      event_id: crypto.randomUUID(),
      user_id: data.userId,
      subscription_tier: data.subscriptionTier,
      event_type: data.eventType, // 'conversation', 'billing', 'usage_limit'
      cost_data: {
        tokens_used: data.tokensUsed || 0,
        cost_per_token: data.costPerToken || 0,
        total_cost: data.totalCost || 0,
        currency: data.currency || 'USD'
      },
      usage_data: {
        daily_usage: data.dailyUsage || 0,
        monthly_usage: data.monthlyUsage || 0,
        usage_limit: data.usageLimit || 0,
        overage: data.overage || 0
      },
      billing_info: data.billingInfo || {}
    };

    this.log(logEntry);
  }

  /**
   * Log performance metrics
   */
  logPerformance(data) {
    const logEntry = {
      category: LOG_CATEGORIES.PERFORMANCE,
      level: LOG_LEVELS.DEBUG,
      timestamp: new Date().toISOString(),
      metric_id: crypto.randomUUID(),
      service: data.service, // 'deepseek', 'openai', 'database', etc.
      operation: data.operation,
      duration_ms: data.durationMs,
      success: data.success,
      error: data.error,
      metadata: {
        request_size: data.requestSize,
        response_size: data.responseSize,
        cache_hit: data.cacheHit,
        retry_count: data.retryCount,
        ...data.metadata
      }
    };

    this.log(logEntry);
  }

  /**
   * Log educational analytics
   */
  logEducationalEvent(data) {
    const logEntry = {
      category: LOG_CATEGORIES.EDUCATIONAL,
      level: LOG_LEVELS.INFO,
      timestamp: new Date().toISOString(),
      event_id: crypto.randomUUID(),
      child_id: data.childId,
      session_id: data.sessionId,
      event_type: data.eventType, // 'lesson_start', 'lesson_complete', 'assessment', 'progress'
      educational_data: {
        subject: data.subject,
        lesson_id: data.lessonId,
        grade_level: data.gradeLevel,
        difficulty: data.difficulty,
        duration_minutes: data.durationMinutes,
        completion_rate: data.completionRate,
        score: data.score,
        learning_objectives: data.learningObjectives || []
      },
      progress_data: {
        previous_score: data.previousScore,
        improvement: data.improvement,
        streak: data.streak,
        mastery_level: data.masteryLevel
      },
      interaction_data: {
        questions_asked: data.questionsAsked || 0,
        hints_used: data.hintsUsed || 0,
        mistakes: data.mistakes || 0,
        ai_interactions: data.aiInteractions || 0
      }
    };

    this.log(logEntry);
  }

  /**
   * Log error events
   */
  logError(error, context = {}) {
    const logEntry = {
      category: LOG_CATEGORIES.ERROR,
      level: LOG_LEVELS.ERROR,
      timestamp: new Date().toISOString(),
      error_id: crypto.randomUUID(),
      message: error.message || 'Unknown error',
      stack: error.stack,
      error_type: error.constructor.name,
      context: {
        user_id: context.userId,
        session_id: context.sessionId,
        operation: context.operation,
        request_id: context.requestId,
        ...context
      },
      environment: this.config.environment,
      severity: this.getErrorSeverity(error)
    };

    this.log(logEntry);

    // For critical errors, also log to console immediately
    if (logEntry.severity === 'critical') {
      console.error('🚨 CRITICAL ERROR:', logEntry);
    }
  }

  /**
   * Log security events
   */
  logSecurityEvent(data) {
    const logEntry = {
      category: LOG_CATEGORIES.SECURITY,
      level: LOG_LEVELS.WARN,
      timestamp: new Date().toISOString(),
      event_id: crypto.randomUUID(),
      event_type: data.eventType, // 'auth_failure', 'rate_limit', 'suspicious_activity'
      user_id: data.userId,
      ip_address: data.ipAddress,
      user_agent: data.userAgent,
      details: data.details || {},
      risk_level: data.riskLevel || 'medium' // low, medium, high, critical
    };

    this.log(logEntry);

    // High-risk security events should be alerted immediately
    if (logEntry.risk_level === 'high' || logEntry.risk_level === 'critical') {
      this.alertSecurityTeam(logEntry);
    }
  }

  /**
   * Core logging method
   */
  log(entry) {
    // Add to buffer
    this.buffer.push(entry);

    // Console logging
    if (this.config.enableConsole && entry.level <= this.config.logLevel) {
      this.logToConsole(entry);
    }

    // Force flush if buffer is getting large
    if (this.buffer.length >= 100) {
      this.flush();
    }
  }

  /**
   * Log to console with formatting
   */
  logToConsole(entry) {
    const levelName = Object.keys(LOG_LEVELS)[entry.level];
    const icon = this.getLevelIcon(entry.level);
    const color = this.getLevelColor(entry.level);
    
    const timestamp = new Date(entry.timestamp).toLocaleTimeString();
    const category = entry.category.toUpperCase();
    
    let message = `${icon} [${timestamp}] ${category}`;
    
    switch (entry.category) {
      case LOG_CATEGORIES.AI_INTERACTION:
        message += ` ${entry.model}: ${entry.response.tokens} tokens, ${entry.response.latency_ms}ms`;
        break;
      case LOG_CATEGORIES.COST_TRACKING:
        message += ` ${entry.event_type}: $${entry.cost_data.total_cost.toFixed(6)}`;
        break;
      case LOG_CATEGORIES.PERFORMANCE:
        message += ` ${entry.service}/${entry.operation}: ${entry.duration_ms}ms`;
        break;
      case LOG_CATEGORIES.ERROR:
        message += ` ${entry.message}`;
        break;
      case LOG_CATEGORIES.EDUCATIONAL:
        message += ` ${entry.event_type}: ${entry.educational_data.subject}`;
        break;
      default:
        message += ` ${entry.message || JSON.stringify(entry, null, 2)}`;
    }

    console.log(color + message + '\x1b[0m'); // Reset color
  }

  /**
   * Get icon for log level
   */
  getLevelIcon(level) {
    const icons = ['🚨', '⚠️', 'ℹ️', '🔍', '📝'];
    return icons[level] || 'ℹ️';
  }

  /**
   * Get color code for log level
   */
  getLevelColor(level) {
    const colors = ['\x1b[31m', '\x1b[33m', '\x1b[36m', '\x1b[37m', '\x1b[90m']; // Red, Yellow, Cyan, White, Gray
    return colors[level] || '\x1b[37m';
  }

  /**
   * Determine error severity
   */
  getErrorSeverity(error) {
    const message = error.message?.toLowerCase() || '';
    
    if (message.includes('critical') || message.includes('fatal')) {
      return 'critical';
    } else if (message.includes('timeout') || message.includes('connection')) {
      return 'high';
    } else if (message.includes('rate limit') || message.includes('quota')) {
      return 'medium';
    } else {
      return 'low';
    }
  }

  /**
   * Start buffer flush timer
   */
  startFlushTimer() {
    this.flushTimer = setInterval(() => {
      this.flush();
    }, this.flushInterval);
  }

  /**
   * Flush buffered logs to file
   */
  async flush() {
    if (this.buffer.length === 0 || !this.config.enableFile) {
      return;
    }

    const logsToFlush = [...this.buffer];
    this.buffer = [];

    try {
      await this.writeToFile(logsToFlush);
    } catch (error) {
      console.error('Failed to flush logs:', error);
      // Put logs back in buffer
      this.buffer.unshift(...logsToFlush);
    }
  }

  /**
   * Write logs to file
   */
  async writeToFile(logs) {
    const date = new Date().toISOString().split('T')[0];
    const filename = path.join(this.config.logDirectory, `ai-interactions-${date}.log`);

    const logLines = logs.map(log => JSON.stringify(log)).join('\n') + '\n';

    await fs.appendFile(filename, logLines, 'utf8');

    // Check if file rotation is needed
    await this.rotateLogFiles(filename);
  }

  /**
   * Rotate log files if they exceed size limit
   */
  async rotateLogFiles(filename) {
    try {
      const stats = await fs.stat(filename);
      
      if (stats.size > this.config.maxFileSize) {
        const timestamp = Date.now();
        const rotatedFilename = filename.replace('.log', `-${timestamp}.log`);
        
        await fs.rename(filename, rotatedFilename);
        
        // Clean up old files
        await this.cleanupOldLogs();
      }
    } catch (error) {
      console.error('Log rotation failed:', error);
    }
  }

  /**
   * Clean up old log files
   */
  async cleanupOldLogs() {
    try {
      const files = await fs.readdir(this.config.logDirectory);
      const logFiles = files.filter(f => f.endsWith('.log')).sort();
      
      if (logFiles.length > this.config.maxFiles) {
        const filesToDelete = logFiles.slice(0, logFiles.length - this.config.maxFiles);
        
        for (const file of filesToDelete) {
          await fs.unlink(path.join(this.config.logDirectory, file));
        }
      }
    } catch (error) {
      console.error('Log cleanup failed:', error);
    }
  }

  /**
   * Alert security team for high-risk events
   */
  alertSecurityTeam(securityEvent) {
    // In production, implement:
    // - Send to security monitoring system
    // - Trigger incident response
    // - Send alerts to security team
    console.warn('🔒 SECURITY ALERT:', securityEvent);
  }

  /**
   * Search logs with filters
   */
  async searchLogs(filters = {}) {
    const {
      startDate,
      endDate,
      category,
      level,
      userId,
      childId,
      model,
      limit = 100
    } = filters;

    try {
      const files = await fs.readdir(this.config.logDirectory);
      const logFiles = files.filter(f => f.endsWith('.log')).sort().reverse();
      
      const results = [];
      let count = 0;

      for (const file of logFiles) {
        if (count >= limit) break;

        const filePath = path.join(this.config.logDirectory, file);
        const content = await fs.readFile(filePath, 'utf8');
        const lines = content.split('\n').filter(line => line.trim());

        for (const line of lines) {
          if (count >= limit) break;

          try {
            const log = JSON.parse(line);
            
            // Apply filters
            if (startDate && new Date(log.timestamp) < new Date(startDate)) continue;
            if (endDate && new Date(log.timestamp) > new Date(endDate)) continue;
            if (category && log.category !== category) continue;
            if (level !== undefined && log.level > level) continue;
            if (userId && log.user_id !== userId) continue;
            if (childId && log.child_id !== childId) continue;
            if (model && log.model !== model) continue;

            results.push(log);
            count++;
          } catch (error) {
            // Skip invalid JSON lines
          }
        }
      }

      return {
        results,
        total: count,
        filters,
        generated_at: new Date().toISOString()
      };
    } catch (error) {
      console.error('Log search failed:', error);
      return { error: error.message };
    }
  }

  /**
   * Generate analytics report from logs
   */
  async generateAnalyticsReport(options = {}) {
    const {
      period = '24h',
      includeDetails = false
    } = options;

    try {
      const hours = parseInt(period) || 24;
      const startDate = new Date(Date.now() - hours * 60 * 60 * 1000);

      const logs = await this.searchLogs({
        startDate: startDate.toISOString(),
        limit: 10000
      });

      const analytics = {
        period: `${hours}h`,
        generated_at: new Date().toISOString(),
        summary: {
          total_interactions: 0,
          total_cost: 0,
          average_response_time: 0,
          error_count: 0,
          unique_users: new Set(),
          model_usage: {}
        },
        details: includeDetails ? {
          hourly_breakdown: {},
          top_users: {},
          error_analysis: []
        } : null
      };

      // Process logs
      logs.results.forEach(log => {
        if (log.category === LOG_CATEGORIES.AI_INTERACTION) {
          analytics.summary.total_interactions++;
          analytics.summary.total_cost += log.cost?.total_cost || 0;
          analytics.summary.unique_users.add(log.user_id);
          
          // Model usage
          if (!analytics.summary.model_usage[log.model]) {
            analytics.summary.model_usage[log.model] = { count: 0, cost: 0 };
          }
          analytics.summary.model_usage[log.model].count++;
          analytics.summary.model_usage[log.model].cost += log.cost?.total_cost || 0;
        } else if (log.category === LOG_CATEGORIES.ERROR) {
          analytics.summary.error_count++;
          
          if (includeDetails) {
            analytics.details.error_analysis.push({
              timestamp: log.timestamp,
              message: log.message,
              severity: log.severity
            });
          }
        }
      });

      analytics.summary.unique_users = analytics.summary.unique_users.size;

      return analytics;
    } catch (error) {
      console.error('Analytics report generation failed:', error);
      return { error: error.message };
    }
  }

  /**
   * Close logger and cleanup
   */
  async close() {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
    }
    
    await this.flush();
  }
}

// Singleton instance
let loggerInstance = null;

/**
 * Get logger singleton
 */
function getLogger(options = {}) {
  if (!loggerInstance) {
    loggerInstance = new AILogger(options);
  }
  return loggerInstance;
}

/**
 * Convenience logging functions
 */
const logger = {
  logAIInteraction: (data) => getLogger().logAIInteraction(data),
  logCost: (data) => getLogger().logCostEvent(data),
  logPerformance: (data) => getLogger().logPerformance(data),
  logEducational: (data) => getLogger().logEducationalEvent(data),
  logError: (error, context) => getLogger().logError(error, context),
  logSecurity: (data) => getLogger().logSecurityEvent(data),
  search: (filters) => getLogger().searchLogs(filters),
  analytics: (options) => getLogger().generateAnalyticsReport(options)
};

module.exports = {
  AILogger,
  getLogger,
  logger,
  LOG_LEVELS,
  LOG_CATEGORIES
};