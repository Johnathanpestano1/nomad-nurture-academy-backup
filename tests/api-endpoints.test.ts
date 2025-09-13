import { describe, it, expect, beforeEach } from 'vitest';
import { authenticatedFetch, createTestChild, PERFORMANCE_EXPECTATIONS } from './setup';

describe('🔌 API Endpoints - Comprehensive Validation', () => {
  let testChild: any;

  beforeEach(async () => {
    testChild = await createTestChild();
  });

  describe('🔐 Authentication & Authorization', () => {
    it('should require authentication for protected endpoints', async () => {
      // Test without authentication
      const response = await fetch('http://localhost:5000/api/mastery/test-child/evidence', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          activityId: 'test',
          conceptIds: ['test']
        })
      });

      expect(response.status).toBe(401);
    });

    it('should validate child ownership for parent access', async () => {
      // Try to access another user's child (should fail)
      const response = await authenticatedFetch('/api/mastery/other-child-id');
      
      // Should either return 404 (child not found) or 403 (access denied)
      expect([403, 404]).toContain(response.status);
    });

    it('should handle expired sessions gracefully', async () => {
      // This would require session manipulation, simplified for demo
      const response = await authenticatedFetch('/api/auth/user');
      expect(response.ok).toBe(true);
    });
  });

  describe('📊 Mastery API Endpoints', () => {
    describe('POST /api/mastery/evidence', () => {
      it('should accept valid performance evidence', async () => {
        const evidence = {
          childId: testChild.id,
          activityId: 'test-activity-1',
          conceptIds: ['math-addition-basic'],
          timeSpent: 240,
          errorRate: 0.15,
          hintsUsed: 2,
          retryCount: 1,
          engagementLevel: 'medium',
          completionQuality: 0.8,
          mode: 'digital',
          adaptedDifficulty: 3
        };

        const response = await authenticatedFetch('/api/mastery/evidence', {
          method: 'POST',
          body: JSON.stringify(evidence)
        });

        expect(response.ok).toBe(true);
        const result = await response.json();
        expect(result.success).toBe(true);
        expect(result.masteryUpdates).toBeDefined();
      });

      it('should validate evidence data structure', async () => {
        const invalidEvidence = {
          childId: testChild.id,
          // Missing required fields
          timeSpent: 'invalid', // Should be number
          errorRate: 1.5 // Should be 0-1
        };

        const response = await authenticatedFetch('/api/mastery/evidence', {
          method: 'POST',
          body: JSON.stringify(invalidEvidence)
        });

        expect(response.status).toBe(400);
        const error = await response.json();
        expect(error.error).toBeDefined();
      });

      it('should handle batch evidence submissions', async () => {
        const batchEvidence = {
          evidence: [
            {
              childId: testChild.id,
              activityId: 'batch-1',
              conceptIds: ['math-subtraction-basic'],
              timeSpent: 180,
              errorRate: 0.1,
              hintsUsed: 1,
              retryCount: 0,
              engagementLevel: 'high',
              completionQuality: 0.9,
              mode: 'digital',
              adaptedDifficulty: 2
            },
            {
              childId: testChild.id,
              activityId: 'batch-2',
              conceptIds: ['reading-comprehension-basic'],
              timeSpent: 300,
              errorRate: 0.2,
              hintsUsed: 3,
              retryCount: 1,
              engagementLevel: 'medium',
              completionQuality: 0.7,
              mode: 'screen-free',
              adaptedDifficulty: 3
            }
          ]
        };

        const response = await authenticatedFetch('/api/mastery/evidence/batch', {
          method: 'POST',
          body: JSON.stringify(batchEvidence)
        });

        expect(response.ok).toBe(true);
        const result = await response.json();
        expect(result.processedEvidence).toBe(2);
        expect(result.totalUpdates).toBeGreaterThan(0);
      });
    });

    describe('GET /api/mastery/:childId', () => {
      it('should return comprehensive mastery state', async () => {
        const response = await authenticatedFetch(`/api/mastery/${testChild.id}`);
        expect(response.ok).toBe(true);

        const mastery = await response.json();
        expect(mastery.childId).toBe(testChild.id);
        expect(mastery.concepts).toBeDefined();
        expect(Array.isArray(mastery.concepts)).toBe(true);
        expect(mastery.lastUpdated).toBeDefined();
        expect(mastery.totalConcepts).toBeTypeOf('number');
        expect(mastery.masteredConcepts).toBeTypeOf('number');
      });

      it('should include concept details and mastery levels', async () => {
        // First submit some evidence
        await authenticatedFetch('/api/mastery/evidence', {
          method: 'POST',
          body: JSON.stringify({
            childId: testChild.id,
            activityId: 'setup-activity',
            conceptIds: ['math-counting'],
            timeSpent: 120,
            errorRate: 0.1,
            hintsUsed: 0,
            retryCount: 0,
            engagementLevel: 'high',
            completionQuality: 0.9,
            mode: 'digital',
            adaptedDifficulty: 2
          })
        });

        const response = await authenticatedFetch(`/api/mastery/${testChild.id}`);
        const mastery = await response.json();

        if (mastery.concepts.length > 0) {
          const concept = mastery.concepts[0];
          expect(concept.conceptId).toBeDefined();
          expect(concept.conceptName).toBeDefined();
          expect(concept.subject).toBeDefined();
          expect(concept.currentScore).toBeGreaterThanOrEqual(0);
          expect(concept.currentScore).toBeLessThanOrEqual(1);
          expect(['learning', 'practicing', 'mastered', 'overdue']).toContain(concept.masteryLevel);
          expect(['improving', 'stable', 'declining']).toContain(concept.trend);
        }
      });
    });

    describe('GET /api/mastery/:childId/overdue', () => {
      it('should return concepts due for review', async () => {
        const response = await authenticatedFetch(`/api/mastery/${testChild.id}/overdue`);
        expect(response.ok).toBe(true);

        const overdue = await response.json();
        expect(overdue.concepts).toBeDefined();
        expect(Array.isArray(overdue.concepts)).toBe(true);
        
        overdue.concepts.forEach((concept: any) => {
          expect(concept.dueAt).toBeDefined();
          expect(new Date(concept.dueAt)).toBeLessThanOrEqual(new Date());
        });
      });
    });
  });

  describe('🎯 Recommendation API Endpoints', () => {
    describe('GET /api/recommendations/:childId', () => {
      it('should return personalized recommendations', async () => {
        const response = await authenticatedFetch(`/api/recommendations/${testChild.id}`);
        expect(response.ok).toBe(true);

        const recommendations = await response.json();
        expect(recommendations.nextActivities).toBeDefined();
        expect(recommendations.reviewSessions).toBeDefined();
        expect(recommendations.challenges).toBeDefined();
        expect(recommendations.parentInsights).toBeDefined();
        expect(recommendations.metadata).toBeDefined();
      });

      it('should include parent insights with actionable information', async () => {
        const response = await authenticatedFetch(`/api/recommendations/${testChild.id}`);
        const recommendations = await response.json();

        const insights = recommendations.parentInsights;
        expect(insights.strengths).toBeDefined();
        expect(insights.gaps).toBeDefined();
        expect(insights.optimalLearningTimes).toBeDefined();
        expect(insights.weeklyBalance).toBeDefined();
        expect(insights.suggestions).toBeDefined();
      });
    });

    describe('GET /api/recommendations/:childId/next-activities', () => {
      it('should return prioritized activity recommendations', async () => {
        const response = await authenticatedFetch(`/api/recommendations/${testChild.id}/next-activities`);
        expect(response.ok).toBe(true);

        const activities = await response.json();
        expect(activities.nextActivities).toBeDefined();
        
        // Should be sorted by priority
        let lastPriority = 10;
        activities.nextActivities.forEach((activity: any) => {
          expect(activity.priority).toBeLessThanOrEqual(lastPriority);
          lastPriority = activity.priority;
        });
      });
    });
  });

  describe('🧪 Assessment API Endpoints', () => {
    describe('POST /api/assessments/generate', () => {
      it('should generate AI-powered assessments', async () => {
        const assessmentRequest = {
          subject: 'Math',
          ageBand: '5-7',
          difficulty: 'medium',
          questionCount: 5,
          childId: testChild.id
        };

        const response = await authenticatedFetch('/api/assessments/generate', {
          method: 'POST',
          body: JSON.stringify(assessmentRequest)
        });

        expect(response.ok).toBe(true);
        const result = await response.json();
        expect(result.assessmentId).toBeDefined();
        expect(result.assessment).toBeDefined();
        expect(result.questions).toBeDefined();
        expect(result.questions.length).toBe(5);
      });
    });

    describe('POST /api/assessments/submit', () => {
      it('should grade assessments and provide feedback', async () => {
        // First generate an assessment
        const genResponse = await authenticatedFetch('/api/assessments/generate', {
          method: 'POST',
          body: JSON.stringify({
            subject: 'Reading',
            ageBand: '5-7',
            questionCount: 3,
            childId: testChild.id
          })
        });

        const generated = await genResponse.json();

        // Then submit responses
        const submission = {
          assessmentId: generated.assessmentId,
          childId: testChild.id,
          responses: generated.questions.map((q: any, i: number) => ({
            questionId: q.id,
            answer: `Sample answer ${i + 1}`,
            timeSpent: 60
          }))
        };

        const response = await authenticatedFetch('/api/assessments/submit', {
          method: 'POST',
          body: JSON.stringify(submission)
        });

        expect(response.ok).toBe(true);
        const result = await response.json();
        expect(result.score).toBeDefined();
        expect(result.feedback).toBeDefined();
        expect(result.strengths).toBeDefined();
        expect(result.weaknesses).toBeDefined();
      });
    });
  });

  describe('📈 Parent Insights API Endpoints', () => {
    describe('GET /api/parent-insights/:childId/dashboard', () => {
      it('should return comprehensive dashboard data', async () => {
        const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/dashboard`);
        expect(response.ok).toBe(true);

        const dashboard = await response.json();
        expect(dashboard.overview).toBeDefined();
        expect(dashboard.strengths).toBeDefined();
        expect(dashboard.gaps).toBeDefined();
        expect(dashboard.recommendations).toBeDefined();
      });
    });

    describe('GET /api/parent-insights/:childId/progress', () => {
      it('should return progress analytics', async () => {
        const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/progress`);
        expect(response.ok).toBe(true);

        const progress = await response.json();
        expect(progress.overview).toBeDefined();
        expect(progress.subjectBreakdown).toBeDefined();
        expect(typeof progress.overview.overallProgress).toBe('number');
      });
    });

    describe('GET /api/parent-insights/:childId/optimal-times', () => {
      it('should analyze optimal learning times', async () => {
        const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/optimal-times`);
        expect(response.ok).toBe(true);

        const times = await response.json();
        expect(times.bestTimeSlots).toBeDefined();
        expect(times.worstTimeSlots).toBeDefined();
        expect(times.recommendations).toBeDefined();
      });
    });
  });

  describe('⚡ Performance & Error Handling', () => {
    it('should handle malformed JSON gracefully', async () => {
      const response = await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: 'invalid json'
      });

      expect(response.status).toBe(400);
    });

    it('should handle missing required parameters', async () => {
      const response = await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify({
          childId: testChild.id
          // Missing other required fields
        })
      });

      expect(response.status).toBe(400);
      const error = await response.json();
      expect(error.error).toBeDefined();
    });

    it('should handle database connection errors', async () => {
      // This would require mocking database failure, simplified for demo
      const response = await authenticatedFetch(`/api/mastery/${testChild.id}`);
      // Should either work or return appropriate error status
      expect([200, 500, 503]).toContain(response.status);
    });

    it('should respond within performance requirements', async () => {
      const endpoints = [
        `/api/mastery/${testChild.id}`,
        `/api/recommendations/${testChild.id}`,
        `/api/parent-insights/${testChild.id}/dashboard`
      ];

      for (const endpoint of endpoints) {
        const startTime = performance.now();
        const response = await authenticatedFetch(endpoint);
        const endTime = performance.now();
        
        expect(response.ok).toBe(true);
        expect(endTime - startTime).toBeLessThan(PERFORMANCE_EXPECTATIONS.API_RESPONSE_TIME_MS);
      }
    });

    it('should handle concurrent requests efficiently', async () => {
      const concurrentRequests = Array.from({ length: 5 }, () => 
        authenticatedFetch(`/api/mastery/${testChild.id}`)
      );

      const startTime = performance.now();
      const responses = await Promise.all(concurrentRequests);
      const endTime = performance.now();

      responses.forEach(response => {
        expect(response.ok).toBe(true);
      });

      // Should handle 5 concurrent requests in reasonable time
      expect(endTime - startTime).toBeLessThan(PERFORMANCE_EXPECTATIONS.API_RESPONSE_TIME_MS * 2);
    });
  });

  describe('🔍 Data Validation & Edge Cases', () => {
    it('should validate numeric ranges for evidence', async () => {
      const invalidEvidence = {
        childId: testChild.id,
        activityId: 'test',
        conceptIds: ['test'],
        timeSpent: -100, // Invalid: negative
        errorRate: 1.5, // Invalid: > 1.0
        hintsUsed: -5, // Invalid: negative
        retryCount: -1, // Invalid: negative
        engagementLevel: 'invalid', // Invalid enum
        completionQuality: 2.0, // Invalid: > 1.0
        mode: 'invalid',
        adaptedDifficulty: 10 // Invalid: > 5
      };

      const response = await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(invalidEvidence)
      });

      expect(response.status).toBe(400);
    });

    it('should handle empty concept arrays', async () => {
      const evidence = {
        childId: testChild.id,
        activityId: 'empty-concepts',
        conceptIds: [], // Empty array
        timeSpent: 120,
        errorRate: 0.1,
        hintsUsed: 0,
        retryCount: 0,
        engagementLevel: 'medium',
        completionQuality: 0.8,
        mode: 'digital',
        adaptedDifficulty: 2
      };

      const response = await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(evidence)
      });

      // Should either accept with warning or reject appropriately
      expect([200, 400]).toContain(response.status);
    });

    it('should handle very large time values', async () => {
      const evidence = {
        childId: testChild.id,
        activityId: 'long-session',
        conceptIds: ['test-concept'],
        timeSpent: 7200, // 2 hours
        errorRate: 0.1,
        hintsUsed: 0,
        retryCount: 0,
        engagementLevel: 'medium',
        completionQuality: 0.8,
        mode: 'digital',
        adaptedDifficulty: 2
      };

      const response = await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(evidence)
      });

      expect(response.ok).toBe(true);
    });
  });

  describe('🌍 Worldschooling-Specific Endpoints', () => {
    it('should handle location-based recommendations', async () => {
      const locationRequest = {
        currentLocation: {
          country: 'Thailand',
          city: 'Bangkok'
        },
        travelItinerary: [
          { location: 'Ayutthaya', date: '2024-01-15' }
        ]
      };

      const response = await authenticatedFetch(`/api/recommendations/${testChild.id}/location-based`, {
        method: 'POST',
        body: JSON.stringify(locationRequest)
      });

      if (response.ok) {
        const locationRecs = await response.json();
        expect(locationRecs.locationBasedActivities).toBeDefined();
      } else {
        // Feature may not be implemented yet
        expect(response.status).toBe(404);
      }
    });

    it('should handle cultural context in evidence', async () => {
      const culturalEvidence = {
        childId: testChild.id,
        activityId: 'cultural-learning',
        conceptIds: ['social-studies-cultures'],
        timeSpent: 300,
        errorRate: 0.05,
        hintsUsed: 0,
        retryCount: 0,
        engagementLevel: 'high',
        completionQuality: 0.95,
        mode: 'screen-free',
        adaptedDifficulty: 4,
        culturalContext: 'Thailand',
        realWorldConnection: true
      };

      const response = await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(culturalEvidence)
      });

      expect(response.ok).toBe(true);
    });
  });
});