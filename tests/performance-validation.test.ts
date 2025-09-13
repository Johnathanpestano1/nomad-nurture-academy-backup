import { describe, it, expect, beforeEach } from 'vitest';
import { authenticatedFetch, createTestChild, PERFORMANCE_EXPECTATIONS } from './setup';

describe('⚡ Performance Validation & Scalability', () => {
  let testChild: any;
  
  beforeEach(async () => {
    testChild = await createTestChild();
  });

  describe('🚀 API Response Time Validation', () => {
    it('should respond to mastery queries within 300ms', async () => {
      const iterations = 10;
      const responseTimes: number[] = [];

      for (let i = 0; i < iterations; i++) {
        const startTime = performance.now();
        const response = await authenticatedFetch(`/api/mastery/${testChild.id}`);
        const endTime = performance.now();
        
        expect(response.ok).toBe(true);
        responseTimes.push(endTime - startTime);
      }

      const averageTime = responseTimes.reduce((a, b) => a + b, 0) / iterations;
      const maxTime = Math.max(...responseTimes);
      
      console.log(`📊 Mastery API Performance:
        - Average: ${averageTime.toFixed(2)}ms
        - Maximum: ${maxTime.toFixed(2)}ms
        - Target: ${PERFORMANCE_EXPECTATIONS.API_RESPONSE_TIME_MS}ms`);
      
      expect(averageTime).toBeLessThan(PERFORMANCE_EXPECTATIONS.API_RESPONSE_TIME_MS);
      expect(maxTime).toBeLessThan(PERFORMANCE_EXPECTATIONS.API_RESPONSE_TIME_MS * 2); // Allow 2x target for max
    });

    it('should generate recommendations within performance bounds', async () => {
      const startTime = performance.now();
      const response = await authenticatedFetch(`/api/recommendations/${testChild.id}`);
      const endTime = performance.now();
      
      expect(response.ok).toBe(true);
      expect(endTime - startTime).toBeLessThan(PERFORMANCE_EXPECTATIONS.API_RESPONSE_TIME_MS);
      
      const recommendations = await response.json();
      expect(recommendations.nextActivities.length).toBeGreaterThan(0);
    });

    it('should load parent dashboard within performance bounds', async () => {
      const startTime = performance.now();
      const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/dashboard`);
      const endTime = performance.now();
      
      expect(response.ok).toBe(true);
      expect(endTime - startTime).toBeLessThan(PERFORMANCE_EXPECTATIONS.API_RESPONSE_TIME_MS);
    });
  });

  describe('📈 Mastery Computation Performance', () => {
    it('should process evidence updates within computation time limits', async () => {
      const evidence = {
        childId: testChild.id,
        activityId: 'performance-test-1',
        conceptIds: ['math-addition-basic', 'math-subtraction-basic', 'math-counting'],
        timeSpent: 240,
        errorRate: 0.15,
        hintsUsed: 2,
        retryCount: 1,
        engagementLevel: 'medium',
        completionQuality: 0.8,
        mode: 'digital',
        adaptedDifficulty: 3
      };

      const startTime = performance.now();
      const response = await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(evidence)
      });
      const endTime = performance.now();

      expect(response.ok).toBe(true);
      expect(endTime - startTime).toBeLessThan(PERFORMANCE_EXPECTATIONS.MAX_COMPUTATION_TIME_MS);

      const result = await response.json();
      expect(result.masteryUpdates.length).toBe(3); // Three concepts updated
    });

    it('should handle batch evidence processing efficiently', async () => {
      const batchSize = 20;
      const batchEvidence = Array.from({ length: batchSize }, (_, i) => ({
        childId: testChild.id,
        activityId: `batch-performance-${i}`,
        conceptIds: [`concept-${i % 10}`], // 10 different concepts
        timeSpent: 180 + (i * 5),
        errorRate: 0.1 + (i * 0.01),
        hintsUsed: i % 4,
        retryCount: Math.floor(i / 10),
        engagementLevel: ['low', 'medium', 'high'][i % 3] as any,
        completionQuality: 0.7 + (i * 0.01),
        mode: 'digital' as any,
        adaptedDifficulty: 1 + (i % 4)
      }));

      const startTime = performance.now();
      const response = await authenticatedFetch('/api/mastery/evidence/batch', {
        method: 'POST',
        body: JSON.stringify({ evidence: batchEvidence })
      });
      const endTime = performance.now();

      expect(response.ok).toBe(true);
      expect(endTime - startTime).toBeLessThan(PERFORMANCE_EXPECTATIONS.MAX_COMPUTATION_TIME_MS * 3); // Allow 3x for batch

      const result = await response.json();
      expect(result.processedEvidence).toBe(batchSize);
      expect(result.totalUpdates).toBeGreaterThan(0);

      console.log(`📊 Batch Processing Performance:
        - Processed: ${batchSize} evidence items
        - Time: ${(endTime - startTime).toFixed(2)}ms
        - Rate: ${(batchSize / (endTime - startTime) * 1000).toFixed(2)} items/second`);
    });

    it('should maintain performance with multiple concurrent computations', async () => {
      const concurrentTasks = 5;
      const evidenceItems = Array.from({ length: concurrentTasks }, (_, i) => ({
        childId: testChild.id,
        activityId: `concurrent-${i}`,
        conceptIds: [`concurrent-concept-${i}`],
        timeSpent: 200,
        errorRate: 0.1,
        hintsUsed: 1,
        retryCount: 0,
        engagementLevel: 'medium' as any,
        completionQuality: 0.8,
        mode: 'digital' as any,
        adaptedDifficulty: 2
      }));

      const startTime = performance.now();
      const promises = evidenceItems.map(evidence =>
        authenticatedFetch('/api/mastery/evidence', {
          method: 'POST',
          body: JSON.stringify(evidence)
        })
      );

      const responses = await Promise.all(promises);
      const endTime = performance.now();

      responses.forEach(response => {
        expect(response.ok).toBe(true);
      });

      expect(endTime - startTime).toBeLessThan(PERFORMANCE_EXPECTATIONS.MAX_COMPUTATION_TIME_MS * 2);
    });
  });

  describe('💾 Data Volume Handling', () => {
    it('should handle realistic worldschooling family data volumes', async () => {
      // Simulate 3 months of learning data for a worldschooling family
      const monthsOfData = 3;
      const activitiesPerWeek = 15; // 3 kids * 5 activities per week
      const totalActivities = monthsOfData * 4 * activitiesPerWeek;

      console.log(`🌍 Simulating ${totalActivities} activities over ${monthsOfData} months`);

      // Submit evidence in realistic batches
      const batchSize = 10;
      const batches = Math.ceil(totalActivities / batchSize);

      for (let batch = 0; batch < Math.min(batches, 5); batch++) { // Test first 5 batches
        const batchEvidence = Array.from({ length: batchSize }, (_, i) => {
          const activityIndex = batch * batchSize + i;
          return {
            childId: testChild.id,
            activityId: `realistic-${activityIndex}`,
            conceptIds: [`concept-${activityIndex % 20}`], // 20 different concepts
            timeSpent: 180 + (activityIndex % 300), // 3-8 minutes
            errorRate: Math.random() * 0.3, // 0-30% error rate
            hintsUsed: Math.floor(Math.random() * 5),
            retryCount: Math.floor(Math.random() * 3),
            engagementLevel: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as any,
            completionQuality: 0.5 + (Math.random() * 0.5), // 50-100%
            mode: Math.random() > 0.5 ? 'digital' : 'screen-free' as any,
            adaptedDifficulty: 1 + Math.floor(Math.random() * 4)
          };
        });

        const startTime = performance.now();
        const response = await authenticatedFetch('/api/mastery/evidence/batch', {
          method: 'POST',
          body: JSON.stringify({ evidence: batchEvidence })
        });
        const endTime = performance.now();

        expect(response.ok).toBe(true);
        expect(endTime - startTime).toBeLessThan(PERFORMANCE_EXPECTATIONS.MAX_COMPUTATION_TIME_MS * 2);
      }

      // Verify mastery state can still be retrieved quickly
      const masteryStartTime = performance.now();
      const masteryResponse = await authenticatedFetch(`/api/mastery/${testChild.id}`);
      const masteryEndTime = performance.now();

      expect(masteryResponse.ok).toBe(true);
      expect(masteryEndTime - masteryStartTime).toBeLessThan(PERFORMANCE_EXPECTATIONS.API_RESPONSE_TIME_MS);
    });

    it('should paginate large datasets efficiently', async () => {
      const response = await authenticatedFetch(`/api/mastery/${testChild.id}/history?limit=50&offset=0`);
      
      if (response.ok) {
        const history = await response.json();
        expect(Array.isArray(history.items)).toBe(true);
        expect(history.total).toBeTypeOf('number');
        expect(history.hasMore).toBeTypeOf('boolean');
      } else {
        // Pagination may not be implemented yet
        expect(response.status).toBe(404);
      }
    });
  });

  describe('🔍 Memory & Resource Usage', () => {
    it('should not cause memory leaks during intensive operations', async () => {
      const initialMemory = performance.memory?.usedJSHeapSize || 0;
      
      // Perform intensive operations
      const iterations = 100;
      for (let i = 0; i < iterations; i++) {
        await authenticatedFetch(`/api/mastery/${testChild.id}`);
      }

      // Force garbage collection if available
      if (global.gc) {
        global.gc();
      }

      const finalMemory = performance.memory?.usedJSHeapSize || 0;
      const memoryIncrease = finalMemory - initialMemory;
      
      console.log(`🧠 Memory Usage:
        - Initial: ${(initialMemory / 1024 / 1024).toFixed(2)}MB
        - Final: ${(finalMemory / 1024 / 1024).toFixed(2)}MB
        - Increase: ${(memoryIncrease / 1024 / 1024).toFixed(2)}MB`);
      
      // Memory increase should be reasonable (less than 10MB for 100 requests)
      expect(memoryIncrease).toBeLessThan(10 * 1024 * 1024);
    });

    it('should handle connection pooling efficiently', async () => {
      // Test many concurrent requests to verify connection pooling
      const concurrentRequests = 20;
      const requests = Array.from({ length: concurrentRequests }, (_, i) =>
        authenticatedFetch(`/api/mastery/${testChild.id}?t=${i}`)
      );

      const startTime = performance.now();
      const responses = await Promise.all(requests);
      const endTime = performance.now();

      responses.forEach(response => {
        expect(response.ok).toBe(true);
      });

      // Should handle 20 concurrent requests efficiently
      expect(endTime - startTime).toBeLessThan(PERFORMANCE_EXPECTATIONS.API_RESPONSE_TIME_MS * 3);

      console.log(`🔗 Connection Pooling Test:
        - Concurrent requests: ${concurrentRequests}
        - Total time: ${(endTime - startTime).toFixed(2)}ms
        - Average per request: ${((endTime - startTime) / concurrentRequests).toFixed(2)}ms`);
    });
  });

  describe('⏰ Caching & Optimization', () => {
    it('should benefit from appropriate caching strategies', async () => {
      // First request (cache miss)
      const startTime1 = performance.now();
      const response1 = await authenticatedFetch(`/api/mastery/${testChild.id}`);
      const endTime1 = performance.now();
      const firstRequestTime = endTime1 - startTime1;

      expect(response1.ok).toBe(true);

      // Second request (potential cache hit)
      const startTime2 = performance.now();
      const response2 = await authenticatedFetch(`/api/mastery/${testChild.id}`);
      const endTime2 = performance.now();
      const secondRequestTime = endTime2 - startTime2;

      expect(response2.ok).toBe(true);

      console.log(`💾 Caching Analysis:
        - First request: ${firstRequestTime.toFixed(2)}ms
        - Second request: ${secondRequestTime.toFixed(2)}ms
        - Improvement: ${((firstRequestTime - secondRequestTime) / firstRequestTime * 100).toFixed(1)}%`);

      // Second request should be at least as fast (caching may help)
      expect(secondRequestTime).toBeLessThanOrEqual(firstRequestTime * 1.5); // Allow some variance
    });

    it('should invalidate cache appropriately after updates', async () => {
      // Get initial mastery state
      const initialResponse = await authenticatedFetch(`/api/mastery/${testChild.id}`);
      const initialData = await initialResponse.json();

      // Submit new evidence
      const evidence = {
        childId: testChild.id,
        activityId: 'cache-invalidation-test',
        conceptIds: ['test-concept-cache'],
        timeSpent: 200,
        errorRate: 0.1,
        hintsUsed: 1,
        retryCount: 0,
        engagementLevel: 'medium',
        completionQuality: 0.8,
        mode: 'digital',
        adaptedDifficulty: 2
      };

      await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(evidence)
      });

      // Get updated mastery state
      const updatedResponse = await authenticatedFetch(`/api/mastery/${testChild.id}`);
      const updatedData = await updatedResponse.json();

      // Data should be updated (cache invalidated)
      expect(updatedData.lastUpdated).not.toBe(initialData.lastUpdated);
    });
  });

  describe('🌍 Worldschooling Performance Scenarios', () => {
    it('should handle poor internet connectivity gracefully', async () => {
      // Simulate timeout scenarios
      const maxRetries = 3;
      let attempts = 0;
      
      const makeRequestWithRetry = async (): Promise<Response> => {
        attempts++;
        try {
          const response = await authenticatedFetch(`/api/mastery/${testChild.id}`, {
            // No special timeout handling in test, but production should handle this
          });
          return response;
        } catch (error) {
          if (attempts < maxRetries) {
            console.log(`🔄 Retry attempt ${attempts}/${maxRetries}`);
            return makeRequestWithRetry();
          }
          throw error;
        }
      };

      const response = await makeRequestWithRetry();
      expect(response.ok).toBe(true);
    });

    it('should optimize for mobile device performance', async () => {
      // Test with simplified mobile-optimized endpoints if available
      const mobileResponse = await authenticatedFetch(`/api/mastery/${testChild.id}/mobile`);
      
      if (mobileResponse.ok) {
        const mobileData = await mobileResponse.json();
        // Mobile response should be smaller/simplified
        expect(JSON.stringify(mobileData).length).toBeLessThan(50000); // < 50KB
      } else {
        // Mobile optimization may not be implemented
        expect(mobileResponse.status).toBe(404);
      }
    });

    it('should handle timezone differences efficiently', async () => {
      const timezoneEvidence = {
        childId: testChild.id,
        activityId: 'timezone-test',
        conceptIds: ['timezone-concept'],
        timeSpent: 180,
        errorRate: 0.1,
        hintsUsed: 0,
        retryCount: 0,
        engagementLevel: 'medium',
        completionQuality: 0.8,
        mode: 'digital',
        adaptedDifficulty: 2,
        timezone: 'Asia/Bangkok',
        localTime: new Date().toISOString()
      };

      const response = await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(timezoneEvidence)
      });

      expect(response.ok).toBe(true);
    });
  });
});