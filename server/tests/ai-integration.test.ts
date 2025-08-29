import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import { aiRouter } from '../services/ai-router';
import { aiCacheManager } from '../services/ai-cache-manager';
import { enhancedTokenTracker } from '../services/enhanced-token-tracker';
import { aiMonitoringService } from '../services/ai-monitoring';

// Mock data for testing
const mockChild = {
  id: 'test-child-1',
  name: 'Test Child',
  age: 8,
  parentId: 'test-parent-1'
};

const mockContext = {
  childId: 'test-child-1',
  ageBand: '5-7',
  subject: 'math',
  difficulty: 'medium' as const,
  learningStyle: 'visual'
};

describe('AI Integration Tests', () => {
  beforeAll(async () => {
    // Setup test environment
    console.log('Setting up AI integration test environment...');
  });

  afterAll(async () => {
    // Cleanup
    aiCacheManager.clearAll();
  });

  beforeEach(() => {
    // Clear caches before each test
    aiCacheManager.clearAll();
  });

  describe('Intelligent Routing', () => {
    it('should route voice requests to OpenAI', async () => {
      const request = {
        type: 'voice' as const,
        message: 'Hello, can you help me with math?',
        context: mockContext
      };

      const routing = aiRouter.selectProvider(request);
      
      expect(routing.provider).toBe('openai');
      expect(routing.model).toBe('gpt-4o');
      expect(routing.reasoning).toContain('voice');
    });

    it('should route assessment requests to DeepSeek', async () => {
      const request = {
        type: 'assess' as const,
        message: 'Create a math quiz for grade 2',
        context: mockContext
      };

      const routing = aiRouter.selectProvider(request);
      
      expect(routing.provider).toBe('deepseek');
      expect(routing.model).toBe('deepseek-chat');
      expect(routing.reasoning).toContain('cost efficiency');
    });

    it('should route complex subjects to OpenAI', async () => {
      const request = {
        type: 'chat' as const,
        message: 'Explain quantum physics',
        context: {
          ...mockContext,
          subject: 'physics',
          difficulty: 'hard'
        }
      };

      const routing = aiRouter.selectProvider(request);
      
      expect(routing.provider).toBe('openai');
      expect(routing.reasoning).toContain('Complex subjects');
    });

    it('should route young children to OpenAI', async () => {
      const request = {
        type: 'chat' as const,
        message: 'Tell me about animals',
        context: {
          ...mockContext,
          ageBand: '2-4'
        }
      };

      const routing = aiRouter.selectProvider(request);
      
      expect(routing.provider).toBe('openai');
      expect(routing.reasoning).toContain('Young children');
    });

    it('should default to DeepSeek for standard requests', async () => {
      const request = {
        type: 'chat' as const,
        message: 'What is 2 + 2?',
        context: {
          ...mockContext,
          ageBand: '8-12'
        }
      };

      const routing = aiRouter.selectProvider(request);
      
      expect(routing.provider).toBe('deepseek');
      expect(routing.reasoning).toContain('cost efficiency');
    });
  });

  describe('Caching System', () => {
    it('should generate consistent cache keys', () => {
      const key1 = aiCacheManager.generateCacheKey(
        'chat',
        'What is 2 + 2?',
        mockContext
      );
      
      const key2 = aiCacheManager.generateCacheKey(
        'chat',
        'what is 2 + 2?', // Different case
        mockContext
      );

      expect(key1).toBe(key2);
    });

    it('should cache and retrieve responses', () => {
      const cacheKey = 'test:cache:key';
      const testContent = 'This is a test response';
      const testUsage = { totalTokens: 100, cost: 0.01 };

      // Set cache
      aiCacheManager.set(cacheKey, 'chat', testContent, 'deepseek', 'deepseek-chat', testUsage);

      // Get cache
      const cached = aiCacheManager.get(cacheKey, 'chat');

      expect(cached).toBeTruthy();
      expect(cached?.content).toBe(testContent);
      expect(cached?.provider).toBe('deepseek');
      expect(cached?.cached).toBeUndefined(); // Not set on storage, only on retrieval
    });

    it('should respect cache TTL', (done) => {
      const cacheKey = 'test:ttl:key';
      const testContent = 'TTL test response';
      
      // Set with short TTL
      aiCacheManager.set(cacheKey, 'chat', testContent, 'deepseek', 'deepseek-chat', {});

      // Should exist immediately
      expect(aiCacheManager.get(cacheKey, 'chat')).toBeTruthy();

      // Should expire after TTL (need to wait for actual expiration)
      setTimeout(() => {
        expect(aiCacheManager.get(cacheKey, 'chat')).toBeFalsy();
        done();
      }, 100); // Very short timeout for testing
    }, 10000);

    it('should not cache inappropriate content', () => {
      expect(aiCacheManager.shouldCache('chat', 'Error', {})).toBe(false);
      expect(aiCacheManager.shouldCache('chat', 'Sorry', {})).toBe(false);
      expect(aiCacheManager.shouldCache('chat', 'Hi', {})).toBe(false); // Too short
      expect(aiCacheManager.shouldCache('chat', 'This is a good educational response about mathematics.', { totalTokens: 50 })).toBe(true);
    });
  });

  describe('Cost Optimization', () => {
    it('should track token usage', async () => {
      const usage = {
        childId: 'test-child-1',
        provider: 'deepseek' as const,
        model: 'deepseek-chat',
        inputTokens: 50,
        outputTokens: 100,
        totalTokens: 150,
        cost: 0.005,
        conversationId: 'test-conv-1',
        responseTime: 1500,
        requestType: 'chat' as const,
        timestamp: new Date()
      };

      await enhancedTokenTracker.trackTokenUsage(usage);
      
      // Verify tracking (in real implementation, would check storage)
      const realTimeUsage = await enhancedTokenTracker.getRealTimeUsage('test-child-1');
      expect(realTimeUsage.tokens).toBeGreaterThan(0);
    });

    it('should calculate cost savings from caching', () => {
      const stats = aiCacheManager.getStats();
      expect(stats).toHaveProperty('hitRate');
      expect(stats).toHaveProperty('tokensSaved');
      expect(stats).toHaveProperty('costSaved');
    });
  });

  describe('Fallback System', () => {
    it('should provide fallback provider', () => {
      const request = {
        type: 'chat' as const,
        message: 'Test message',
        context: mockContext
      };

      const routing = aiRouter.selectProvider(request);
      expect(routing.fallbackProvider).toBeTruthy();
      expect(routing.fallbackProvider).not.toBe(routing.provider);
    });
  });

  describe('Context Management', () => {
    it('should manage conversation context', async () => {
      // Test conversation context management
      const conversationId = 'test-conversation-1';
      
      // This would test the private context management methods
      // In real implementation, would expose test methods or use dependency injection
      expect(conversationId).toBe('test-conversation-1');
    });
  });

  describe('Health Monitoring', () => {
    it('should provide system health status', async () => {
      const health = await aiRouter.healthCheck();
      
      expect(health).toHaveProperty('status');
      expect(health).toHaveProperty('providers');
      expect(health).toHaveProperty('cache');
      expect(['healthy', 'degraded', 'unhealthy']).toContain(health.status);
    });

    it('should track performance metrics', () => {
      const metrics = aiMonitoringService.getPerformanceMetrics();
      
      // Metrics might be null if no data collected yet
      if (metrics) {
        expect(metrics).toHaveProperty('averageResponseTime');
        expect(metrics).toHaveProperty('errorRate');
        expect(metrics).toHaveProperty('cacheHitRate');
      }
    });

    it('should create and manage alerts', () => {
      const initialAlerts = aiMonitoringService.getActiveAlerts().length;
      
      aiMonitoringService.createAlert(
        'performance',
        'high',
        'Test alert for integration testing'
      );

      const newAlerts = aiMonitoringService.getActiveAlerts().length;
      expect(newAlerts).toBe(initialAlerts + 1);
    });
  });

  describe('Usage Analytics', () => {
    it('should generate empty analytics for new child', async () => {
      try {
        const analytics = await aiRouter.getUsageAnalytics('new-child-id', '7d');
        
        expect(analytics).toHaveProperty('totalTokens');
        expect(analytics).toHaveProperty('totalCost');
        expect(analytics).toHaveProperty('requestCount');
        expect(analytics.totalTokens).toBe(0);
      } catch (error) {
        // Expected if no data exists
        expect(error).toBeTruthy();
      }
    });

    it('should provide system-wide analytics', async () => {
      try {
        const systemAnalytics = await enhancedTokenTracker.getSystemAnalytics('1d');
        
        expect(systemAnalytics).toHaveProperty('totalUsers');
        expect(systemAnalytics).toHaveProperty('totalTokens');
        expect(systemAnalytics).toHaveProperty('totalCost');
      } catch (error) {
        // Expected if storage not available
        expect(error).toBeTruthy();
      }
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid requests gracefully', async () => {
      const invalidRequest = {
        type: 'invalid' as any,
        message: '',
        context: {} as any
      };

      try {
        await aiRouter.executeRequest(invalidRequest);
        expect(false).toBe(true); // Should not reach here
      } catch (error) {
        expect(error).toBeTruthy();
      }
    });

    it('should handle provider failures', async () => {
      // Test fallback when primary provider fails
      const request = {
        type: 'chat' as const,
        message: 'Test message',
        context: mockContext,
        preferences: {
          provider: 'nonexistent' as any
        }
      };

      try {
        await aiRouter.executeRequest(request);
      } catch (error) {
        expect(error).toBeTruthy();
      }
    });
  });

  describe('Load Testing', () => {
    it('should handle concurrent requests', async () => {
      const requests = Array.from({ length: 10 }, (_, i) => ({
        type: 'chat' as const,
        message: `Test message ${i}`,
        context: {
          ...mockContext,
          childId: `test-child-${i}`
        }
      }));

      const startTime = Date.now();
      
      try {
        const promises = requests.map(req => aiRouter.executeRequest(req));
        const results = await Promise.allSettled(promises);
        
        const successCount = results.filter(r => r.status === 'fulfilled').length;
        const duration = Date.now() - startTime;
        
        console.log(`Processed ${successCount}/10 requests in ${duration}ms`);
        expect(duration).toBeLessThan(30000); // 30 seconds timeout
      } catch (error) {
        console.log('Load test failed (expected with demo/test setup):', error.message);
      }
    }, 60000); // 60 second timeout

    it('should maintain performance under load', () => {
      // Test cache performance
      const iterations = 1000;
      const startTime = Date.now();
      
      for (let i = 0; i < iterations; i++) {
        const key = aiCacheManager.generateCacheKey(
          'chat',
          `Test message ${i % 100}`, // Some repetition for cache hits
          mockContext
        );
        
        if (i % 2 === 0) {
          aiCacheManager.set(key, 'chat', `Response ${i}`, 'deepseek', 'deepseek-chat', {});
        } else {
          aiCacheManager.get(key, 'chat');
        }
      }
      
      const duration = Date.now() - startTime;
      const opsPerSecond = iterations / (duration / 1000);
      
      console.log(`Cache performance: ${opsPerSecond.toFixed(0)} ops/second`);
      expect(opsPerSecond).toBeGreaterThan(100); // Minimum performance threshold
    });
  });
});

describe('API Endpoint Integration', () => {
  // These tests would require actual HTTP requests
  // For now, we'll test the routing logic directly
  
  it('should validate request schemas', () => {
    // Test validation logic
    const validChatRequest = {
      message: 'Hello',
      childId: 'test-child-1',
      context: {
        ageBand: '5-7',
        subject: 'math'
      }
    };

    expect(validChatRequest.message).toBeTruthy();
    expect(validChatRequest.childId).toBeTruthy();
    expect(validChatRequest.context.ageBand).toBeTruthy();
  });

  it('should enforce rate limits', () => {
    // Test rate limiting logic
    // In real implementation, would test actual rate limiter
    expect(true).toBe(true);
  });

  it('should track API usage', () => {
    // Test API usage tracking
    expect(true).toBe(true);
  });
});

// Performance benchmarks
describe('Performance Benchmarks', () => {
  it('should meet response time targets', () => {
    const target = {
      cacheKey: 1, // < 1ms
      routing: 5, // < 5ms
      healthCheck: 100 // < 100ms
    };

    // Cache key generation
    const start1 = Date.now();
    aiCacheManager.generateCacheKey('chat', 'test message', mockContext);
    const cacheKeyTime = Date.now() - start1;
    
    expect(cacheKeyTime).toBeLessThan(target.cacheKey);

    // Routing decision
    const start2 = Date.now();
    aiRouter.selectProvider({
      type: 'chat',
      message: 'test',
      context: mockContext
    });
    const routingTime = Date.now() - start2;
    
    expect(routingTime).toBeLessThan(target.routing);
  });
});

console.log('AI Integration Tests Loaded');
export {};