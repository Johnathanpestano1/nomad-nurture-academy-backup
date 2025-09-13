import { db } from "../db";
import { 
  childMastery, 
  recommendations, 
  concepts, 
  activityConcepts,
  daily_activities,
  curriculum_weeks,
  performanceLog,
  type Recommendation,
  type InsertRecommendation,
  type ConceptMasteryState
} from "@shared/schema";
import { eq, and, sql, inArray, desc, asc, gt, lt, gte, lte } from "drizzle-orm";
import { masteryComputationService } from "./mastery-computation";

export interface LearningPattern {
  preferredTimeSlots: Array<{ hour: number; engagement: number }>;
  subjectPreferences: Array<{ subject: string; affinity: number }>;
  difficultyPreference: number; // 1-5
  sessionLengthPreference: number; // minutes
  learningVelocity: number; // concepts mastered per week
  consistencyScore: number; // 0-1
  challengeToleranceLevel: number; // 0-1
}

export interface RecommendationItem {
  type: 'next_activity' | 'review' | 'challenge' | 'remediation';
  activityId?: string;
  weekId?: string;
  conceptId?: string;
  title: string;
  subject: string;
  reason: string;
  priority: number; // 1-10
  estimatedTime: number; // minutes
  targetDifficulty: number; // 1-5
  scaffoldingLevel?: 'high' | 'medium' | 'low';
  isChallenge?: boolean;
  dueDate?: Date;
  expiresAt: Date;
}

export interface PersonalizedRecommendations {
  nextActivities: RecommendationItem[];
  reviewSessions: RecommendationItem[];
  challenges: RecommendationItem[];
  parentInsights: {
    strengths: string[];
    gaps: string[];
    optimalLearningTimes: Array<{ timeSlot: string; reason: string }>;
    weeklyBalance: Array<{ subject: string; recommended: number; completed: number }>;
    suggestions: string[];
  };
  metadata: {
    generatedAt: Date;
    algorithmVersion: string;
    childMasteryLevels: Array<{ subject: string; avgScore: number; masteredConcepts: number; totalConcepts: number }>;
  };
}

export class AdaptiveRecommendationEngine {
  private readonly ALGORITHM_VERSION = "v1.2";
  private readonly MAX_RECOMMENDATIONS = 12;
  private readonly REVIEW_PRIORITY_BOOST = 2;
  private readonly CHALLENGE_THRESHOLD = 0.85;
  private readonly REMEDIATION_THRESHOLD = 0.4;

  /**
   * Generate comprehensive personalized recommendations for a child
   */
  async generateRecommendations(childId: string): Promise<PersonalizedRecommendations> {
    console.log(`🎯 Generating adaptive recommendations for child ${childId}`);
    
    try {
      // Step 1: Analyze current mastery state
      const masteryState = await masteryComputationService.getChildMasteryState(childId);
      
      // Step 2: Discover learning patterns from historical data
      const learningPattern = await this.discoverLearningPatterns(childId);
      
      // Step 3: Generate activity recommendations
      const nextActivities = await this.generateNextActivityRecommendations(
        childId, 
        masteryState, 
        learningPattern
      );
      
      // Step 4: Identify concepts due for review
      const reviewSessions = await this.generateReviewRecommendations(
        childId,
        masteryState,
        learningPattern
      );
      
      // Step 5: Generate challenge activities for mastered concepts
      const challenges = await this.generateChallengeRecommendations(
        childId,
        masteryState,
        learningPattern
      );
      
      // Step 6: Create parent insights
      const parentInsights = await this.generateParentInsights(
        childId,
        masteryState,
        learningPattern
      );
      
      // Step 7: Compile recommendations
      const recommendations: PersonalizedRecommendations = {
        nextActivities,
        reviewSessions,
        challenges,
        parentInsights,
        metadata: {
          generatedAt: new Date(),
          algorithmVersion: this.ALGORITHM_VERSION,
          childMasteryLevels: this.calculateMasteryLevels(masteryState)
        }
      };
      
      // Step 8: Store recommendations in database
      await this.storeRecommendations(childId, recommendations);
      
      console.log(`✅ Generated ${nextActivities.length + reviewSessions.length + challenges.length} recommendations for child ${childId}`);
      
      return recommendations;
      
    } catch (error) {
      console.error("❌ Error generating recommendations:", error);
      throw error;
    }
  }

  /**
   * Discover learning patterns from historical performance data
   */
  private async discoverLearningPatterns(childId: string): Promise<LearningPattern> {
    // Query performance history for the last 90 days
    const performanceHistory = await db
      .select({
        completedAt: performanceLog.completedAt,
        timeSpent: performanceLog.timeSpent,
        engagementLevel: performanceLog.engagementLevel,
        errorRate: performanceLog.errorRate,
        adaptedDifficulty: performanceLog.adaptedDifficulty,
        conceptIds: performanceLog.conceptIds
      })
      .from(performanceLog)
      .where(and(
        eq(performanceLog.childId, childId),
        gte(performanceLog.completedAt, new Date(Date.now() - 90 * 24 * 60 * 60 * 1000))
      ))
      .orderBy(desc(performanceLog.completedAt));

    // Analyze temporal patterns
    const preferredTimeSlots = this.analyzeTemporalPatterns(performanceHistory);
    
    // Analyze subject preferences
    const subjectPreferences = await this.analyzeSubjectPreferences(childId, performanceHistory);
    
    // Calculate other metrics
    const difficultyPreference = this.calculateDifficultyPreference(performanceHistory);
    const sessionLengthPreference = this.calculateSessionLengthPreference(performanceHistory);
    const learningVelocity = await this.calculateLearningVelocity(childId);
    const consistencyScore = this.calculateConsistencyScore(performanceHistory);
    const challengeToleranceLevel = this.calculateChallengeTolerance(performanceHistory);

    return {
      preferredTimeSlots,
      subjectPreferences,
      difficultyPreference,
      sessionLengthPreference,
      learningVelocity,
      consistencyScore,
      challengeToleranceLevel
    };
  }

  /**
   * Generate next activity recommendations based on mastery gaps and prerequisites
   */
  private async generateNextActivityRecommendations(
    childId: string,
    masteryState: ConceptMasteryState[],
    learningPattern: LearningPattern
  ): Promise<RecommendationItem[]> {
    const recommendations: RecommendationItem[] = [];
    
    // Find concepts in "learning" or "practicing" state
    const learningConcepts = masteryState.filter(c => 
      c.masteryLevel === 'learning' || c.masteryLevel === 'practicing'
    );
    
    // Sort by priority: low mastery, unmet prerequisites, subject preferences
    const prioritizedConcepts = learningConcepts.sort((a, b) => {
      const aPriority = this.calculateConceptPriority(a, learningPattern);
      const bPriority = this.calculateConceptPriority(b, learningPattern);
      return bPriority - aPriority;
    });
    
    // Generate activities for top priority concepts
    for (const concept of prioritizedConcepts.slice(0, 8)) {
      const activities = await this.findActivitiesForConcept(
        concept.conceptId,
        concept.currentScore,
        learningPattern.difficultyPreference
      );
      
      for (const activity of activities.slice(0, 2)) { // Max 2 activities per concept
        const scaffoldingLevel = this.determineScaffoldingLevel(concept.currentScore);
        
        recommendations.push({
          type: 'next_activity',
          activityId: activity.id,
          title: activity.activity_title,
          subject: concept.subject,
          reason: this.generateActivityReason(concept, scaffoldingLevel),
          priority: this.calculateActivityPriority(concept, activity, learningPattern),
          estimatedTime: activity.estimated_time_minutes || 30,
          targetDifficulty: this.calculateTargetDifficulty(concept.currentScore, learningPattern),
          scaffoldingLevel,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
        });
      }
    }
    
    return recommendations
      .sort((a, b) => b.priority - a.priority)
      .slice(0, this.MAX_RECOMMENDATIONS * 0.6); // 60% of recommendations for next activities
  }

  /**
   * Generate review recommendations for concepts due for spaced repetition
   */
  private async generateReviewRecommendations(
    childId: string,
    masteryState: ConceptMasteryState[],
    learningPattern: LearningPattern
  ): Promise<RecommendationItem[]> {
    const now = new Date();
    const recommendations: RecommendationItem[] = [];
    
    // Find overdue and due-soon concepts
    const dueConcepts = masteryState.filter(c => 
      c.dueAt && (c.dueAt <= now || c.dueAt <= new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000))
    );
    
    for (const concept of dueConcepts) {
      const isOverdue = concept.dueAt && concept.dueAt <= now;
      const activities = await this.findReviewActivitiesForConcept(concept.conceptId);
      
      if (activities.length > 0) {
        const activity = activities[0]; // Take the best review activity
        
        recommendations.push({
          type: 'review',
          activityId: activity.id,
          conceptId: concept.conceptId,
          title: `Review: ${activity.activity_title}`,
          subject: concept.subject,
          reason: isOverdue 
            ? `Overdue review for ${concept.conceptName} - strengthen retention`
            : `Scheduled review for ${concept.conceptName} - optimal timing`,
          priority: isOverdue ? 9 : 7,
          estimatedTime: Math.round((activity.estimated_time_minutes || 30) * 0.7), // Reviews are typically shorter
          targetDifficulty: Math.max(1, (activity.difficulty_level || 2) - 1), // Slightly easier for review
          dueDate: concept.dueAt,
          expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) // 3 days
        });
      }
    }
    
    return recommendations
      .sort((a, b) => b.priority - a.priority)
      .slice(0, Math.floor(this.MAX_RECOMMENDATIONS * 0.25)); // 25% for reviews
  }

  /**
   * Generate challenge recommendations for mastered concepts
   */
  private async generateChallengeRecommendations(
    childId: string,
    masteryState: ConceptMasteryState[],
    learningPattern: LearningPattern
  ): Promise<RecommendationItem[]> {
    const recommendations: RecommendationItem[] = [];
    
    // Only generate challenges if child has good challenge tolerance
    if (learningPattern.challengeToleranceLevel < 0.6) {
      return recommendations;
    }
    
    // Find mastered concepts with high stability
    const masteredConcepts = masteryState.filter(c => 
      c.masteryLevel === 'mastered' && 
      c.currentScore >= this.CHALLENGE_THRESHOLD &&
      c.stability >= 0.7
    );
    
    for (const concept of masteredConcepts.slice(0, 3)) { // Max 3 challenges
      const activities = await this.findChallengeActivitiesForConcept(concept.conceptId);
      
      if (activities.length > 0) {
        const activity = activities[0];
        
        recommendations.push({
          type: 'challenge',
          activityId: activity.id,
          conceptId: concept.conceptId,
          title: `Challenge: ${activity.activity_title}`,
          subject: concept.subject,
          reason: `Master ${concept.conceptName} - ready for advanced challenges`,
          priority: 6,
          estimatedTime: activity.estimated_time_minutes || 30,
          targetDifficulty: Math.min(5, (activity.difficulty_level || 3) + 1), // Higher difficulty
          isChallenge: true,
          expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 14 days
        });
      }
    }
    
    return recommendations;
  }

  /**
   * Generate comprehensive parent insights
   */
  private async generateParentInsights(
    childId: string,
    masteryState: ConceptMasteryState[],
    learningPattern: LearningPattern
  ): Promise<PersonalizedRecommendations['parentInsights']> {
    // Identify strengths (subjects with high average mastery)
    const subjectMastery = this.groupMasteryBySubject(masteryState);
    const strengths = Object.entries(subjectMastery)
      .filter(([_, avg]) => avg >= 0.75)
      .map(([subject, _]) => `Strong ${subject} skills - consistent high performance`)
      .slice(0, 3);
    
    // Identify gaps (concepts with low mastery or declining trends)
    const gaps = masteryState
      .filter(c => c.currentScore < 0.5 || c.trend === 'declining')
      .map(c => `${c.subject}: ${c.conceptName} needs attention`)
      .slice(0, 3);
    
    // Optimal learning times based on engagement patterns
    const optimalTimes = learningPattern.preferredTimeSlots
      .filter(slot => slot.engagement > 0.7)
      .map(slot => ({
        timeSlot: this.formatTimeSlot(slot.hour),
        reason: `High engagement and focus observed during this time`
      }))
      .slice(0, 2);
    
    // Weekly subject balance analysis
    const weeklyBalance = await this.calculateWeeklySubjectBalance(childId);
    
    // Generate personalized suggestions
    const suggestions = this.generatePersonalizedSuggestions(
      masteryState,
      learningPattern,
      subjectMastery
    );
    
    return {
      strengths: strengths.length > 0 ? strengths : ["Building foundational skills across subjects"],
      gaps: gaps.length > 0 ? gaps : ["No significant learning gaps identified"],
      optimalLearningTimes: optimalTimes,
      weeklyBalance,
      suggestions
    };
  }

  // Helper methods for pattern analysis and calculations...
  
  private analyzeTemporalPatterns(performanceHistory: any[]): Array<{ hour: number; engagement: number }> {
    const hourlyEngagement = new Map<number, { total: number; count: number }>();
    
    for (const record of performanceHistory) {
      if (record.completedAt) {
        const hour = record.completedAt.getHours();
        const engagement = this.mapEngagementToNumber(record.engagementLevel);
        
        if (!hourlyEngagement.has(hour)) {
          hourlyEngagement.set(hour, { total: 0, count: 0 });
        }
        
        const current = hourlyEngagement.get(hour)!;
        current.total += engagement;
        current.count += 1;
      }
    }
    
    return Array.from(hourlyEngagement.entries())
      .map(([hour, data]) => ({
        hour,
        engagement: data.count > 0 ? data.total / data.count : 0
      }))
      .filter(slot => slot.engagement > 0)
      .sort((a, b) => b.engagement - a.engagement);
  }
  
  private async analyzeSubjectPreferences(childId: string, performanceHistory: any[]): Promise<Array<{ subject: string; affinity: number }>> {
    // Get concept to subject mapping
    const conceptSubjects = await db
      .select({
        conceptId: concepts.id,
        subject: concepts.subject
      })
      .from(concepts);
    
    const conceptSubjectMap = new Map(
      conceptSubjects.map(c => [c.conceptId, c.subject])
    );
    
    const subjectPerformance = new Map<string, { scores: number[]; engagement: number[] }>();
    
    for (const record of performanceHistory) {
      if (record.conceptIds && Array.isArray(record.conceptIds)) {
        for (const conceptId of record.conceptIds) {
          const subject = conceptSubjectMap.get(conceptId);
          if (subject) {
            if (!subjectPerformance.has(subject)) {
              subjectPerformance.set(subject, { scores: [], engagement: [] });
            }
            
            const performance = subjectPerformance.get(subject)!;
            performance.scores.push(1 - (record.errorRate || 0));
            performance.engagement.push(this.mapEngagementToNumber(record.engagementLevel));
          }
        }
      }
    }
    
    return Array.from(subjectPerformance.entries())
      .map(([subject, data]) => ({
        subject,
        affinity: data.scores.length > 0 
          ? (data.scores.reduce((a, b) => a + b, 0) / data.scores.length + 
             data.engagement.reduce((a, b) => a + b, 0) / data.engagement.length) / 2
          : 0.5
      }))
      .sort((a, b) => b.affinity - a.affinity);
  }
  
  private calculateDifficultyPreference(performanceHistory: any[]): number {
    const difficulties = performanceHistory
      .map(record => record.adaptedDifficulty)
      .filter(d => d && d >= 1 && d <= 5);
    
    return difficulties.length > 0 
      ? difficulties.reduce((a, b) => a + b, 0) / difficulties.length
      : 2.5; // Default to medium difficulty
  }
  
  private calculateSessionLengthPreference(performanceHistory: any[]): number {
    const sessionTimes = performanceHistory
      .map(record => record.timeSpent)
      .filter(t => t && t > 0);
    
    return sessionTimes.length > 0
      ? Math.round(sessionTimes.reduce((a, b) => a + b, 0) / sessionTimes.length / 60) // Convert to minutes
      : 30; // Default 30 minutes
  }
  
  private async calculateLearningVelocity(childId: string): Promise<number> {
    // Count concepts that transitioned to mastered in the last 30 days
    const recentMasteries = await db
      .select({ count: sql<number>`count(*)` })
      .from(childMastery)
      .where(and(
        eq(childMastery.childId, childId),
        gte(childMastery.score, 0.85),
        gte(childMastery.updatedAt, new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
      ));
    
    return recentMasteries[0]?.count || 0;
  }
  
  private calculateConsistencyScore(performanceHistory: any[]): number {
    if (performanceHistory.length < 5) return 0.5;
    
    // Calculate day-to-day variation in performance
    const dailyScores = new Map<string, number[]>();
    
    for (const record of performanceHistory) {
      if (record.completedAt) {
        const day = record.completedAt.toISOString().split('T')[0];
        const score = 1 - (record.errorRate || 0);
        
        if (!dailyScores.has(day)) {
          dailyScores.set(day, []);
        }
        dailyScores.get(day)!.push(score);
      }
    }
    
    const dailyAverages = Array.from(dailyScores.values())
      .map(scores => scores.reduce((a, b) => a + b, 0) / scores.length);
    
    if (dailyAverages.length < 3) return 0.5;
    
    const mean = dailyAverages.reduce((a, b) => a + b, 0) / dailyAverages.length;
    const variance = dailyAverages.reduce((sum, score) => sum + Math.pow(score - mean, 2), 0) / dailyAverages.length;
    const stdDev = Math.sqrt(variance);
    
    // Lower standard deviation = higher consistency
    return Math.max(0, Math.min(1, 1 - stdDev * 2));
  }
  
  private calculateChallengeTolerance(performanceHistory: any[]): number {
    const hardActivities = performanceHistory.filter(record => 
      record.adaptedDifficulty >= 4 && record.engagementLevel !== 'low'
    );
    
    return hardActivities.length / Math.max(1, performanceHistory.length);
  }
  
  private calculateConceptPriority(concept: ConceptMasteryState, pattern: LearningPattern): number {
    let priority = 5; // Base priority
    
    // Lower mastery = higher priority
    priority += (1 - concept.currentScore) * 3;
    
    // Subject preference bonus
    const subjectPref = pattern.subjectPreferences.find(s => s.subject === concept.subject);
    if (subjectPref) {
      priority += (subjectPref.affinity - 0.5) * 2;
    }
    
    // Trend consideration
    if (concept.trend === 'declining') priority += 2;
    if (concept.trend === 'improving') priority += 0.5;
    
    // Overdue penalty
    if (concept.masteryLevel === 'overdue') priority += 3;
    
    return priority;
  }
  
  private mapEngagementToNumber(engagement: string): number {
    switch (engagement) {
      case 'high': return 1.0;
      case 'medium': return 0.6;
      case 'low': return 0.2;
      default: return 0.5;
    }
  }
  
  private formatTimeSlot(hour: number): string {
    if (hour < 12) return `${hour}:00 AM`;
    if (hour === 12) return "12:00 PM";
    return `${hour - 12}:00 PM`;
  }
  
  private groupMasteryBySubject(masteryState: ConceptMasteryState[]): Record<string, number> {
    const subjectGroups = new Map<string, number[]>();
    
    for (const concept of masteryState) {
      if (!subjectGroups.has(concept.subject)) {
        subjectGroups.set(concept.subject, []);
      }
      subjectGroups.get(concept.subject)!.push(concept.currentScore);
    }
    
    const result: Record<string, number> = {};
    for (const [subject, scores] of subjectGroups.entries()) {
      result[subject] = scores.reduce((a, b) => a + b, 0) / scores.length;
    }
    
    return result;
  }
  
  private calculateMasteryLevels(masteryState: ConceptMasteryState[]): PersonalizedRecommendations['metadata']['childMasteryLevels'] {
    const subjectGroups = new Map<string, ConceptMasteryState[]>();
    
    for (const concept of masteryState) {
      if (!subjectGroups.has(concept.subject)) {
        subjectGroups.set(concept.subject, []);
      }
      subjectGroups.get(concept.subject)!.push(concept);
    }
    
    return Array.from(subjectGroups.entries()).map(([subject, concepts]) => ({
      subject,
      avgScore: concepts.reduce((sum, c) => sum + c.currentScore, 0) / concepts.length,
      masteredConcepts: concepts.filter(c => c.masteryLevel === 'mastered').length,
      totalConcepts: concepts.length
    }));
  }
  
  // Additional helper methods for activity finding and recommendation storage...
  
  private async findActivitiesForConcept(conceptId: string, masteryScore: number, difficultyPref: number) {
    return await db
      .select({
        id: daily_activities.id,
        activity_title: daily_activities.activity_title,
        estimated_time_minutes: daily_activities.estimated_time_minutes,
        difficulty_level: daily_activities.difficulty_level
      })
      .from(daily_activities)
      .innerJoin(activityConcepts, eq(activityConcepts.activityId, daily_activities.id))
      .where(and(
        eq(activityConcepts.conceptId, conceptId),
        eq(activityConcepts.isPrimary, true)
      ))
      .orderBy(asc(daily_activities.difficulty_level))
      .limit(5);
  }
  
  private async findReviewActivitiesForConcept(conceptId: string) {
    return await db
      .select({
        id: daily_activities.id,
        activity_title: daily_activities.activity_title,
        estimated_time_minutes: daily_activities.estimated_time_minutes,
        difficulty_level: daily_activities.difficulty_level
      })
      .from(daily_activities)
      .innerJoin(activityConcepts, eq(activityConcepts.activityId, daily_activities.id))
      .where(eq(activityConcepts.conceptId, conceptId))
      .orderBy(desc(activityConcepts.weight))
      .limit(3);
  }
  
  private async findChallengeActivitiesForConcept(conceptId: string) {
    return await db
      .select({
        id: daily_activities.id,
        activity_title: daily_activities.activity_title,
        estimated_time_minutes: daily_activities.estimated_time_minutes,
        difficulty_level: daily_activities.difficulty_level
      })
      .from(daily_activities)
      .innerJoin(activityConcepts, eq(activityConcepts.activityId, daily_activities.id))
      .where(and(
        eq(activityConcepts.conceptId, conceptId),
        gte(daily_activities.difficulty_level, 4)
      ))
      .orderBy(desc(daily_activities.difficulty_level))
      .limit(2);
  }
  
  private determineScaffoldingLevel(masteryScore: number): 'high' | 'medium' | 'low' {
    if (masteryScore < 0.3) return 'high';
    if (masteryScore < 0.6) return 'medium';
    return 'low';
  }
  
  private generateActivityReason(concept: ConceptMasteryState, scaffoldingLevel: 'high' | 'medium' | 'low'): string {
    const scaffoldingText = {
      high: "with guided support",
      medium: "building on your progress",
      low: "to solidify understanding"
    };
    
    return `Practice ${concept.conceptName} ${scaffoldingText[scaffoldingLevel]}`;
  }
  
  private calculateActivityPriority(concept: ConceptMasteryState, activity: any, pattern: LearningPattern): number {
    let priority = 5;
    
    // Mastery gap priority
    priority += (1 - concept.currentScore) * 3;
    
    // Subject preference
    const subjectPref = pattern.subjectPreferences.find(s => s.subject === concept.subject);
    if (subjectPref) priority += subjectPref.affinity;
    
    // Difficulty match
    const difficultyMatch = 1 - Math.abs((activity.difficulty_level || 2) - pattern.difficultyPreference) / 5;
    priority += difficultyMatch;
    
    return Math.round(priority * 10) / 10;
  }
  
  private calculateTargetDifficulty(masteryScore: number, pattern: LearningPattern): number {
    const baseLevel = Math.floor(masteryScore * 5) + 1;
    return Math.min(5, Math.max(1, Math.round((baseLevel + pattern.difficultyPreference) / 2)));
  }
  
  private async calculateWeeklySubjectBalance(childId: string) {
    // This would calculate recommended vs completed activities per subject for the week
    // Simplified implementation for now
    return [
      { subject: 'Math', recommended: 5, completed: 3 },
      { subject: 'Reading', recommended: 4, completed: 4 },
      { subject: 'Science', recommended: 3, completed: 2 }
    ];
  }
  
  private generatePersonalizedSuggestions(
    masteryState: ConceptMasteryState[],
    pattern: LearningPattern,
    subjectMastery: Record<string, number>
  ): string[] {
    const suggestions: string[] = [];
    
    // Time-based suggestions
    if (pattern.preferredTimeSlots.length > 0) {
      const bestTime = pattern.preferredTimeSlots[0];
      suggestions.push(`Schedule learning sessions around ${this.formatTimeSlot(bestTime.hour)} for best engagement`);
    }
    
    // Consistency suggestions
    if (pattern.consistencyScore < 0.6) {
      suggestions.push("Try shorter, more frequent learning sessions to build consistency");
    }
    
    // Challenge suggestions
    if (pattern.challengeToleranceLevel > 0.7) {
      suggestions.push("Your child enjoys challenges - include advanced activities regularly");
    }
    
    // Subject balance suggestions
    const strongestSubject = Object.entries(subjectMastery).sort((a, b) => b[1] - a[1])[0];
    if (strongestSubject && strongestSubject[1] > 0.8) {
      suggestions.push(`Leverage strength in ${strongestSubject[0]} to support other subjects`);
    }
    
    return suggestions.slice(0, 3);
  }
  
  private async storeRecommendations(childId: string, recommendations: PersonalizedRecommendations): Promise<void> {
    // Deactivate old recommendations
    await db
      .update(recommendations)
      .set({ isActive: false })
      .where(eq(recommendations.childId, childId));
    
    // Store new recommendations
    const allItems = [
      ...recommendations.nextActivities,
      ...recommendations.reviewSessions,
      ...recommendations.challenges
    ];
    
    if (allItems.length > 0) {
      const recommendationData: InsertRecommendation = {
        childId,
        recommendationType: 'next_activity', // Simplified - could be more specific
        items: allItems,
        reasoning: `Generated ${allItems.length} personalized recommendations based on mastery analysis`,
        algorithmVersion: this.ALGORITHM_VERSION,
        priority: 5,
        isActive: true,
        generatedAt: new Date(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      };
      
      await db.insert(recommendations).values(recommendationData);
    }
  }
}

// Export singleton instance
export const adaptiveRecommendationEngine = new AdaptiveRecommendationEngine();