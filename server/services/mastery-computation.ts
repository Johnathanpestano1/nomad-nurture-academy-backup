import { db } from "../db";
import { 
  childMastery, 
  performanceLog, 
  concepts, 
  activityConcepts,
  type ChildMastery, 
  type InsertChildMastery, 
  type InsertPerformanceLog 
} from "@shared/schema";
import { eq, and, sql, inArray } from "drizzle-orm";

/**
 * AI-Powered Mastery Computation Service
 * 
 * Implements a hybrid Bayesian Knowledge Tracing (BKT) + Exponential Moving Average (EMA) 
 * system with forgetting curves for accurate concept mastery tracking.
 * 
 * Core Algorithm:
 * 1. Apply forgetting curve decay: score' = score * exp(-λ * time_elapsed)
 * 2. Update via evidence: P(mastery|evidence) using BKT principles
 * 3. Stability tracking increases with spaced correct exposures
 * 4. Spaced repetition intervals using SM-2-like algorithm
 */

export interface PerformanceEvidence {
  childId: string;
  activityId: string;
  conceptIds: string[];
  timeSpent: number; // seconds
  errorRate: number; // 0.0-1.0
  hintsUsed: number;
  retryCount: number;
  engagementLevel: 'low' | 'medium' | 'high';
  completionQuality: number; // 0.0-1.0
  emotionalState?: 'happy' | 'frustrated' | 'focused' | 'confused';
  mode: 'digital' | 'screen-free';
  adaptedDifficulty: number; // 1-5
  parentRating?: number; // 1-5
}

export interface MasteryUpdate {
  conceptId: string;
  oldScore: number;
  newScore: number;
  stabilityChange: number;
  dueAt: Date;
  evidenceQuality: number;
}

export interface ConceptMasteryState {
  conceptId: string;
  conceptName: string;
  subject: string;
  currentScore: number;
  stability: number;
  streak: number;
  totalExposures: number;
  lastPracticedAt: Date | null;
  dueAt: Date | null;
  masteryLevel: 'learning' | 'practicing' | 'mastered' | 'overdue';
  trend: 'improving' | 'stable' | 'declining';
}

export class MasteryComputationService {
  // BKT Parameters - tuned for educational contexts
  private readonly BKT_PARAMS = {
    // Prior probability of knowing the concept
    P_INIT: 0.1,
    // Probability of transitioning from not-knowing to knowing
    P_TRANSIT: 0.3,
    // Probability of slip (knowing but getting wrong)
    P_SLIP: 0.1,
    // Probability of guess (not knowing but getting right)
    P_GUESS: 0.25
  };
  
  // Forgetting curve parameters
  private readonly FORGETTING_PARAMS = {
    // Base forgetting rate (adjustable per individual)
    LAMBDA_BASE: 0.3,
    // Minimum mastery score after decay
    MIN_SCORE: 0.05,
    // Maximum days for complete forgetting
    MAX_DECAY_DAYS: 365
  };
  
  // Spaced repetition parameters (SM-2 inspired)
  private readonly SRS_PARAMS = {
    // Initial interval in days
    INITIAL_INTERVAL: 1,
    // Easy factor for extending intervals
    EASY_FACTOR: 2.5,
    // Minimum easy factor
    MIN_EASY_FACTOR: 1.3,
    // Maximum interval in days
    MAX_INTERVAL: 365
  };

  /**
   * Process evidence from an activity completion and update all relevant concept masteries
   */
  async processActivityEvidence(evidence: PerformanceEvidence): Promise<MasteryUpdate[]> {
    console.log(`🧠 Processing mastery evidence for child ${evidence.childId}, activity ${evidence.activityId}`);
    
    try {
      // Step 1: Log the performance evidence
      await this.logPerformanceEvidence(evidence);
      
      // Step 2: Get concept mappings for this activity
      const conceptMappings = await this.getActivityConceptMappings(evidence.activityId);
      
      if (conceptMappings.length === 0) {
        console.log(`⚠️  No concept mappings found for activity ${evidence.activityId}`);
        return [];
      }
      
      // Step 3: Process mastery updates for each concept
      const masteryUpdates: MasteryUpdate[] = [];
      
      for (const mapping of conceptMappings) {
        // Get current mastery state
        const currentMastery = await this.getCurrentMastery(evidence.childId, mapping.conceptId);
        
        // Apply forgetting curve decay first
        const decayedScore = this.applyForgettingCurve(
          currentMastery.score, 
          currentMastery.lastPracticedAt,
          currentMastery.forgettingRate
        );
        
        // Compute evidence quality based on concept weight and performance
        const evidenceQuality = this.computeEvidenceQuality(evidence, mapping);
        
        // Update mastery using BKT + EMA hybrid
        const masteryUpdate = this.computeMasteryUpdate(
          decayedScore,
          currentMastery.stability,
          evidenceQuality,
          currentMastery.streak,
          mapping.baseDifficulty,
          evidence.adaptedDifficulty
        );
        
        // Calculate new due date for spaced repetition
        const dueAt = this.computeDueDate(
          masteryUpdate.newScore,
          masteryUpdate.stabilityChange,
          currentMastery.optimalInterval
        );
        
        // Update database
        await this.updateChildMastery(evidence.childId, mapping.conceptId, {
          score: masteryUpdate.newScore,
          stability: currentMastery.stability + masteryUpdate.stabilityChange,
          lastPracticedAt: new Date(),
          dueAt: dueAt,
          streak: evidenceQuality > 0.7 ? currentMastery.streak + 1 : 0,
          totalExposures: currentMastery.totalExposures + 1,
          correctExposures: currentMastery.correctExposures + (evidenceQuality > 0.5 ? 1 : 0),
          averageTimeSpent: this.updateAverageTimeSpent(
            currentMastery.averageTimeSpent,
            evidence.timeSpent,
            currentMastery.totalExposures
          ),
          lastDifficulty: evidence.adaptedDifficulty,
          optimalInterval: this.updateOptimalInterval(
            currentMastery.optimalInterval,
            evidenceQuality,
            masteryUpdate.newScore
          )
        });
        
        masteryUpdates.push({
          conceptId: mapping.conceptId,
          oldScore: currentMastery.score,
          newScore: masteryUpdate.newScore,
          stabilityChange: masteryUpdate.stabilityChange,
          dueAt: dueAt,
          evidenceQuality: evidenceQuality
        });
        
        console.log(`📈 Updated mastery for concept ${mapping.conceptId}: ${currentMastery.score.toFixed(3)} → ${masteryUpdate.newScore.toFixed(3)}`);
      }
      
      return masteryUpdates;
      
    } catch (error) {
      console.error("❌ Error processing activity evidence:", error);
      throw error;
    }
  }

  /**
   * Get comprehensive mastery state for all concepts for a child
   */
  async getChildMasteryState(childId: string): Promise<ConceptMasteryState[]> {
    const masteryData = await db
      .select({
        masteryId: childMastery.id,
        conceptId: childMastery.conceptId,
        conceptName: concepts.name,
        subject: concepts.subject,
        score: childMastery.score,
        stability: childMastery.stability,
        streak: childMastery.streak,
        totalExposures: childMastery.totalExposures,
        lastPracticedAt: childMastery.lastPracticedAt,
        dueAt: childMastery.dueAt,
        forgettingRate: childMastery.forgettingRate
      })
      .from(childMastery)
      .innerJoin(concepts, eq(childMastery.conceptId, concepts.id))
      .where(eq(childMastery.childId, childId));
    
    const now = new Date();
    
    return masteryData.map(mastery => {
      // Apply forgetting curve to get current score
      const currentScore = this.applyForgettingCurve(
        parseFloat(mastery.score.toString()),
        mastery.lastPracticedAt,
        parseFloat(mastery.forgettingRate.toString())
      );
      
      // Determine mastery level
      const masteryLevel = this.determineMasteryLevel(
        currentScore,
        parseFloat(mastery.stability.toString()),
        mastery.dueAt,
        now
      );
      
      // Calculate trend (simplified - could be enhanced with historical data)
      const trend = mastery.streak >= 3 ? 'improving' : 
                   mastery.streak === 0 ? 'declining' : 'stable';
      
      return {
        conceptId: mastery.conceptId,
        conceptName: mastery.conceptName,
        subject: mastery.subject,
        currentScore: currentScore,
        stability: parseFloat(mastery.stability.toString()),
        streak: mastery.streak,
        totalExposures: mastery.totalExposures,
        lastPracticedAt: mastery.lastPracticedAt,
        dueAt: mastery.dueAt,
        masteryLevel: masteryLevel,
        trend: trend
      };
    });
  }

  /**
   * Apply forgetting curve decay to a mastery score
   */
  private applyForgettingCurve(
    score: number, 
    lastPracticed: Date | null, 
    forgettingRate: number = this.FORGETTING_PARAMS.LAMBDA_BASE
  ): number {
    if (!lastPracticed) return score;
    
    const daysSince = (Date.now() - lastPracticed.getTime()) / (1000 * 60 * 60 * 24);
    
    // Exponential decay: score' = score * exp(-λ * t)
    const decayedScore = score * Math.exp(-forgettingRate * daysSince);
    
    // Ensure minimum score
    return Math.max(decayedScore, this.FORGETTING_PARAMS.MIN_SCORE);
  }

  /**
   * Compute evidence quality from performance data and concept mapping
   */
  private computeEvidenceQuality(evidence: PerformanceEvidence, mapping: any): number {
    let quality = 0.5; // Base quality
    
    // Factor 1: Error rate (inverted)
    quality += (1 - evidence.errorRate) * 0.3;
    
    // Factor 2: Completion quality
    quality += evidence.completionQuality * 0.2;
    
    // Factor 3: Time spent (optimal range consideration)
    const timeEfficiency = this.computeTimeEfficiency(evidence.timeSpent, mapping.baseDifficulty);
    quality += timeEfficiency * 0.15;
    
    // Factor 4: Engagement level
    const engagementBonus = evidence.engagementLevel === 'high' ? 0.1 : 
                           evidence.engagementLevel === 'low' ? -0.1 : 0;
    quality += engagementBonus;
    
    // Factor 5: Hints and retries (penalty)
    const helpPenalty = (evidence.hintsUsed * 0.02) + (evidence.retryCount * 0.03);
    quality -= helpPenalty;
    
    // Factor 6: Concept weight in activity
    quality *= parseFloat(mapping.weight.toString());
    
    // Factor 7: Difficulty appropriateness
    const difficultyMatch = 1 - Math.abs(evidence.adaptedDifficulty - mapping.baseDifficulty) / 5;
    quality += difficultyMatch * 0.1;
    
    // Factor 8: Parent rating (if available)
    if (evidence.parentRating) {
      quality += (evidence.parentRating - 3) * 0.05; // Scale 1-5 to -0.1 to +0.1
    }
    
    // Clamp to valid range
    return Math.max(0, Math.min(1, quality));
  }

  /**
   * Compute mastery update using BKT + EMA hybrid approach
   */
  private computeMasteryUpdate(
    currentScore: number,
    currentStability: number,
    evidenceQuality: number,
    currentStreak: number,
    baseDifficulty: number,
    adaptedDifficulty: number
  ): { newScore: number; stabilityChange: number } {
    // BKT-style update
    const isCorrect = evidenceQuality > 0.6; // Threshold for "correct"
    
    // Prior probability (current mastery score)
    let P_know = currentScore;
    
    if (isCorrect) {
      // P(know|correct) = P(correct|know) * P(know) / P(correct)
      const P_correct_given_know = 1 - this.BKT_PARAMS.P_SLIP;
      const P_correct_given_unknown = this.BKT_PARAMS.P_GUESS;
      const P_correct = P_correct_given_know * P_know + P_correct_given_unknown * (1 - P_know);
      
      P_know = (P_correct_given_know * P_know) / P_correct;
    } else {
      // P(know|incorrect) = P(incorrect|know) * P(know) / P(incorrect)
      const P_incorrect_given_know = this.BKT_PARAMS.P_SLIP;
      const P_incorrect_given_unknown = 1 - this.BKT_PARAMS.P_GUESS;
      const P_incorrect = P_incorrect_given_know * P_know + P_incorrect_given_unknown * (1 - P_know);
      
      P_know = (P_incorrect_given_know * P_know) / P_incorrect;
    }
    
    // Add learning transition probability
    if (!isCorrect) {
      P_know = P_know + (1 - P_know) * this.BKT_PARAMS.P_TRANSIT;
    }
    
    // EMA smoothing with evidence quality weighting
    const alpha = Math.min(0.3, evidenceQuality); // Learning rate based on evidence quality
    const newScore = alpha * P_know + (1 - alpha) * currentScore;
    
    // Stability update - increases with consistent performance
    let stabilityChange = 0;
    if (isCorrect && evidenceQuality > 0.7) {
      stabilityChange = 0.05 * (1 - currentStability); // Diminishing returns
    } else if (!isCorrect) {
      stabilityChange = -0.02; // Small penalty for errors
    }
    
    // Difficulty appropriateness bonus
    const difficultyAppropriate = Math.abs(adaptedDifficulty - baseDifficulty) <= 1;
    if (difficultyAppropriate && isCorrect) {
      stabilityChange += 0.01;
    }
    
    return {
      newScore: Math.max(0.001, Math.min(0.999, newScore)),
      stabilityChange: Math.max(-0.1, Math.min(0.1, stabilityChange))
    };
  }

  /**
   * Compute optimal due date for spaced repetition
   */
  private computeDueDate(score: number, stabilityChange: number, currentInterval: number): Date {
    // SM-2 inspired algorithm
    let newInterval = currentInterval;
    
    if (score >= 0.8 && stabilityChange > 0) {
      // Successful review - increase interval
      newInterval = Math.min(
        currentInterval * this.SRS_PARAMS.EASY_FACTOR,
        this.SRS_PARAMS.MAX_INTERVAL
      );
    } else if (score < 0.6 || stabilityChange < 0) {
      // Unsuccessful review - reset to short interval
      newInterval = this.SRS_PARAMS.INITIAL_INTERVAL;
    }
    
    // Add some randomization to avoid clustering
    const jitter = 0.2; // ±20% variation
    const randomFactor = 1 + (Math.random() - 0.5) * jitter;
    newInterval = Math.round(newInterval * randomFactor);
    
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + newInterval);
    
    return dueDate;
  }

  /**
   * Helper method to compute time efficiency
   */
  private computeTimeEfficiency(timeSpent: number, baseDifficulty: number): number {
    // Expected time based on difficulty (rough heuristic)
    const expectedTime = baseDifficulty * 300; // 5 minutes per difficulty level
    
    // Optimal range is 80%-120% of expected time
    const ratio = timeSpent / expectedTime;
    
    if (ratio >= 0.8 && ratio <= 1.2) {
      return 1.0; // Perfect timing
    } else if (ratio < 0.5) {
      return 0.3; // Too fast, likely rushed
    } else if (ratio > 2.0) {
      return 0.3; // Too slow, likely struggling
    } else {
      // Linear decay outside optimal range
      return 1.0 - Math.abs(ratio - 1.0);
    }
  }

  /**
   * Determine mastery level based on score, stability, and due date
   */
  private determineMasteryLevel(
    score: number, 
    stability: number, 
    dueAt: Date | null, 
    now: Date
  ): 'learning' | 'practicing' | 'mastered' | 'overdue' {
    if (dueAt && dueAt < now) {
      return 'overdue';
    }
    
    if (score >= 0.85 && stability >= 0.7) {
      return 'mastered';
    } else if (score >= 0.6) {
      return 'practicing';
    } else {
      return 'learning';
    }
  }

  // Additional helper methods for database operations and calculations...
  
  private async logPerformanceEvidence(evidence: PerformanceEvidence): Promise<void> {
    const logData: InsertPerformanceLog = {
      childId: evidence.childId,
      activityId: evidence.activityId,
      conceptIds: evidence.conceptIds,
      startedAt: new Date(Date.now() - evidence.timeSpent * 1000),
      completedAt: new Date(),
      timeSpent: evidence.timeSpent,
      errorRate: evidence.errorRate,
      hintsUsed: evidence.hintsUsed,
      retryCount: evidence.retryCount,
      engagementLevel: evidence.engagementLevel,
      mode: evidence.mode,
      adaptedDifficulty: evidence.adaptedDifficulty,
      completionQuality: evidence.completionQuality,
      emotionalState: evidence.emotionalState,
      parentRating: evidence.parentRating
    };
    
    await db.insert(performanceLog).values(logData);
  }
  
  private async getActivityConceptMappings(activityId: string) {
    return await db
      .select()
      .from(activityConcepts)
      .where(eq(activityConcepts.activityId, activityId));
  }
  
  private async getCurrentMastery(childId: string, conceptId: string): Promise<ChildMastery> {
    const [existing] = await db
      .select()
      .from(childMastery)
      .where(and(
        eq(childMastery.childId, childId),
        eq(childMastery.conceptId, conceptId)
      ));
    
    if (existing) {
      return existing;
    }
    
    // Create initial mastery entry
    const initialMastery: InsertChildMastery = {
      childId,
      conceptId,
      score: this.BKT_PARAMS.P_INIT,
      stability: 0.1,
      lastPracticedAt: null,
      dueAt: new Date(),
      streak: 0,
      totalExposures: 0,
      correctExposures: 0,
      averageTimeSpent: 0,
      lastDifficulty: 1,
      forgettingRate: this.FORGETTING_PARAMS.LAMBDA_BASE,
      optimalInterval: this.SRS_PARAMS.INITIAL_INTERVAL
    };
    
    const [newMastery] = await db.insert(childMastery).values(initialMastery).returning();
    return newMastery;
  }
  
  private async updateChildMastery(childId: string, conceptId: string, updates: Partial<ChildMastery>): Promise<void> {
    await db
      .update(childMastery)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(
        eq(childMastery.childId, childId),
        eq(childMastery.conceptId, conceptId)
      ));
  }
  
  private updateAverageTimeSpent(currentAvg: number, newTime: number, totalExposures: number): number {
    return (currentAvg * (totalExposures - 1) + newTime) / totalExposures;
  }
  
  private updateOptimalInterval(currentInterval: number, evidenceQuality: number, newScore: number): number {
    if (evidenceQuality > 0.7 && newScore > 0.8) {
      return Math.min(currentInterval * 1.5, this.SRS_PARAMS.MAX_INTERVAL);
    } else if (evidenceQuality < 0.5) {
      return Math.max(currentInterval * 0.8, this.SRS_PARAMS.INITIAL_INTERVAL);
    }
    return currentInterval;
  }
}

// Export singleton instance
export const masteryComputationService = new MasteryComputationService();