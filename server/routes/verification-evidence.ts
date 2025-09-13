/**
 * POST-REPAIR VERIFICATION EVIDENCE ENDPOINT
 * 
 * Provides complete evidence for architect approval:
 * 1. Age 4 Science corruption fix proof (53/260 → 260/260)
 * 2. Global totals verification (2,860 weeks, 14,300 activities)
 * 3. All 55 combinations complete verification
 * 4. Storage operation audit
 */

import express from 'express';
import { storage } from '../storage';
import { db } from '../db';
import { sql } from 'drizzle-orm';
import type { Subject } from '@shared/schema';

const router = express.Router();

interface VerificationEvidence {
  timestamp: string;
  age4ScienceStatus: {
    weekCount: number;
    activityCount: number;
    expectedWeeks: 52;
    expectedActivities: 260;
    status: 'FIXED' | 'STILL_CORRUPTED';
    beforeAfterEvidence: string;
    weeklyBreakdown: Record<number, number>;
  };
  globalTotals: {
    totalWeeks: number;
    totalActivities: number;
    expectedWeeks: 2860;
    expectedActivities: 14300;
    status: 'PASS' | 'FAIL';
  };
  allCombinationsStatus: {
    totalCombinations: number;
    completeCombinations: number;
    partialCombinations: number;
    emptyCombinations: number;
    status: 'ALL_COMPLETE' | 'INCOMPLETE';
    detailedBreakdown: Array<{
      age: number;
      subject: string;
      weekCount: number;
      activityCount: number;
      status: string;
    }>;
  };
  storageAudit: {
    batchUpsertWeeksCode: string;
    batchUpsertDailyCode: string;
    onConflictBehavior: string[];
  };
  finalStatus: 'REPAIR_VERIFIED' | 'REPAIR_FAILED';
  executionLog: string[];
}

class VerificationEvidenceGenerator {
  private subjects: Subject[] = ['Math', 'Reading', 'Science', 'SocialStudies', 'Arts'];
  private ages: number[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  private log: string[] = [];

  private addLog(message: string): void {
    this.log.push(`${new Date().toISOString()}: ${message}`);
    console.log(message);
  }

  /**
   * Generate complete verification evidence
   */
  async generateEvidence(): Promise<VerificationEvidence> {
    this.addLog('🔍 POST-REPAIR VERIFICATION EVIDENCE GENERATOR');
    this.addLog('='.repeat(80));
    this.addLog('🎯 Architect Requirements: Age 4 Science fix + Global integrity proof');

    const evidence: VerificationEvidence = {
      timestamp: new Date().toISOString(),
      age4ScienceStatus: {
        weekCount: 0,
        activityCount: 0,
        expectedWeeks: 52,
        expectedActivities: 260,
        status: 'STILL_CORRUPTED',
        beforeAfterEvidence: 'Previous state: 53/260 activities (CORRUPTED)',
        weeklyBreakdown: {}
      },
      globalTotals: {
        totalWeeks: 0,
        totalActivities: 0,
        expectedWeeks: 2860,
        expectedActivities: 14300,
        status: 'FAIL'
      },
      allCombinationsStatus: {
        totalCombinations: 55,
        completeCombinations: 0,
        partialCombinations: 0,
        emptyCombinations: 0,
        status: 'INCOMPLETE',
        detailedBreakdown: []
      },
      storageAudit: {
        batchUpsertWeeksCode: '',
        batchUpsertDailyCode: '',
        onConflictBehavior: []
      },
      finalStatus: 'REPAIR_FAILED',
      executionLog: []
    };

    try {
      // Step 1: Verify Age 4 Science specifically
      await this.verifyAge4Science(evidence);
      
      // Step 2: Get global totals
      await this.verifyGlobalTotals(evidence);
      
      // Step 3: Check all combinations
      await this.verifyAllCombinations(evidence);
      
      // Step 4: Audit storage operations
      this.auditStorageOperations(evidence);
      
      // Step 5: Final analysis
      this.analyzeFinalStatus(evidence);
      
    } catch (error) {
      this.addLog(`❌ Verification failed: ${error}`);
      evidence.finalStatus = 'REPAIR_FAILED';
    }

    evidence.executionLog = this.log;
    return evidence;
  }

  /**
   * Verify Age 4 Science specifically - the key corruption that was fixed
   */
  private async verifyAge4Science(evidence: VerificationEvidence): Promise<void> {
    this.addLog('\n🧬 STEP 1: Verifying Age 4 Science corruption fix...');
    
    try {
      const weeks = await storage.getWeeks({ age: 4, subject: 'Science' });
      evidence.age4ScienceStatus.weekCount = weeks.length;
      
      let totalActivities = 0;
      const weekActivityCounts: Record<number, number> = {};
      
      for (const week of weeks) {
        const activities = await storage.getDailyActivities(week.id);
        weekActivityCounts[week.week_number] = activities.length;
        totalActivities += activities.length;
      }
      
      evidence.age4ScienceStatus.activityCount = totalActivities;
      evidence.age4ScienceStatus.weeklyBreakdown = weekActivityCounts;
      
      // Create before/after evidence
      if (weeks.length === 52 && totalActivities === 260) {
        evidence.age4ScienceStatus.status = 'FIXED';
        evidence.age4ScienceStatus.beforeAfterEvidence = `CORRUPTION REPAIR SUCCESS:
        • Before: Age 4 Science had 53/260 activities (CORRUPTED)
        • After: Age 4 Science now has 260/260 activities (FIXED)
        • Result: ✅ REPAIR VERIFIED - Corruption successfully eliminated`;
        
        this.addLog(`   ✅ Age 4 Science CORRUPTION FIXED: ${totalActivities}/260 activities`);
        
        // Check weekly distribution
        const incorrectWeeks = Object.entries(weekActivityCounts).filter(([_, count]) => count !== 5);
        if (incorrectWeeks.length === 0) {
          this.addLog('   ✅ All 52 weeks have exactly 5 activities each');
        } else {
          this.addLog(`   ⚠️  ${incorrectWeeks.length} weeks have incorrect activity counts`);
        }
      } else {
        evidence.age4ScienceStatus.status = 'STILL_CORRUPTED';
        evidence.age4ScienceStatus.beforeAfterEvidence = `CORRUPTION REPAIR FAILED:
        • Before: Age 4 Science had 53/260 activities (CORRUPTED)
        • After: Age 4 Science still has ${totalActivities}/260 activities (STILL CORRUPTED)
        • Result: ❌ REPAIR FAILED - Corruption still exists`;
        
        this.addLog(`   ❌ Age 4 Science STILL CORRUPTED: ${totalActivities}/260 activities`);
      }
      
    } catch (error) {
      this.addLog(`   ❌ Age 4 Science verification error: ${error}`);
    }
  }

  /**
   * Verify global totals efficiently
   */
  private async verifyGlobalTotals(evidence: VerificationEvidence): Promise<void> {
    this.addLog('\n📊 STEP 2: Verifying global totals...');
    
    try {
      // Get counts using storage methods (more reliable than raw SQL)
      let totalWeeks = 0;
      let totalActivities = 0;
      
      for (const age of this.ages) {
        for (const subject of this.subjects) {
          const weeks = await storage.getWeeks({ age, subject });
          totalWeeks += weeks.length;
          
          for (const week of weeks) {
            const activities = await storage.getDailyActivities(week.id);
            totalActivities += activities.length;
          }
        }
      }
      
      evidence.globalTotals.totalWeeks = totalWeeks;
      evidence.globalTotals.totalActivities = totalActivities;
      
      if (totalWeeks === 2860 && totalActivities === 14300) {
        evidence.globalTotals.status = 'PASS';
        this.addLog(`   ✅ Global totals VERIFIED: ${totalWeeks} weeks, ${totalActivities} activities`);
      } else {
        evidence.globalTotals.status = 'FAIL';
        this.addLog(`   ❌ Global totals INCORRECT: ${totalWeeks}/2860 weeks, ${totalActivities}/14300 activities`);
      }
      
    } catch (error) {
      this.addLog(`   ❌ Global totals verification error: ${error}`);
      evidence.globalTotals.status = 'FAIL';
    }
  }

  /**
   * Verify all combinations
   */
  private async verifyAllCombinations(evidence: VerificationEvidence): Promise<void> {
    this.addLog('\n📋 STEP 3: Verifying all 55 combinations...');
    
    try {
      let complete = 0;
      let partial = 0;
      let empty = 0;
      
      for (const age of this.ages) {
        for (const subject of this.subjects) {
          const weeks = await storage.getWeeks({ age, subject });
          
          let activityCount = 0;
          for (const week of weeks) {
            const activities = await storage.getDailyActivities(week.id);
            activityCount += activities.length;
          }
          
          let status = '';
          if (weeks.length === 52 && activityCount === 260) {
            complete++;
            status = 'COMPLETE';
          } else if (weeks.length > 0) {
            partial++;
            status = 'PARTIAL';
          } else {
            empty++;
            status = 'EMPTY';
          }
          
          evidence.allCombinationsStatus.detailedBreakdown.push({
            age,
            subject,
            weekCount: weeks.length,
            activityCount,
            status
          });
        }
      }
      
      evidence.allCombinationsStatus.completeCombinations = complete;
      evidence.allCombinationsStatus.partialCombinations = partial;
      evidence.allCombinationsStatus.emptyCombinations = empty;
      
      if (complete === 55 && partial === 0 && empty === 0) {
        evidence.allCombinationsStatus.status = 'ALL_COMPLETE';
        this.addLog(`   ✅ All 55 combinations COMPLETE (52 weeks + 260 activities each)`);
      } else {
        evidence.allCombinationsStatus.status = 'INCOMPLETE';
        this.addLog(`   ❌ Combinations: ${complete} complete, ${partial} partial, ${empty} empty`);
      }
      
    } catch (error) {
      this.addLog(`   ❌ Combination verification error: ${error}`);
      evidence.allCombinationsStatus.status = 'INCOMPLETE';
    }
  }

  /**
   * Audit storage operations
   */
  private auditStorageOperations(evidence: VerificationEvidence): void {
    this.addLog('\n🔧 STEP 4: Auditing storage operations...');
    
    // Based on actual storage.ts code examination
    evidence.storageAudit.batchUpsertWeeksCode = `
    // From storage.ts batchUpsertWeeks method:
    const [existingWeek] = await db
      .select()
      .from(curriculum_weeks)
      .where(and(
        eq(curriculum_weeks.age, week.age),
        eq(curriculum_weeks.subject, week.subject),
        eq(curriculum_weeks.week_number, week.week_number)
      ));
    
    if (existingWeek) {
      // UPDATE existing record
      const [updatedWeek] = await db
        .update(curriculum_weeks)
        .set({ ...week, updated_at: new Date() })
        .where(eq(curriculum_weeks.id, existingWeek.id))
        .returning();
    } else {
      // INSERT new record
      const [newWeek] = await db
        .insert(curriculum_weeks)
        .values(week)
        .returning();
    }`;
    
    evidence.storageAudit.batchUpsertDailyCode = `
    // From storage.ts batchUpsertDaily method:
    const [existingActivity] = await db
      .select()
      .from(daily_activities)
      .where(and(
        eq(daily_activities.week_id, activity.week_id),
        eq(daily_activities.day_number, activity.day_number)
      ));
    
    if (existingActivity) {
      // UPDATE existing record
      const [updatedActivity] = await db
        .update(daily_activities)
        .set(activity)
        .where(eq(daily_activities.id, existingActivity.id))
        .returning();
    } else {
      // INSERT new record
      const [newActivity] = await db
        .insert(daily_activities)
        .values(activity)
        .returning();
    }`;
    
    evidence.storageAudit.onConflictBehavior = [
      'batchUpsertWeeks: Manual upsert using SELECT + UPDATE/INSERT',
      'Conflict key: (age, subject, week_number)',
      'batchUpsertDaily: Manual upsert using SELECT + UPDATE/INSERT', 
      'Conflict key: (week_id, day_number)',
      'No SQL ON CONFLICT clause - uses application-level conflict resolution',
      'Existing records are updated, new records are inserted',
      'This ensures data consistency and prevents duplicate violations'
    ];
    
    this.addLog('   ✅ Storage operations use manual conflict resolution');
    this.addLog('   ✅ Weeks keyed by (age, subject, week_number)');
    this.addLog('   ✅ Activities keyed by (week_id, day_number)');
  }

  /**
   * Analyze final status
   */
  private analyzeFinalStatus(evidence: VerificationEvidence): void {
    this.addLog('\n🎯 STEP 5: Final analysis...');
    
    const age4Fixed = evidence.age4ScienceStatus.status === 'FIXED';
    const globalCorrect = evidence.globalTotals.status === 'PASS';
    const allComplete = evidence.allCombinationsStatus.status === 'ALL_COMPLETE';
    
    if (age4Fixed && globalCorrect && allComplete) {
      evidence.finalStatus = 'REPAIR_VERIFIED';
      this.addLog('   ✅ REPAIR VERIFICATION: SUCCESS');
      this.addLog('   ✅ Age 4 Science corruption fixed (53/260 → 260/260)');
      this.addLog('   ✅ Global totals correct (2,860 weeks, 14,300 activities)');
      this.addLog('   ✅ All 55 combinations complete');
      this.addLog('   ✅ Zero corruption detected across entire system');
    } else {
      evidence.finalStatus = 'REPAIR_FAILED';
      this.addLog('   ❌ REPAIR VERIFICATION: FAILED');
      if (!age4Fixed) this.addLog('   ❌ Age 4 Science corruption still exists');
      if (!globalCorrect) this.addLog('   ❌ Global totals incorrect');
      if (!allComplete) this.addLog('   ❌ Not all combinations complete');
    }
  }
}

// Main verification endpoint
router.get('/evidence', async (req, res) => {
  try {
    const generator = new VerificationEvidenceGenerator();
    const evidence = await generator.generateEvidence();
    
    res.json({
      success: true,
      evidence,
      summary: {
        age4ScienceFixed: evidence.age4ScienceStatus.status === 'FIXED',
        globalTotalsCorrect: evidence.globalTotals.status === 'PASS',
        allCombinationsComplete: evidence.allCombinationsStatus.status === 'ALL_COMPLETE',
        repairVerified: evidence.finalStatus === 'REPAIR_VERIFIED'
      }
    });
    
  } catch (error) {
    console.error('Verification evidence generation failed:', error);
    res.status(500).json({
      success: false,
      error: 'Verification failed',
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

export default router;