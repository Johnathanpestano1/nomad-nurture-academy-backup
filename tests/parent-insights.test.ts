import { describe, it, expect, beforeEach } from 'vitest';
import { authenticatedFetch, createTestChild, PERFORMANCE_EXPECTATIONS } from './setup';

describe('👨‍👩‍👧‍👦 Parent Insights & Analytics Dashboard', () => {
  let testChild: any;

  beforeEach(async () => {
    testChild = await createTestChild();
    
    // Seed comprehensive learning data for meaningful insights
    const seedData = [
      {
        childId: testChild.id,
        activityId: 'math-morning-1',
        conceptIds: ['math-addition-basic'],
        timeSpent: 180,
        errorRate: 0.1,
        hintsUsed: 1,
        retryCount: 0,
        engagementLevel: 'high',
        completionQuality: 0.9,
        mode: 'digital',
        adaptedDifficulty: 2,
        sessionTime: new Date().setHours(9, 0, 0, 0) // 9 AM
      },
      {
        childId: testChild.id,
        activityId: 'reading-afternoon-1',
        conceptIds: ['reading-phonics-basic'],
        timeSpent: 240,
        errorRate: 0.2,
        hintsUsed: 2,
        retryCount: 1,
        engagementLevel: 'medium',
        completionQuality: 0.75,
        mode: 'screen-free',
        adaptedDifficulty: 3,
        sessionTime: new Date().setHours(14, 0, 0, 0) // 2 PM
      },
      {
        childId: testChild.id,
        activityId: 'science-evening-1',
        conceptIds: ['science-animals'],
        timeSpent: 300,
        errorRate: 0.05,
        hintsUsed: 0,
        retryCount: 0,
        engagementLevel: 'high',
        completionQuality: 0.95,
        mode: 'screen-free',
        adaptedDifficulty: 4,
        sessionTime: new Date().setHours(16, 30, 0, 0) // 4:30 PM
      }
    ];

    for (const evidence of seedData) {
      await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(evidence)
      });
    }
  });

  describe('📊 Learning Progress Analytics', () => {
    it('should provide comprehensive progress overview', async () => {
      const startTime = performance.now();
      
      const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/progress`);
      
      const endTime = performance.now();
      const responseTime = endTime - startTime;

      expect(response.ok).toBe(true);
      expect(responseTime).toBeLessThan(PERFORMANCE_EXPECTATIONS.API_RESPONSE_TIME_MS);

      const progress = await response.json();
      
      // Validate progress structure
      expect(progress.overview).toBeDefined();
      expect(progress.overview.totalConcepts).toBeTypeOf('number');
      expect(progress.overview.masteredConcepts).toBeTypeOf('number');
      expect(progress.overview.inProgressConcepts).toBeTypeOf('number');
      expect(progress.overview.overallProgress).toBeGreaterThanOrEqual(0);
      expect(progress.overview.overallProgress).toBeLessThanOrEqual(100);

      // Validate subject breakdown
      expect(progress.subjectBreakdown).toBeDefined();
      expect(Array.isArray(progress.subjectBreakdown)).toBe(true);
      
      progress.subjectBreakdown.forEach((subject: any) => {
        expect(subject.subject).toBeDefined();
        expect(subject.masteryScore).toBeGreaterThanOrEqual(0);
        expect(subject.masteryScore).toBeLessThanOrEqual(1);
        expect(subject.conceptsTotal).toBeGreaterThan(0);
        expect(subject.conceptsMastered).toBeGreaterThanOrEqual(0);
        expect(subject.conceptsMastered).toBeLessThanOrEqual(subject.conceptsTotal);
      });
    });

    it('should track learning velocity and trends', async () => {
      const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/velocity`);
      expect(response.ok).toBe(true);

      const velocity = await response.json();
      
      expect(velocity.weeklyVelocity).toBeTypeOf('number');
      expect(velocity.monthlyVelocity).toBeTypeOf('number');
      expect(velocity.trend).toMatch(/^(increasing|stable|decreasing)$/);
      expect(velocity.projectedMastery).toBeDefined();
      
      // Should include historical data points
      expect(Array.isArray(velocity.historicalData)).toBe(true);
      velocity.historicalData.forEach((point: any) => {
        expect(point.date).toBeDefined();
        expect(point.conceptsMastered).toBeTypeOf('number');
        expect(point.totalTimeSpent).toBeTypeOf('number');
      });
    });

    it('should identify learning streaks and consistency', async () => {
      const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/streaks`);
      expect(response.ok).toBe(true);

      const streaks = await response.json();
      
      expect(streaks.currentStreak).toBeTypeOf('number');
      expect(streaks.longestStreak).toBeTypeOf('number');
      expect(streaks.consistencyScore).toBeGreaterThanOrEqual(0);
      expect(streaks.consistencyScore).toBeLessThanOrEqual(1);
      expect(streaks.streakHistory).toBeDefined();
    });
  });

  describe('🎯 Strengths & Learning Gaps', () => {
    it('should identify child strengths accurately', async () => {
      const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/strengths`);
      expect(response.ok).toBe(true);

      const strengths = await response.json();
      
      expect(strengths.topStrengths).toBeDefined();
      expect(Array.isArray(strengths.topStrengths)).toBe(true);
      
      strengths.topStrengths.forEach((strength: any) => {
        expect(strength.subject).toBeDefined();
        expect(strength.concepts).toBeDefined();
        expect(strength.masteryScore).toBeGreaterThan(0.7); // Should be actual strengths
        expect(strength.evidence).toBeDefined();
        expect(strength.suggestions).toBeDefined();
      });

      // Should include emerging strengths
      expect(strengths.emergingStrengths).toBeDefined();
      strengths.emergingStrengths.forEach((emerging: any) => {
        expect(emerging.subject).toBeDefined();
        expect(emerging.improvementRate).toBeGreaterThan(0);
      });
    });

    it('should identify learning gaps with actionable insights', async () => {
      // Create a learning gap by submitting poor performance evidence
      const gapEvidence = {
        childId: testChild.id,
        activityId: 'struggling-activity',
        conceptIds: ['math-subtraction-basic'],
        timeSpent: 480,
        errorRate: 0.5,
        hintsUsed: 6,
        retryCount: 3,
        engagementLevel: 'low',
        completionQuality: 0.4,
        emotionalState: 'frustrated',
        mode: 'digital',
        adaptedDifficulty: 2
      };

      await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(gapEvidence)
      });

      const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/gaps`);
      expect(response.ok).toBe(true);

      const gaps = await response.json();
      
      expect(gaps.criticalGaps).toBeDefined();
      expect(gaps.emergingGaps).toBeDefined();
      
      gaps.criticalGaps.forEach((gap: any) => {
        expect(gap.subject).toBeDefined();
        expect(gap.concepts).toBeDefined();
        expect(gap.masteryScore).toBeLessThan(0.6); // Should be actual gaps
        expect(gap.priority).toBeGreaterThanOrEqual(1);
        expect(gap.priority).toBeLessThanOrEqual(10);
        expect(gap.suggestedActions).toBeDefined();
        expect(Array.isArray(gap.suggestedActions)).toBe(true);
      });
    });

    it('should provide prerequisite analysis for gaps', async () => {
      const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/prerequisites`);
      expect(response.ok).toBe(true);

      const prerequisites = await response.json();
      
      prerequisites.missingPrerequisites?.forEach((prereq: any) => {
        expect(prereq.concept).toBeDefined();
        expect(prereq.prerequisiteFor).toBeDefined();
        expect(prereq.importance).toBeGreaterThanOrEqual(1);
        expect(prereq.importance).toBeLessThanOrEqual(10);
        expect(prereq.suggestedOrder).toBeTypeOf('number');
      });
    });
  });

  describe('⏰ Optimal Learning Times & Patterns', () => {
    it('should identify optimal learning time slots', async () => {
      const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/optimal-times`);
      expect(response.ok).toBe(true);

      const optimalTimes = await response.json();
      
      expect(optimalTimes.bestTimeSlots).toBeDefined();
      expect(Array.isArray(optimalTimes.bestTimeSlots)).toBe(true);
      
      optimalTimes.bestTimeSlots.forEach((timeSlot: any) => {
        expect(timeSlot.hour).toBeGreaterThanOrEqual(0);
        expect(timeSlot.hour).toBeLessThanOrEqual(23);
        expect(timeSlot.engagementScore).toBeGreaterThanOrEqual(0);
        expect(timeSlot.engagementScore).toBeLessThanOrEqual(1);
        expect(timeSlot.reason).toBeDefined();
        expect(timeSlot.sampleSize).toBeGreaterThan(0);
      });

      expect(optimalTimes.worstTimeSlots).toBeDefined();
      expect(optimalTimes.recommendations).toBeDefined();
    });

    it('should analyze session length preferences', async () => {
      const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/session-patterns`);
      expect(response.ok).toBe(true);

      const sessionPatterns = await response.json();
      
      expect(sessionPatterns.optimalSessionLength).toBeGreaterThan(0);
      expect(sessionPatterns.attentionSpan).toBeGreaterThan(0);
      expect(sessionPatterns.breakFrequency).toBeGreaterThan(0);
      
      expect(sessionPatterns.sessionLengthAnalysis).toBeDefined();
      sessionPatterns.sessionLengthAnalysis.forEach((analysis: any) => {
        expect(analysis.duration).toBeGreaterThan(0);
        expect(analysis.completionQuality).toBeGreaterThanOrEqual(0);
        expect(analysis.completionQuality).toBeLessThanOrEqual(1);
        expect(analysis.engagementLevel).toBeDefined();
      });
    });

    it('should provide subject-specific timing recommendations', async () => {
      const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/subject-timing`);
      expect(response.ok).toBe(true);

      const subjectTiming = await response.json();
      
      subjectTiming.subjectPreferences?.forEach((pref: any) => {
        expect(pref.subject).toBeDefined();
        expect(pref.bestTimes).toBeDefined();
        expect(Array.isArray(pref.bestTimes)).toBe(true);
        expect(pref.avgEngagement).toBeGreaterThanOrEqual(0);
        expect(pref.avgEngagement).toBeLessThanOrEqual(1);
        expect(pref.recommendations).toBeDefined();
      });
    });
  });

  describe('📈 Weekly Balance & Progress Recommendations', () => {
    it('should provide weekly subject balance analysis', async () => {
      const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/weekly-balance`);
      expect(response.ok).toBe(true);

      const balance = await response.json();
      
      expect(balance.currentWeek).toBeDefined();
      expect(balance.subjectDistribution).toBeDefined();
      
      balance.subjectDistribution.forEach((dist: any) => {
        expect(dist.subject).toBeDefined();
        expect(dist.timeSpent).toBeGreaterThanOrEqual(0);
        expect(dist.recommended).toBeGreaterThan(0);
        expect(dist.percentage).toBeGreaterThanOrEqual(0);
        expect(dist.percentage).toBeLessThanOrEqual(100);
        expect(dist.status).toMatch(/^(under|on-track|over)$/);
      });

      expect(balance.recommendations).toBeDefined();
      expect(Array.isArray(balance.recommendations)).toBe(true);
    });

    it('should suggest activity adjustments for balanced learning', async () => {
      const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/balance-recommendations`);
      expect(response.ok).toBe(true);

      const recommendations = await response.json();
      
      expect(recommendations.adjustments).toBeDefined();
      recommendations.adjustments.forEach((adjustment: any) => {
        expect(adjustment.subject).toBeDefined();
        expect(adjustment.currentTime).toBeGreaterThanOrEqual(0);
        expect(adjustment.recommendedTime).toBeGreaterThan(0);
        expect(adjustment.reason).toBeDefined();
        expect(adjustment.priority).toBeGreaterThanOrEqual(1);
        expect(adjustment.priority).toBeLessThanOrEqual(10);
      });
    });
  });

  describe('🏆 Achievement & Milestone Tracking', () => {
    it('should track mastery milestones', async () => {
      const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/milestones`);
      expect(response.ok).toBe(true);

      const milestones = await response.json();
      
      expect(milestones.recentAchievements).toBeDefined();
      expect(milestones.upcomingMilestones).toBeDefined();
      
      milestones.recentAchievements?.forEach((achievement: any) => {
        expect(achievement.concept).toBeDefined();
        expect(achievement.subject).toBeDefined();
        expect(achievement.achievedAt).toBeDefined();
        expect(achievement.masteryScore).toBeGreaterThan(0.8);
        expect(achievement.effortLevel).toBeDefined();
      });

      milestones.upcomingMilestones?.forEach((milestone: any) => {
        expect(milestone.concept).toBeDefined();
        expect(milestone.estimatedCompletion).toBeDefined();
        expect(milestone.currentProgress).toBeGreaterThanOrEqual(0);
        expect(milestone.currentProgress).toBeLessThanOrEqual(1);
      });
    });

    it('should provide celebration recommendations', async () => {
      const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/celebrations`);
      expect(response.ok).toBe(true);

      const celebrations = await response.json();
      
      celebrations.suggestedCelebrations?.forEach((celebration: any) => {
        expect(celebration.achievement).toBeDefined();
        expect(celebration.suggestion).toBeDefined();
        expect(celebration.importance).toBeGreaterThanOrEqual(1);
        expect(celebration.importance).toBeLessThanOrEqual(10);
      });
    });
  });

  describe('🌍 Worldschooling-Specific Insights', () => {
    it('should provide location-based learning insights', async () => {
      // Submit evidence with location context
      const locationEvidence = {
        childId: testChild.id,
        activityId: 'location-learning',
        conceptIds: ['geography-asia'],
        timeSpent: 300,
        errorRate: 0.1,
        hintsUsed: 0,
        retryCount: 0,
        engagementLevel: 'high',
        completionQuality: 0.9,
        mode: 'screen-free',
        adaptedDifficulty: 3,
        location: 'Thailand',
        realWorldConnection: true
      };

      await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(locationEvidence)
      });

      const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/location-learning`);
      expect(response.ok).toBe(true);

      const locationInsights = await response.json();
      
      expect(locationInsights.locationImpact).toBeDefined();
      expect(locationInsights.culturalConnections).toBeDefined();
      expect(locationInsights.realWorldLearning).toBeDefined();
    });

    it('should adapt insights for travel schedules', async () => {
      const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/travel-adaptations`);
      expect(response.ok).toBe(true);

      const travelInsights = await response.json();
      
      expect(travelInsights.travelReadiness).toBeDefined();
      expect(travelInsights.portableActivities).toBeDefined();
      expect(travelInsights.offlineCapabilities).toBeDefined();
      expect(travelInsights.culturalOpportunities).toBeDefined();
    });
  });

  describe('⚡ Dashboard Performance & Data Quality', () => {
    it('should load insights within performance requirements', async () => {
      const startTime = performance.now();
      
      const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/dashboard`);
      
      const endTime = performance.now();
      const responseTime = endTime - startTime;

      expect(response.ok).toBe(true);
      expect(responseTime).toBeLessThan(PERFORMANCE_EXPECTATIONS.API_RESPONSE_TIME_MS);

      const dashboard = await response.json();
      
      // Validate comprehensive dashboard data structure
      expect(dashboard.overview).toBeDefined();
      expect(dashboard.strengths).toBeDefined();
      expect(dashboard.gaps).toBeDefined();
      expect(dashboard.recommendations).toBeDefined();
      expect(dashboard.weeklyBalance).toBeDefined();
      expect(dashboard.optimalTimes).toBeDefined();
      expect(dashboard.milestones).toBeDefined();
    });

    it('should provide data confidence indicators', async () => {
      const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/confidence`);
      expect(response.ok).toBe(true);

      const confidence = await response.json();
      
      expect(confidence.overallConfidence).toBeGreaterThanOrEqual(0);
      expect(confidence.overallConfidence).toBeLessThanOrEqual(1);
      expect(confidence.dataPoints).toBeGreaterThan(0);
      expect(confidence.recommendationReliability).toBeGreaterThanOrEqual(0);
      expect(confidence.recommendationReliability).toBeLessThanOrEqual(1);
      
      confidence.subjectConfidence?.forEach((subject: any) => {
        expect(subject.subject).toBeDefined();
        expect(subject.confidence).toBeGreaterThanOrEqual(0);
        expect(subject.confidence).toBeLessThanOrEqual(1);
        expect(subject.sampleSize).toBeGreaterThan(0);
      });
    });
  });
});