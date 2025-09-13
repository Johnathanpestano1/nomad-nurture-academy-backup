import { describe, it, expect, beforeEach } from 'vitest';
import { authenticatedFetch, createTestChild, PERFORMANCE_EXPECTATIONS } from './setup';

describe('🎯 Adaptive Recommendation Engine', () => {
  let testChild: any;

  beforeEach(async () => {
    testChild = await createTestChild();
    
    // Seed some mastery data for meaningful recommendations
    const seedEvidence = {
      childId: testChild.id,
      activityId: 'seed-activity',
      conceptIds: ['math-addition-basic', 'reading-phonics-basic'],
      timeSpent: 240,
      errorRate: 0.2,
      hintsUsed: 1,
      retryCount: 0,
      engagementLevel: 'medium',
      completionQuality: 0.8,
      mode: 'digital',
      adaptedDifficulty: 2
    };

    await authenticatedFetch('/api/mastery/evidence', {
      method: 'POST',
      body: JSON.stringify(seedEvidence)
    });
  });

  describe('🏗️ Personalized Activity Recommendations', () => {
    it('should generate next activity suggestions based on mastery gaps', async () => {
      const startTime = performance.now();
      
      const response = await authenticatedFetch(`/api/recommendations/${testChild.id}/next-activities`);
      
      const endTime = performance.now();
      const responseTime = endTime - startTime;

      expect(response.ok).toBe(true);
      expect(responseTime).toBeLessThan(PERFORMANCE_EXPECTATIONS.API_RESPONSE_TIME_MS);

      const recommendations = await response.json();
      expect(recommendations.nextActivities).toBeDefined();
      expect(Array.isArray(recommendations.nextActivities)).toBe(true);
      expect(recommendations.nextActivities.length).toBeGreaterThan(0);

      // Validate recommendation structure
      recommendations.nextActivities.forEach((rec: any) => {
        expect(rec.type).toBe('next_activity');
        expect(rec.title).toBeDefined();
        expect(rec.subject).toBeDefined();
        expect(rec.reason).toBeDefined();
        expect(rec.priority).toBeGreaterThanOrEqual(1);
        expect(rec.priority).toBeLessThanOrEqual(10);
        expect(rec.estimatedTime).toBeGreaterThan(0);
        expect(rec.targetDifficulty).toBeGreaterThanOrEqual(1);
        expect(rec.targetDifficulty).toBeLessThanOrEqual(5);
      });
    });

    it('should prioritize activities for struggling concepts', async () => {
      // Submit evidence showing struggle with multiplication
      const struggleEvidence = {
        childId: testChild.id,
        activityId: 'multiplication-struggle',
        conceptIds: ['math-multiplication-basic'],
        timeSpent: 480, // Took long time
        errorRate: 0.6, // High error rate
        hintsUsed: 8,
        retryCount: 4,
        engagementLevel: 'low',
        completionQuality: 0.4,
        emotionalState: 'frustrated',
        mode: 'digital',
        adaptedDifficulty: 3
      };

      await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(struggleEvidence)
      });

      // Get recommendations
      const response = await authenticatedFetch(`/api/recommendations/${testChild.id}/next-activities`);
      const recommendations = await response.json();

      // Should prioritize remediation for multiplication
      const multiplicationRecs = recommendations.nextActivities.filter(
        (rec: any) => rec.subject === 'Math' && rec.reason.toLowerCase().includes('multiplication')
      );

      expect(multiplicationRecs.length).toBeGreaterThan(0);
      expect(multiplicationRecs[0].type).toBe('next_activity');
      expect(multiplicationRecs[0].scaffoldingLevel).toBe('high');
    });

    it('should suggest appropriate difficulty scaffolding', async () => {
      const response = await authenticatedFetch(`/api/recommendations/${testChild.id}`);
      const recommendations = await response.json();

      recommendations.nextActivities.forEach((rec: any) => {
        if (rec.scaffoldingLevel) {
          expect(['high', 'medium', 'low']).toContain(rec.scaffoldingLevel);
        }
        
        // Higher scaffolding should correlate with lower target difficulty
        if (rec.scaffoldingLevel === 'high') {
          expect(rec.targetDifficulty).toBeLessThanOrEqual(3);
        }
      });
    });
  });

  describe('🔄 Review Session Recommendations', () => {
    it('should identify concepts due for spaced repetition', async () => {
      const response = await authenticatedFetch(`/api/recommendations/${testChild.id}/reviews`);
      expect(response.ok).toBe(true);

      const reviews = await response.json();
      expect(reviews.reviewSessions).toBeDefined();
      expect(Array.isArray(reviews.reviewSessions)).toBe(true);

      reviews.reviewSessions.forEach((review: any) => {
        expect(review.type).toBe('review');
        expect(review.conceptId).toBeDefined();
        expect(review.dueDate).toBeDefined();
        expect(new Date(review.dueDate)).toBeLessThanOrEqual(new Date());
      });
    });

    it('should boost priority for overdue reviews', async () => {
      const response = await authenticatedFetch(`/api/recommendations/${testChild.id}/reviews`);
      const reviews = await response.json();

      const overduReviews = reviews.reviewSessions.filter((r: any) => 
        new Date(r.dueDate) < new Date(Date.now() - 24 * 60 * 60 * 1000) // 1 day overdue
      );

      overduReviews.forEach((review: any) => {
        expect(review.priority).toBeGreaterThanOrEqual(7); // High priority for overdue
      });
    });
  });

  describe('🚀 Challenge Recommendations', () => {
    it('should suggest challenges for mastered concepts', async () => {
      // Submit evidence showing mastery
      const masteryEvidence = {
        childId: testChild.id,
        activityId: 'mastery-activity',
        conceptIds: ['reading-comprehension-basic'],
        timeSpent: 120,
        errorRate: 0.02,
        hintsUsed: 0,
        retryCount: 0,
        engagementLevel: 'high',
        completionQuality: 0.98,
        emotionalState: 'happy',
        mode: 'digital',
        adaptedDifficulty: 4
      };

      await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(masteryEvidence)
      });

      // Get challenge recommendations
      const response = await authenticatedFetch(`/api/recommendations/${testChild.id}/challenges`);
      const challenges = await response.json();

      expect(challenges.challenges).toBeDefined();
      expect(Array.isArray(challenges.challenges)).toBe(true);

      challenges.challenges.forEach((challenge: any) => {
        expect(challenge.type).toBe('challenge');
        expect(challenge.isChallenge).toBe(true);
        expect(challenge.targetDifficulty).toBeGreaterThanOrEqual(4); // Challenges should be harder
      });
    });

    it('should avoid suggesting challenges for struggling concepts', async () => {
      const response = await authenticatedFetch(`/api/recommendations/${testChild.id}/challenges`);
      const challenges = await response.json();

      // No challenges should be suggested for concepts with low mastery
      challenges.challenges.forEach((challenge: any) => {
        // Each challenge should have a reason that indicates high mastery
        expect(challenge.reason).toMatch(/(mastered|excellent|strong)/i);
      });
    });
  });

  describe('🧠 Learning Pattern Discovery', () => {
    it('should analyze temporal learning preferences', async () => {
      // Submit evidence at different times of day
      const morningEvidence = {
        childId: testChild.id,
        activityId: 'morning-session',
        conceptIds: ['science-animals'],
        timeSpent: 180,
        errorRate: 0.1,
        hintsUsed: 1,
        retryCount: 0,
        engagementLevel: 'high',
        completionQuality: 0.9,
        mode: 'digital',
        adaptedDifficulty: 3,
        sessionTime: new Date().setHours(9, 0, 0, 0) // 9 AM
      };

      const eveningEvidence = {
        childId: testChild.id,
        activityId: 'evening-session',
        conceptIds: ['science-plants'],
        timeSpent: 240,
        errorRate: 0.3,
        hintsUsed: 4,
        retryCount: 2,
        engagementLevel: 'low',
        completionQuality: 0.6,
        mode: 'digital',
        adaptedDifficulty: 3,
        sessionTime: new Date().setHours(19, 0, 0, 0) // 7 PM
      };

      await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(morningEvidence)
      });

      await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(eveningEvidence)
      });

      const response = await authenticatedFetch(`/api/recommendations/${testChild.id}/patterns`);
      const patterns = await response.json();

      expect(patterns.learningPattern).toBeDefined();
      expect(patterns.learningPattern.preferredTimeSlots).toBeDefined();
      expect(Array.isArray(patterns.learningPattern.preferredTimeSlots)).toBe(true);
    });

    it('should identify subject preferences and learning velocity', async () => {
      const response = await authenticatedFetch(`/api/recommendations/${testChild.id}/patterns`);
      const patterns = await response.json();

      expect(patterns.learningPattern.subjectPreferences).toBeDefined();
      expect(patterns.learningPattern.learningVelocity).toBeTypeOf('number');
      expect(patterns.learningPattern.consistencyScore).toBeGreaterThanOrEqual(0);
      expect(patterns.learningPattern.consistencyScore).toBeLessThanOrEqual(1);
      expect(patterns.learningPattern.challengeToleranceLevel).toBeGreaterThanOrEqual(0);
      expect(patterns.learningPattern.challengeToleranceLevel).toBeLessThanOrEqual(1);
    });
  });

  describe('🏆 Recommendation Relevance & Accuracy', () => {
    it('should generate highly relevant recommendations', async () => {
      const response = await authenticatedFetch(`/api/recommendations/${testChild.id}`);
      const recommendations = await response.json();

      // Calculate relevance score based on mastery state alignment
      const masteryResponse = await authenticatedFetch(`/api/mastery/${testChild.id}`);
      const mastery = await masteryResponse.json();

      const strugglingConcepts = mastery.concepts.filter((c: any) => c.masteryLevel === 'learning');
      const masteredConcepts = mastery.concepts.filter((c: any) => c.masteryLevel === 'mastered');

      // Next activities should target struggling concepts
      const relevantNextActivities = recommendations.nextActivities.filter((rec: any) => 
        strugglingConcepts.some((concept: any) => 
          rec.reason.toLowerCase().includes(concept.subject.toLowerCase())
        )
      );

      const relevanceScore = relevantNextActivities.length / recommendations.nextActivities.length;
      expect(relevanceScore).toBeGreaterThanOrEqual(PERFORMANCE_EXPECTATIONS.MIN_RECOMMENDATION_RELEVANCE);

      // Challenges should target mastered concepts
      if (recommendations.challenges.length > 0) {
        const relevantChallenges = recommendations.challenges.filter((rec: any) => 
          masteredConcepts.some((concept: any) => 
            rec.reason.toLowerCase().includes(concept.subject.toLowerCase())
          )
        );
        const challengeRelevance = relevantChallenges.length / recommendations.challenges.length;
        expect(challengeRelevance).toBeGreaterThanOrEqual(0.7);
      }
    });

    it('should expire recommendations appropriately', async () => {
      const response = await authenticatedFetch(`/api/recommendations/${testChild.id}`);
      const recommendations = await response.json();

      const allRecs = [
        ...recommendations.nextActivities,
        ...recommendations.reviewSessions,
        ...recommendations.challenges
      ];

      allRecs.forEach((rec: any) => {
        expect(rec.expiresAt).toBeDefined();
        expect(new Date(rec.expiresAt)).toBeGreaterThan(new Date());
      });
    });
  });

  describe('🌍 Worldschooling Adaptations', () => {
    it('should adapt to cultural immersion opportunities', async () => {
      // Simulate being in Thailand with cultural context
      const culturalEvidence = {
        childId: testChild.id,
        activityId: 'thailand-cultural-exploration',
        conceptIds: ['social-studies-cultures', 'geography-asia'],
        timeSpent: 600, // Extended cultural activity
        errorRate: 0.05,
        hintsUsed: 0,
        retryCount: 0,
        engagementLevel: 'high',
        completionQuality: 0.95,
        emotionalState: 'happy',
        mode: 'screen-free',
        adaptedDifficulty: 4,
        culturalContext: 'Thailand',
        realWorldConnection: true
      };

      await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(culturalEvidence)
      });

      const response = await authenticatedFetch(`/api/recommendations/${testChild.id}`);
      const recommendations = await response.json();

      // Should prioritize cultural and geographical learning
      const culturalRecs = recommendations.nextActivities.filter((rec: any) => 
        rec.subject === 'Social Studies' || rec.subject === 'Geography'
      );

      expect(culturalRecs.length).toBeGreaterThan(0);
    });

    it('should handle location-based learning opportunities', async () => {
      const response = await authenticatedFetch(`/api/recommendations/${testChild.id}/location-based`, {
        method: 'POST',
        body: JSON.stringify({
          currentLocation: {
            country: 'Thailand',
            city: 'Bangkok',
            coordinates: { lat: 13.7563, lng: 100.5018 }
          },
          travelItinerary: [
            { location: 'Ayutthaya', date: '2024-01-15', subjects: ['History'] },
            { location: 'Chiang Mai', date: '2024-01-20', subjects: ['Art', 'Culture'] }
          ]
        })
      });

      expect(response.ok).toBe(true);
      const locationRecs = await response.json();

      expect(locationRecs.locationBasedActivities).toBeDefined();
      locationRecs.locationBasedActivities.forEach((activity: any) => {
        expect(activity.location).toBeDefined();
        expect(activity.realWorldConnection).toBe(true);
      });
    });
  });
});