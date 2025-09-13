import { describe, it, expect, beforeEach, vi } from 'vitest';
import { authenticatedFetch, createTestChild, PERFORMANCE_EXPECTATIONS } from './setup';

describe('🧠 Core BKT/EMA Mastery Computation Engine', () => {
  let testChild: any;
  
  beforeEach(async () => {
    // Create test child for each test
    testChild = await createTestChild();
  });

  describe('🔢 BKT Parameter Validation', () => {
    it('should use correct BKT parameters for educational contexts', async () => {
      const response = await authenticatedFetch('/api/mastery/config');
      expect(response.ok).toBe(true);
      
      const config = await response.json();
      expect(config.BKT_PARAMS).toEqual({
        P_INIT: 0.1,      // Prior probability of knowing
        P_TRANSIT: 0.3,   // Learning transition probability
        P_SLIP: 0.1,      // Slip probability (know but wrong)
        P_GUESS: 0.25     // Guess probability (don't know but right)
      });
    });

    it('should apply forgetting curve decay correctly', async () => {
      const evidence = {
        childId: testChild.id,
        activityId: 'test-activity-1',
        conceptIds: ['math-addition-basic'],
        timeSpent: 300,
        errorRate: 0.1,
        hintsUsed: 1,
        retryCount: 0,
        engagementLevel: 'high',
        completionQuality: 0.9,
        mode: 'digital',
        adaptedDifficulty: 2
      };

      // Submit initial evidence
      const initialResponse = await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(evidence)
      });
      expect(initialResponse.ok).toBe(true);

      // Check mastery state immediately
      const masteryResponse1 = await authenticatedFetch(`/api/mastery/${testChild.id}`);
      const mastery1 = await masteryResponse1.json();
      const initialScore = mastery1.concepts.find((c: any) => c.conceptId === 'math-addition-basic')?.currentScore;

      // Wait and check again (should show decay)
      await new Promise(resolve => setTimeout(resolve, 100));
      const masteryResponse2 = await authenticatedFetch(`/api/mastery/${testChild.id}`);
      const mastery2 = await masteryResponse2.json();
      const decayedScore = mastery2.concepts.find((c: any) => c.conceptId === 'math-addition-basic')?.currentScore;

      // Score should either stay same (if short time) or decay slightly
      expect(decayedScore).toBeLessThanOrEqual(initialScore);
    });
  });

  describe('📈 Real-time Mastery Updates', () => {
    it('should update mastery scores based on performance evidence', async () => {
      const startTime = performance.now();
      
      const evidence = {
        childId: testChild.id,
        activityId: 'test-activity-math',
        conceptIds: ['math-addition-basic', 'math-counting'],
        timeSpent: 240,
        errorRate: 0.2,
        hintsUsed: 2,
        retryCount: 1,
        engagementLevel: 'medium',
        completionQuality: 0.7,
        emotionalState: 'focused',
        mode: 'screen-free',
        adaptedDifficulty: 3,
        parentRating: 4
      };

      const response = await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(evidence)
      });

      const endTime = performance.now();
      const responseTime = endTime - startTime;

      expect(response.ok).toBe(true);
      expect(responseTime).toBeLessThan(PERFORMANCE_EXPECTATIONS.API_RESPONSE_TIME_MS);

      const result = await response.json();
      expect(result.masteryUpdates).toHaveLength(2); // Two concepts updated
      
      result.masteryUpdates.forEach((update: any) => {
        expect(update.conceptId).toBeDefined();
        expect(update.oldScore).toBeTypeOf('number');
        expect(update.newScore).toBeTypeOf('number');
        expect(update.newScore).toBeGreaterThanOrEqual(0);
        expect(update.newScore).toBeLessThanOrEqual(1);
      });
    });

    it('should handle multi-factor evidence analysis correctly', async () => {
      const highQualityEvidence = {
        childId: testChild.id,
        activityId: 'test-activity-science',
        conceptIds: ['science-plants-basic'],
        timeSpent: 180,
        errorRate: 0.05,
        hintsUsed: 0,
        retryCount: 0,
        engagementLevel: 'high',
        completionQuality: 0.95,
        emotionalState: 'happy',
        mode: 'digital',
        adaptedDifficulty: 4,
        parentRating: 5
      };

      const lowQualityEvidence = {
        childId: testChild.id,
        activityId: 'test-activity-science-2',
        conceptIds: ['science-plants-basic'],
        timeSpent: 600, // Took too long
        errorRate: 0.4,
        hintsUsed: 5,
        retryCount: 3,
        engagementLevel: 'low',
        completionQuality: 0.5,
        emotionalState: 'frustrated',
        mode: 'digital',
        adaptedDifficulty: 4,
        parentRating: 2
      };

      // Submit high quality evidence first
      const highResponse = await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(highQualityEvidence)
      });
      expect(highResponse.ok).toBe(true);
      const highResult = await highResponse.json();

      // Submit low quality evidence
      const lowResponse = await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(lowQualityEvidence)
      });
      expect(lowResponse.ok).toBe(true);
      const lowResult = await lowResponse.json();

      // High quality evidence should lead to bigger mastery increase
      expect(highResult.masteryUpdates[0].evidenceQuality).toBeGreaterThan(
        lowResult.masteryUpdates[0].evidenceQuality
      );
    });
  });

  describe('📅 Spaced Repetition Scheduling', () => {
    it('should calculate due dates for spaced repetition', async () => {
      const evidence = {
        childId: testChild.id,
        activityId: 'test-activity-reading',
        conceptIds: ['reading-phonics-basic'],
        timeSpent: 200,
        errorRate: 0.15,
        hintsUsed: 1,
        retryCount: 0,
        engagementLevel: 'high',
        completionQuality: 0.85,
        mode: 'digital',
        adaptedDifficulty: 2
      };

      const response = await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(evidence)
      });
      expect(response.ok).toBe(true);

      const result = await response.json();
      expect(result.masteryUpdates[0].dueAt).toBeDefined();
      
      const dueDate = new Date(result.masteryUpdates[0].dueAt);
      const now = new Date();
      expect(dueDate).toBeGreaterThan(now); // Should be in the future
    });

    it('should identify overdue concepts for review', async () => {
      const response = await authenticatedFetch(`/api/mastery/${testChild.id}/overdue`);
      expect(response.ok).toBe(true);

      const overdueData = await response.json();
      expect(Array.isArray(overdueData.concepts)).toBe(true);
      
      overdueData.concepts.forEach((concept: any) => {
        expect(concept.masteryLevel).toBe('overdue');
        expect(concept.dueAt).toBeDefined();
        expect(new Date(concept.dueAt)).toBeLessThan(new Date());
      });
    });
  });

  describe('🎯 Mastery Level Classification', () => {
    it('should correctly classify mastery levels', async () => {
      const response = await authenticatedFetch(`/api/mastery/${testChild.id}`);
      expect(response.ok).toBe(true);

      const masteryData = await response.json();
      expect(masteryData.concepts).toBeDefined();
      
      masteryData.concepts.forEach((concept: any) => {
        expect(['learning', 'practicing', 'mastered', 'overdue']).toContain(concept.masteryLevel);
        
        if (concept.masteryLevel === 'mastered') {
          expect(concept.currentScore).toBeGreaterThanOrEqual(0.8);
        } else if (concept.masteryLevel === 'learning') {
          expect(concept.currentScore).toBeLessThan(0.6);
        }
      });
    });

    it('should track learning trends correctly', async () => {
      const response = await authenticatedFetch(`/api/mastery/${testChild.id}/trends`);
      expect(response.ok).toBe(true);

      const trendsData = await response.json();
      expect(trendsData.trends).toBeDefined();
      
      trendsData.trends.forEach((trend: any) => {
        expect(['improving', 'stable', 'declining']).toContain(trend.trend);
        expect(trend.conceptId).toBeDefined();
        expect(trend.trendStrength).toBeTypeOf('number');
      });
    });
  });

  describe('⚡ Performance Validation', () => {
    it('should handle batch mastery updates efficiently', async () => {
      const batchEvidence = Array.from({ length: 10 }, (_, i) => ({
        childId: testChild.id,
        activityId: `test-batch-activity-${i}`,
        conceptIds: [`math-concept-${i % 5}`], // 5 different concepts
        timeSpent: 180 + (i * 10),
        errorRate: 0.1 + (i * 0.02),
        hintsUsed: i % 3,
        retryCount: Math.floor(i / 5),
        engagementLevel: ['low', 'medium', 'high'][i % 3] as any,
        completionQuality: 0.7 + (i * 0.02),
        mode: 'digital' as any,
        adaptedDifficulty: 1 + (i % 4)
      }));

      const startTime = performance.now();
      
      const response = await authenticatedFetch('/api/mastery/evidence/batch', {
        method: 'POST',
        body: JSON.stringify({ evidence: batchEvidence })
      });

      const endTime = performance.now();
      const responseTime = endTime - startTime;

      expect(response.ok).toBe(true);
      expect(responseTime).toBeLessThan(PERFORMANCE_EXPECTATIONS.MAX_COMPUTATION_TIME_MS);

      const result = await response.json();
      expect(result.totalUpdates).toBeGreaterThan(0);
      expect(result.processedEvidence).toBe(10);
    });
  });

  describe('🌍 Worldschooling-Specific Patterns', () => {
    it('should handle irregular learning schedules', async () => {
      // Simulate worldschooling family with irregular schedule
      const irregularEvidence = [
        {
          childId: testChild.id,
          activityId: 'travel-day-1',
          conceptIds: ['geography-continents'],
          timeSpent: 45, // Short session during travel
          errorRate: 0.3,
          hintsUsed: 0,
          retryCount: 0,
          engagementLevel: 'low', // Tired from travel
          completionQuality: 0.6,
          mode: 'screen-free',
          adaptedDifficulty: 2
        },
        {
          childId: testChild.id,
          activityId: 'exploration-day',
          conceptIds: ['geography-continents'],
          timeSpent: 300, // Long immersive session
          errorRate: 0.05,
          hintsUsed: 0,
          retryCount: 0,
          engagementLevel: 'high', // Real-world connection
          completionQuality: 0.95,
          mode: 'screen-free',
          adaptedDifficulty: 3
        }
      ];

      for (const evidence of irregularEvidence) {
        const response = await authenticatedFetch('/api/mastery/evidence', {
          method: 'POST',
          body: JSON.stringify(evidence)
        });
        expect(response.ok).toBe(true);
      }

      // Check that mastery system adapts to irregular patterns
      const masteryResponse = await authenticatedFetch(`/api/mastery/${testChild.id}/patterns`);
      expect(masteryResponse.ok).toBe(true);

      const patterns = await masteryResponse.json();
      expect(patterns.learningPatterns.consistencyScore).toBeDefined();
      expect(patterns.adaptiveFactors.irregularScheduleAdjustment).toBeDefined();
    });
  });
});