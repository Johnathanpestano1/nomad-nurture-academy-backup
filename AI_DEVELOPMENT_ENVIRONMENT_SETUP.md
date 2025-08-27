# AI Development Environment Setup Guide

## Overview

This comprehensive guide covers the complete development environment setup for dual AI integration (DeepSeek V3.1 and GPT-4o) with advanced testing, monitoring, and analytics capabilities for the Nomad Nurture Academy platform.

## 🚀 Quick Start

### 1. Environment Variables Setup

Ensure these environment variables are configured in your Replit environment:

```bash
# AI API Keys
DEEPSEEK_API_KEY=your_deepseek_api_key_here
OPENAI_API_KEY=your_openai_api_key_here

# Database
DATABASE_URL=your_postgresql_connection_string

# Optional: Development Configuration
NODE_ENV=development
AI_ENABLE_MOCK_RESPONSES=true
MONITORING_LOG_LEVEL=debug
```

### 2. Initialize Development Environment

```bash
# Start the application
npm run dev

# In another terminal, seed the database with test data
node -e "require('./server/utils/database-seeder').seedDatabase()"

# Start health monitoring
node -e "require('./server/utils/health-monitor').getHealthMonitor().start()"
```

## 📋 Complete Component Overview

### 1. AI Testing Utilities (`server/utils/ai-testing.js`)

**Purpose**: Provides comprehensive mock responses and testing scenarios for both AI models.

**Key Features**:
- Mock conversation generation with realistic AI responses
- Usage pattern simulation (light, medium, heavy users)
- Performance benchmarking with realistic latency simulation
- Test family generation with diverse usage profiles
- Cost calculation simulation

**Usage Examples**:

```javascript
const { generateMockConversation, generateTestFamily } = require('./server/utils/ai-testing');

// Generate a mock conversation
const conversation = generateMockConversation({
  model: 'deepseek',
  messageCount: 5,
  subject: 'mathematics',
  childAge: 8,
  userTier: 'global_citizen'
});

// Generate test family data
const family = generateTestFamily('medium_user');
console.log(`Generated family with ${family.children.length} children`);
```

### 2. Cost Calculator (`server/utils/cost-calculator.js`)

**Purpose**: Accurate token cost tracking and billing calculations for both AI services.

**Key Features**:
- Real-time conversation cost calculation
- Monthly billing analysis with tier discounts
- Cost optimization recommendations
- Voice service cost tracking (TTS/STT)
- Multi-model cost comparison

**API Usage**:

```javascript
const { calculateConversationCost, calculateMonthlyBilling } = require('./server/utils/cost-calculator');

// Calculate cost for a conversation
const cost = calculateConversationCost(messages, 'deepseek', voiceUsage);
console.log(`Conversation cost: $${cost.total_cost.toFixed(6)}`);

// Generate monthly billing report
const billing = calculateMonthlyBilling(userId, usageData, 'academic_excellence');
console.log(`Monthly bill: $${billing.summary.total_billing.toFixed(2)}`);
```

### 3. Health Monitor (`server/utils/health-monitor.js`)

**Purpose**: Continuous health monitoring for AI services with alerting capabilities.

**Key Features**:
- Automated health checks for DeepSeek and OpenAI APIs
- Performance metrics tracking (latency, uptime, error rates)
- Configurable alerting with multiple channels
- Historical health data retention
- Performance analytics and reporting

**Setup and Usage**:

```javascript
const { getHealthMonitor } = require('./server/utils/health-monitor');

// Start monitoring
const monitor = getHealthMonitor({
  checkInterval: 60000, // 1 minute
  alertThreshold: 3, // 3 consecutive failures
  alertChannels: ['console', 'slack'] // Alert channels
});

monitor.start();

// Subscribe to health events
monitor.on('alert', (alert) => {
  console.log('Health alert:', alert);
});

monitor.on('status_changed', (change) => {
  console.log('Service status changed:', change);
});
```

### 4. AI Logger (`server/utils/ai-logger.js`)

**Purpose**: Comprehensive logging system for AI interactions, costs, and analytics.

**Key Features**:
- Structured logging with multiple categories
- Automatic log rotation and cleanup
- Search capabilities with filters
- Analytics report generation
- Performance metrics logging

**Usage Examples**:

```javascript
const { logger } = require('./server/utils/ai-logger');

// Log AI interaction
logger.logAIInteraction({
  sessionId: 'session_123',
  userId: 'user_456',
  childId: 'child_789',
  model: 'deepseek',
  request: { message: 'What is 2+2?', tokens: 15 },
  response: { message: 'The answer is 4!', tokens: 12, latencyMs: 1200 },
  cost: { inputCost: 0.00002, outputCost: 0.00003, totalCost: 0.00005 },
  educational: { subject: 'mathematics', gradeLevel: 'Grade 2' }
});

// Search logs
const results = await logger.search({
  startDate: '2024-01-01',
  category: 'ai_interaction',
  model: 'deepseek',
  limit: 100
});

// Generate analytics
const analytics = await logger.analytics({ period: '24h' });
```

### 5. Error Reporter (`server/utils/error-reporter.js`)

**Purpose**: Advanced error reporting and alerting system with incident management.

**Key Features**:
- Automatic error categorization and severity assessment
- Alert threshold monitoring
- Multiple notification channels
- Error deduplication and tracking
- Incident management capabilities

**Setup**:

```javascript
const { getErrorReporter, setupGlobalErrorHandling } = require('./server/utils/error-reporter');

// Setup global error handling
setupGlobalErrorHandling();

// Manual error reporting
const reporter = getErrorReporter({
  alertChannels: ['console', 'slack'],
  alertThresholds: {
    errorRate: 10, // 10 errors per minute
    criticalErrors: 1 // 1 critical error triggers alert
  }
});

// Report an error
reporter.reportError(new Error('Something went wrong'), {
  userId: 'user_123',
  operation: 'ai_chat',
  model: 'openai'
});
```

### 6. Performance Benchmark (`server/utils/performance-benchmark.js`)

**Purpose**: Comprehensive performance testing and benchmarking for AI services.

**Key Features**:
- Multiple benchmark types (standard, stress, burst, concurrent)
- Model comparison and analysis
- Performance optimization recommendations
- Continuous monitoring capabilities
- Detailed reporting and analytics

**Usage**:

```javascript
const { compareModels, quickBenchmark } = require('./server/utils/performance-benchmark');

// Compare models
const comparison = await compareModels(['deepseek', 'openai'], {
  types: ['standard', 'stress']
});

// Quick benchmark
const result = await quickBenchmark('deepseek', 'standard', {
  iterations: 50
});

console.log(`Average latency: ${result.summary.averageLatency}ms`);
```

### 7. Configuration Manager (`server/utils/config-manager.js`)

**Purpose**: Environment-specific configuration management with validation and hot-reloading.

**Key Features**:
- Environment-specific configurations (development, production, test)
- Configuration validation with rules
- Hot-reloading for development
- Environment variable integration
- Feature flag management

**Usage**:

```javascript
const { getConfig, isFeatureEnabled, getConfigManager } = require('./server/utils/config-manager');

// Get configuration values
const aiTimeout = getConfig('ai.defaultTimeout', 5000);
const enableVoice = isFeatureEnabled('voice');

// Subscribe to configuration changes
const config = getConfigManager();
const unsubscribe = config.subscribe((changes, newConfig) => {
  console.log('Configuration changed:', changes);
});
```

### 8. Database Seeder (`server/utils/database-seeder.js`)

**Purpose**: Generate realistic test data for comprehensive development testing.

**Key Features**:
- Test family generation with varied characteristics
- Realistic AI usage patterns
- Billing history simulation
- Active session creation
- Comprehensive statistics generation

**Usage**:

```javascript
const { seedDatabase, quickReset } = require('./server/utils/database-seeder');

// Full database seeding
await seedDatabase({
  familyCount: 25,
  includeRealUsage: true,
  includeVariedTiers: true,
  includeBillingHistory: true
});

// Quick reset for development
await quickReset();
```

## 🎛️ Monitoring Dashboard API

Access comprehensive monitoring through the REST API endpoints:

### Dashboard Overview
```
GET /api/monitoring/dashboard
```
Returns complete system overview with health, performance, errors, and analytics.

### Health Monitoring
```
GET /api/monitoring/health
POST /api/monitoring/health/check  # Trigger manual check
```

### Performance Metrics
```
GET /api/monitoring/performance?service=deepseek&hours=24
POST /api/monitoring/performance/benchmark
```

### Error Analytics
```
GET /api/monitoring/errors?timeRange=24h
GET /api/monitoring/errors/:fingerprint
```

### Configuration Management
```
GET /api/monitoring/config
PATCH /api/monitoring/config  # Development only
```

### Data Export
```
GET /api/monitoring/export?type=all&format=json
```

## 🔧 Development Workflow

### 1. Daily Development Setup

```bash
# Start with fresh test data
npm run dev
node -e "require('./server/utils/database-seeder').quickReset()"

# Start monitoring
node -e "
const { getHealthMonitor } = require('./server/utils/health-monitor');
const { getErrorReporter } = require('./server/utils/error-reporter');
getHealthMonitor().start();
console.log('✅ Monitoring started');
"
```

### 2. Testing AI Integration

```javascript
// Test both models
const { generateMockConversation } = require('./server/utils/ai-testing');

const deepseekTest = generateMockConversation({
  model: 'deepseek',
  messageCount: 3,
  subject: 'science'
});

const openaiTest = generateMockConversation({
  model: 'openai',
  messageCount: 3,
  subject: 'science'
});

console.log('DeepSeek cost:', deepseekTest.metadata.estimatedCost);
console.log('OpenAI cost:', openaiTest.metadata.estimatedCost);
```

### 3. Performance Testing

```javascript
// Run comprehensive benchmarks
const { compareModels } = require('./server/utils/performance-benchmark');

const results = await compareModels(['deepseek', 'openai'], {
  types: ['standard', 'concurrent']
});

console.log('Winner:', results.summary.comparisons.standard.winner);
```

### 4. Monitoring Health

```javascript
// Check current health status
const { getHealthMonitor } = require('./server/utils/health-monitor');
const monitor = getHealthMonitor();

const health = monitor.getHealthReport();
console.log('System status:', health.overall_status);
console.log('Service statuses:', health.services);
```

## 🚨 Production Deployment Checklist

### 1. Environment Configuration

- [ ] Set `NODE_ENV=production`
- [ ] Configure production API endpoints
- [ ] Set up proper alerting channels (email, Slack, webhooks)
- [ ] Configure database connection pooling
- [ ] Enable security features (CSRF, rate limiting)

### 2. Monitoring Setup

- [ ] Configure health check intervals (30 seconds recommended)
- [ ] Set up alert thresholds for production load
- [ ] Configure log retention policies
- [ ] Set up external monitoring webhooks
- [ ] Test alerting channels

### 3. Performance Optimization

- [ ] Enable caching for production
- [ ] Configure proper timeout values
- [ ] Set up rate limiting
- [ ] Optimize database queries
- [ ] Configure CDN for static assets

### 4. Security Configuration

- [ ] Enable CSRF protection
- [ ] Configure proper CORS settings
- [ ] Set up rate limiting
- [ ] Enable request logging
- [ ] Configure security headers

## 📊 Analytics and Reporting

### Cost Analytics

Track and analyze AI usage costs:

```javascript
const { calculateMonthlyBilling } = require('./server/utils/cost-calculator');

// Generate cost reports
const report = calculateMonthlyBilling(userId, usageData, tierName);
console.log(`Monthly cost: $${report.summary.total_billing}`);
console.log('Model breakdown:', report.breakdown.models);
```

### Performance Analytics

Monitor system performance:

```javascript
const { getBenchmark } = require('./server/utils/performance-benchmark');
const benchmark = getBenchmark();

const report = benchmark.generatePerformanceReport('7d');
console.log('Model performance:', report.modelPerformance);
```

### Usage Analytics

Track user interaction patterns:

```javascript
const { logger } = require('./server/utils/ai-logger');

const analytics = await logger.analytics({
  period: '30d',
  includeDetails: true
});

console.log('Total interactions:', analytics.summary.total_interactions);
console.log('Model usage:', analytics.summary.model_usage);
```

## 🐛 Troubleshooting

### Common Issues

1. **Mock responses not working in development**
   ```javascript
   // Check configuration
   const { getConfig } = require('./server/utils/config-manager');
   console.log('Mock enabled:', getConfig('ai.enableMockResponses'));
   ```

2. **Health checks failing**
   ```javascript
   // Manually trigger health check
   const { getHealthMonitor } = require('./server/utils/health-monitor');
   const results = await getHealthMonitor().performHealthChecks();
   console.log('Health results:', results);
   ```

3. **Database seeding errors**
   ```javascript
   // Check database connection
   const { db } = require('./server/db');
   // Clean and retry
   const { cleanTestData, seedDatabase } = require('./server/utils/database-seeder');
   await cleanTestData();
   await seedDatabase({ familyCount: 5 });
   ```

4. **Configuration issues**
   ```javascript
   // Validate configuration
   const { getConfigManager } = require('./server/utils/config-manager');
   const config = getConfigManager();
   console.log('Environment:', config.environment);
   console.log('Config valid:', config.config !== null);
   ```

### Debug Mode

Enable detailed debugging:

```bash
# Set debug environment
export MONITORING_LOG_LEVEL=debug
export AI_ENABLE_MOCK_RESPONSES=true

# Start with verbose logging
npm run dev
```

## 📈 Advanced Features

### Custom Alert Channels

Implement custom alerting:

```javascript
const { getErrorReporter } = require('./server/utils/error-reporter');

const reporter = getErrorReporter({
  alertChannels: ['custom'],
  customAlertHandler: async (alert) => {
    // Custom alert implementation
    console.log('Custom alert:', alert);
    // Send to your preferred service
  }
});
```

### Real-time Monitoring Dashboard

Create a real-time dashboard using the monitoring API:

```javascript
// Frontend polling example
setInterval(async () => {
  const response = await fetch('/api/monitoring/dashboard');
  const dashboard = await response.json();
  updateDashboardUI(dashboard);
}, 30000); // Update every 30 seconds
```

### Custom Performance Metrics

Add custom performance tracking:

```javascript
const { getLogger } = require('./server/utils/ai-logger');

// Track custom operations
const logger = getLogger();
const start = Date.now();

// ... your operation ...

logger.logPerformance({
  service: 'custom_service',
  operation: 'data_processing',
  durationMs: Date.now() - start,
  success: true,
  metadata: { recordsProcessed: 1000 }
});
```

## 🎯 Best Practices

### 1. Error Handling

- Always use the error reporter for consistent error tracking
- Include relevant context in error reports
- Set up appropriate alert thresholds for your use case

### 2. Performance Monitoring

- Run regular benchmarks to track performance trends
- Monitor both models to optimize cost and performance
- Use performance data to make informed scaling decisions

### 3. Cost Management

- Regularly review cost analytics and optimization recommendations
- Implement appropriate tier limits and monitoring
- Track usage patterns to predict costs

### 4. Configuration Management

- Use environment-specific configurations
- Validate configuration changes in development first
- Monitor configuration changes in production

This comprehensive development environment provides all the tools needed for robust AI service integration, monitoring, and optimization. Each component is designed to work independently while integrating seamlessly with the others for a complete development and production experience.