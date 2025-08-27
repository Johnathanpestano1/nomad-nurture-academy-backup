/**
 * Configuration Manager for Development vs Production
 * 
 * Centralized configuration management for AI services, monitoring,
 * and environment-specific settings with validation and hot-reloading.
 */

const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

// Default configurations
const DEFAULT_CONFIGS = {
  development: {
    ai: {
      enableMockResponses: true,
      defaultTimeout: 10000,
      retryAttempts: 3,
      rateLimiting: {
        enabled: false,
        requestsPerMinute: 1000
      },
      models: {
        deepseek: {
          enabled: true,
          endpoint: 'https://api.deepseek.com/v1',
          timeout: 8000,
          maxTokens: 4000
        },
        openai: {
          enabled: true,
          endpoint: 'https://api.openai.com/v1',
          timeout: 10000,
          maxTokens: 4000
        }
      }
    },
    monitoring: {
      enableHealthChecks: true,
      healthCheckInterval: 60000, // 1 minute
      enablePerformanceTracking: true,
      enableErrorReporting: true,
      logLevel: 'debug',
      alertChannels: ['console'],
      alertThresholds: {
        errorRate: 20,
        responseTime: 10000,
        criticalErrors: 1
      }
    },
    database: {
      poolSize: 5,
      connectionTimeout: 5000,
      enableQueryLogging: true,
      enableSlowQueryLogging: true,
      slowQueryThreshold: 1000
    },
    security: {
      enableCors: true,
      enableRateLimiting: false,
      sessionTimeout: 3600000, // 1 hour
      enableCSRF: false,
      strictMode: false
    },
    features: {
      enableVoice: true,
      enableAnalytics: true,
      enableCaching: false,
      enableMetrics: true,
      enableDeveloperTools: true
    }
  },
  production: {
    ai: {
      enableMockResponses: false,
      defaultTimeout: 5000,
      retryAttempts: 3,
      rateLimiting: {
        enabled: true,
        requestsPerMinute: 100
      },
      models: {
        deepseek: {
          enabled: true,
          endpoint: 'https://api.deepseek.com/v1',
          timeout: 5000,
          maxTokens: 4000
        },
        openai: {
          enabled: true,
          endpoint: 'https://api.openai.com/v1',
          timeout: 8000,
          maxTokens: 4000
        }
      }
    },
    monitoring: {
      enableHealthChecks: true,
      healthCheckInterval: 30000, // 30 seconds
      enablePerformanceTracking: true,
      enableErrorReporting: true,
      logLevel: 'info',
      alertChannels: ['email', 'slack', 'webhook'],
      alertThresholds: {
        errorRate: 5,
        responseTime: 5000,
        criticalErrors: 1
      }
    },
    database: {
      poolSize: 20,
      connectionTimeout: 3000,
      enableQueryLogging: false,
      enableSlowQueryLogging: true,
      slowQueryThreshold: 500
    },
    security: {
      enableCors: true,
      enableRateLimiting: true,
      sessionTimeout: 1800000, // 30 minutes
      enableCSRF: true,
      strictMode: true
    },
    features: {
      enableVoice: true,
      enableAnalytics: true,
      enableCaching: true,
      enableMetrics: true,
      enableDeveloperTools: false
    }
  },
  test: {
    ai: {
      enableMockResponses: true,
      defaultTimeout: 1000,
      retryAttempts: 1,
      rateLimiting: {
        enabled: false,
        requestsPerMinute: 10000
      },
      models: {
        deepseek: {
          enabled: true,
          endpoint: 'http://localhost:3001/mock-deepseek',
          timeout: 1000,
          maxTokens: 1000
        },
        openai: {
          enabled: true,
          endpoint: 'http://localhost:3001/mock-openai',
          timeout: 1000,
          maxTokens: 1000
        }
      }
    },
    monitoring: {
      enableHealthChecks: false,
      healthCheckInterval: 300000, // 5 minutes
      enablePerformanceTracking: false,
      enableErrorReporting: false,
      logLevel: 'error',
      alertChannels: ['console'],
      alertThresholds: {
        errorRate: 50,
        responseTime: 30000,
        criticalErrors: 5
      }
    },
    database: {
      poolSize: 2,
      connectionTimeout: 1000,
      enableQueryLogging: false,
      enableSlowQueryLogging: false,
      slowQueryThreshold: 5000
    },
    security: {
      enableCors: true,
      enableRateLimiting: false,
      sessionTimeout: 7200000, // 2 hours
      enableCSRF: false,
      strictMode: false
    },
    features: {
      enableVoice: false,
      enableAnalytics: false,
      enableCaching: false,
      enableMetrics: false,
      enableDeveloperTools: true
    }
  }
};

// Configuration validation schemas
const VALIDATION_RULES = {
  ai: {
    enableMockResponses: 'boolean',
    defaultTimeout: { type: 'number', min: 1000, max: 60000 },
    retryAttempts: { type: 'number', min: 0, max: 10 },
    rateLimiting: {
      enabled: 'boolean',
      requestsPerMinute: { type: 'number', min: 1, max: 10000 }
    }
  },
  monitoring: {
    enableHealthChecks: 'boolean',
    healthCheckInterval: { type: 'number', min: 10000, max: 600000 },
    logLevel: { type: 'string', enum: ['error', 'warn', 'info', 'debug', 'trace'] },
    alertThresholds: {
      errorRate: { type: 'number', min: 1, max: 1000 },
      responseTime: { type: 'number', min: 1000, max: 60000 },
      criticalErrors: { type: 'number', min: 1, max: 100 }
    }
  },
  database: {
    poolSize: { type: 'number', min: 1, max: 100 },
    connectionTimeout: { type: 'number', min: 1000, max: 30000 },
    slowQueryThreshold: { type: 'number', min: 100, max: 10000 }
  }
};

class ConfigManager {
  constructor(options = {}) {
    this.environment = options.environment || process.env.NODE_ENV || 'development';
    this.configPath = options.configPath || 'config';
    this.enableHotReload = options.enableHotReload !== false;
    this.config = null;
    this.watchers = new Map();
    this.listeners = new Map();
    
    this.init();
  }

  async init() {
    // Load base configuration
    await this.loadConfiguration();
    
    // Load environment-specific overrides
    await this.loadEnvironmentOverrides();
    
    // Load local overrides (for development)
    await this.loadLocalOverrides();
    
    // Validate configuration
    this.validateConfiguration();
    
    // Setup hot reloading if enabled
    if (this.enableHotReload) {
      this.setupHotReload();
    }
    
    console.log(`⚙️ Configuration loaded for environment: ${this.environment}`);
  }

  /**
   * Load base configuration
   */
  async loadConfiguration() {
    this.config = JSON.parse(JSON.stringify(DEFAULT_CONFIGS[this.environment] || DEFAULT_CONFIGS.development));
    
    // Merge environment variables
    this.mergeEnvironmentVariables();
  }

  /**
   * Load environment-specific configuration files
   */
  async loadEnvironmentOverrides() {
    const envConfigPath = path.join(this.configPath, `${this.environment}.json`);
    
    try {
      const envConfig = await this.loadConfigFile(envConfigPath);
      if (envConfig) {
        this.config = this.deepMerge(this.config, envConfig);
        console.log(`📄 Loaded environment config: ${envConfigPath}`);
      }
    } catch (error) {
      // Environment config files are optional
      console.log(`ℹ️ No environment config found at ${envConfigPath}`);
    }
  }

  /**
   * Load local development overrides
   */
  async loadLocalOverrides() {
    if (this.environment !== 'development') return;
    
    const localConfigPath = path.join(this.configPath, 'local.json');
    
    try {
      const localConfig = await this.loadConfigFile(localConfigPath);
      if (localConfig) {
        this.config = this.deepMerge(this.config, localConfig);
        console.log(`🔧 Loaded local config overrides: ${localConfigPath}`);
      }
    } catch (error) {
      // Local config is optional
    }
  }

  /**
   * Load configuration file
   */
  async loadConfigFile(filePath) {
    try {
      const content = await fs.readFile(filePath, 'utf8');
      return JSON.parse(content);
    } catch (error) {
      if (error.code !== 'ENOENT') {
        console.error(`Failed to load config file ${filePath}:`, error);
      }
      return null;
    }
  }

  /**
   * Merge environment variables into configuration
   */
  mergeEnvironmentVariables() {
    const envMappings = {
      // AI Configuration
      'AI_ENABLE_MOCK_RESPONSES': 'ai.enableMockResponses',
      'AI_DEFAULT_TIMEOUT': 'ai.defaultTimeout',
      'AI_RETRY_ATTEMPTS': 'ai.retryAttempts',
      
      // Monitoring Configuration
      'MONITORING_HEALTH_CHECK_INTERVAL': 'monitoring.healthCheckInterval',
      'MONITORING_LOG_LEVEL': 'monitoring.logLevel',
      'MONITORING_ERROR_RATE_THRESHOLD': 'monitoring.alertThresholds.errorRate',
      
      // Database Configuration
      'DB_POOL_SIZE': 'database.poolSize',
      'DB_CONNECTION_TIMEOUT': 'database.connectionTimeout',
      'DB_SLOW_QUERY_THRESHOLD': 'database.slowQueryThreshold',
      
      // Security Configuration
      'SECURITY_SESSION_TIMEOUT': 'security.sessionTimeout',
      'SECURITY_ENABLE_CSRF': 'security.enableCSRF',
      'SECURITY_STRICT_MODE': 'security.strictMode',
      
      // Feature Flags
      'FEATURE_ENABLE_VOICE': 'features.enableVoice',
      'FEATURE_ENABLE_ANALYTICS': 'features.enableAnalytics',
      'FEATURE_ENABLE_CACHING': 'features.enableCaching'
    };

    Object.entries(envMappings).forEach(([envVar, configPath]) => {
      const envValue = process.env[envVar];
      if (envValue !== undefined) {
        this.setNestedValue(this.config, configPath, this.parseEnvValue(envValue));
      }
    });
  }

  /**
   * Parse environment variable value to appropriate type
   */
  parseEnvValue(value) {
    if (value === 'true') return true;
    if (value === 'false') return false;
    if (/^\d+$/.test(value)) return parseInt(value, 10);
    if (/^\d+\.\d+$/.test(value)) return parseFloat(value);
    return value;
  }

  /**
   * Set nested object value using dot notation
   */
  setNestedValue(obj, path, value) {
    const keys = path.split('.');
    let current = obj;
    
    for (let i = 0; i < keys.length - 1; i++) {
      if (!current[keys[i]]) {
        current[keys[i]] = {};
      }
      current = current[keys[i]];
    }
    
    current[keys[keys.length - 1]] = value;
  }

  /**
   * Get nested object value using dot notation
   */
  getNestedValue(obj, path) {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  /**
   * Deep merge two objects
   */
  deepMerge(target, source) {
    const result = { ...target };
    
    Object.keys(source).forEach(key => {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        result[key] = this.deepMerge(result[key] || {}, source[key]);
      } else {
        result[key] = source[key];
      }
    });
    
    return result;
  }

  /**
   * Validate configuration against rules
   */
  validateConfiguration() {
    const errors = [];
    
    this.validateSection(this.config, VALIDATION_RULES, '', errors);
    
    if (errors.length > 0) {
      console.error('❌ Configuration validation errors:');
      errors.forEach(error => console.error(`  - ${error}`));
      throw new Error(`Configuration validation failed: ${errors.length} errors`);
    }
    
    console.log('✅ Configuration validation passed');
  }

  /**
   * Validate configuration section
   */
  validateSection(config, rules, path, errors) {
    Object.entries(rules).forEach(([key, rule]) => {
      const fullPath = path ? `${path}.${key}` : key;
      const value = config[key];
      
      if (typeof rule === 'object' && rule.type) {
        this.validateValue(value, rule, fullPath, errors);
      } else if (typeof rule === 'string') {
        this.validateType(value, rule, fullPath, errors);
      } else if (typeof rule === 'object') {
        if (value && typeof value === 'object') {
          this.validateSection(value, rule, fullPath, errors);
        }
      }
    });
  }

  /**
   * Validate individual value
   */
  validateValue(value, rule, path, errors) {
    // Type validation
    if (rule.type && typeof value !== rule.type) {
      errors.push(`${path}: Expected ${rule.type}, got ${typeof value}`);
      return;
    }
    
    // Enum validation
    if (rule.enum && !rule.enum.includes(value)) {
      errors.push(`${path}: Value '${value}' not in allowed values: [${rule.enum.join(', ')}]`);
    }
    
    // Range validation for numbers
    if (rule.type === 'number') {
      if (rule.min !== undefined && value < rule.min) {
        errors.push(`${path}: Value ${value} is below minimum ${rule.min}`);
      }
      if (rule.max !== undefined && value > rule.max) {
        errors.push(`${path}: Value ${value} is above maximum ${rule.max}`);
      }
    }
  }

  /**
   * Validate type
   */
  validateType(value, expectedType, path, errors) {
    if (typeof value !== expectedType) {
      errors.push(`${path}: Expected ${expectedType}, got ${typeof value}`);
    }
  }

  /**
   * Setup hot reloading for configuration files
   */
  setupHotReload() {
    const configFiles = [
      path.join(this.configPath, `${this.environment}.json`),
      path.join(this.configPath, 'local.json')
    ];
    
    configFiles.forEach(filePath => {
      try {
        const watcher = fs.watch(filePath, (eventType) => {
          if (eventType === 'change') {
            console.log(`🔄 Configuration file changed: ${filePath}`);
            this.reloadConfiguration();
          }
        });
        
        this.watchers.set(filePath, watcher);
      } catch (error) {
        // File doesn't exist, that's okay
      }
    });
  }

  /**
   * Reload configuration
   */
  async reloadConfiguration() {
    try {
      console.log('🔄 Reloading configuration...');
      
      const oldConfig = JSON.parse(JSON.stringify(this.config));
      await this.loadConfiguration();
      await this.loadEnvironmentOverrides();
      await this.loadLocalOverrides();
      this.validateConfiguration();
      
      // Notify listeners of configuration changes
      this.notifyConfigurationChange(oldConfig, this.config);
      
      console.log('✅ Configuration reloaded successfully');
    } catch (error) {
      console.error('❌ Failed to reload configuration:', error);
    }
  }

  /**
   * Notify listeners of configuration changes
   */
  notifyConfigurationChange(oldConfig, newConfig) {
    const changes = this.detectChanges(oldConfig, newConfig);
    
    this.listeners.forEach((callback, listenerId) => {
      try {
        callback(changes, newConfig);
      } catch (error) {
        console.error(`Configuration listener ${listenerId} failed:`, error);
      }
    });
  }

  /**
   * Detect changes between configurations
   */
  detectChanges(oldConfig, newConfig, path = '') {
    const changes = [];
    
    const allKeys = new Set([...Object.keys(oldConfig), ...Object.keys(newConfig)]);
    
    allKeys.forEach(key => {
      const fullPath = path ? `${path}.${key}` : key;
      const oldValue = oldConfig[key];
      const newValue = newConfig[key];
      
      if (oldValue === undefined && newValue !== undefined) {
        changes.push({ type: 'added', path: fullPath, value: newValue });
      } else if (oldValue !== undefined && newValue === undefined) {
        changes.push({ type: 'removed', path: fullPath, value: oldValue });
      } else if (typeof oldValue === 'object' && typeof newValue === 'object') {
        if (Array.isArray(oldValue) || Array.isArray(newValue)) {
          if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
            changes.push({ type: 'modified', path: fullPath, oldValue, newValue });
          }
        } else {
          changes.push(...this.detectChanges(oldValue, newValue, fullPath));
        }
      } else if (oldValue !== newValue) {
        changes.push({ type: 'modified', path: fullPath, oldValue, newValue });
      }
    });
    
    return changes;
  }

  /**
   * Get configuration value
   */
  get(path, defaultValue = undefined) {
    if (!this.config) {
      throw new Error('Configuration not loaded');
    }
    
    const value = this.getNestedValue(this.config, path);
    return value !== undefined ? value : defaultValue;
  }

  /**
   * Set configuration value (runtime only)
   */
  set(path, value) {
    if (!this.config) {
      throw new Error('Configuration not loaded');
    }
    
    const oldValue = this.getNestedValue(this.config, path);
    this.setNestedValue(this.config, path, value);
    
    // Notify listeners
    this.notifyConfigurationChange(
      { [path]: oldValue },
      { [path]: value }
    );
  }

  /**
   * Get entire configuration
   */
  getAll() {
    return JSON.parse(JSON.stringify(this.config));
  }

  /**
   * Subscribe to configuration changes
   */
  subscribe(callback) {
    const listenerId = crypto.randomUUID();
    this.listeners.set(listenerId, callback);
    
    return () => {
      this.listeners.delete(listenerId);
    };
  }

  /**
   * Create environment-specific configuration file
   */
  async createEnvironmentConfig(environment, config) {
    const configPath = path.join(this.configPath, `${environment}.json`);
    
    try {
      await fs.mkdir(this.configPath, { recursive: true });
      await fs.writeFile(configPath, JSON.stringify(config, null, 2));
      console.log(`📁 Created environment config: ${configPath}`);
    } catch (error) {
      console.error(`Failed to create environment config: ${error.message}`);
      throw error;
    }
  }

  /**
   * Export configuration for debugging
   */
  export(format = 'json') {
    const exportData = {
      environment: this.environment,
      timestamp: new Date().toISOString(),
      config: this.config
    };
    
    if (format === 'yaml') {
      // Would implement YAML export if needed
      return JSON.stringify(exportData, null, 2);
    }
    
    return exportData;
  }

  /**
   * Cleanup resources
   */
  cleanup() {
    // Close file watchers
    this.watchers.forEach(watcher => {
      try {
        watcher.close();
      } catch (error) {
        console.error('Error closing config watcher:', error);
      }
    });
    
    this.watchers.clear();
    this.listeners.clear();
  }
}

// Singleton instance
let configManagerInstance = null;

/**
 * Get configuration manager singleton
 */
function getConfigManager(options = {}) {
  if (!configManagerInstance) {
    configManagerInstance = new ConfigManager(options);
  }
  return configManagerInstance;
}

/**
 * Quick configuration getter
 */
function getConfig(path, defaultValue) {
  return getConfigManager().get(path, defaultValue);
}

/**
 * Feature flag checker
 */
function isFeatureEnabled(feature) {
  return getConfig(`features.enable${feature.charAt(0).toUpperCase() + feature.slice(1)}`, false);
}

/**
 * Environment checker
 */
function isProduction() {
  return getConfigManager().environment === 'production';
}

function isDevelopment() {
  return getConfigManager().environment === 'development';
}

function isTest() {
  return getConfigManager().environment === 'test';
}

module.exports = {
  ConfigManager,
  getConfigManager,
  getConfig,
  isFeatureEnabled,
  isProduction,
  isDevelopment,
  isTest,
  DEFAULT_CONFIGS
};