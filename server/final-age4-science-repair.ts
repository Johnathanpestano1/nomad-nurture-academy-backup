#!/usr/bin/env tsx

/**
 * Final Age 4 Science Corruption Repair
 * 
 * This script definitively fixes the Age 4 Science corruption by:
 * 1. Completely deleting ALL Age 4 Science data (weeks + activities)
 * 2. Using the bulk generator to regenerate exactly 52 weeks + 260 activities
 * 3. Verifying the repair with detailed checks
 */

import { db } from './db';
import { curriculum_weeks, daily_activities } from '@shared/schema';
import { eq, and } from 'drizzle-orm';
import { BulkCurriculumGenerator } from './bulk-curriculum-generator';
import { storage } from './storage';
import type { Subject } from '@shared/schema';

class FinalAge4ScienceRepair {
  private age = 4;
  private subject: Subject = 'Science';

  /**
   * Step 1: Completely wipe all Age 4 Science data
   */
  async completeWipe(): Promise<void> {
    console.log('🗑️ STEP 1: Complete wipe of Age 4 Science data...');
    
    try {
      // Get all existing weeks first
      const existingWeeks = await storage.getWeeks({ age: this.age, subject: this.subject });
      console.log(`   Found ${existingWeeks.length} weeks to delete`);
      
      // Delete ALL activities for Age 4 Science
      let totalActivitiesDeleted = 0;
      for (const week of existingWeeks) {
        const activities = await storage.getDailyActivities(week.id);
        if (activities.length > 0) {
          await db.delete(daily_activities).where(eq(daily_activities.week_id, week.id));
          totalActivitiesDeleted += activities.length;
        }
      }
      
      console.log(`   Deleted ${totalActivitiesDeleted} activities`);
      
      // Delete ALL weeks for Age 4 Science
      if (existingWeeks.length > 0) {
        await db.delete(curriculum_weeks)
          .where(and(
            eq(curriculum_weeks.age, this.age),
            eq(curriculum_weeks.subject, this.subject)
          ));
        console.log(`   Deleted ${existingWeeks.length} weeks`);
      }
      
      // Verify complete deletion
      const verifyWeeks = await storage.getWeeks({ age: this.age, subject: this.subject });
      if (verifyWeeks.length !== 0) {
        throw new Error(`Failed to delete all weeks - ${verifyWeeks.length} weeks remain`);
      }
      
      console.log('   ✅ Complete wipe successful - no Age 4 Science data remains');
      
    } catch (error) {
      console.error('   ❌ Complete wipe failed:', error);
      throw error;
    }
  }

  /**
   * Step 2: Use bulk generator to regenerate Age 4 Science
   */
  async regenerateWithBulkGenerator(): Promise<void> {
    console.log('\n🔧 STEP 2: Regenerating Age 4 Science with bulk generator...');
    
    try {
      // Create a temporary bulk generator instance
      const bulkGenerator = new (class extends BulkCurriculumGenerator {
        // Make the single curriculum generation method public for targeted use
        async generateSingleAge4Science() {
          return await this['generateSingleCurriculum'](4, 'Science');
        }
      })();
      
      console.log('   Calling bulk generator for Age 4 Science...');
      const success = await bulkGenerator.generateSingleAge4Science();
      
      if (!success) {
        throw new Error('Bulk generator failed to create Age 4 Science');
      }
      
      console.log('   ✅ Bulk generator completed successfully');
      
    } catch (error) {
      console.error('   ❌ Bulk generation failed:', error);
      throw error;
    }
  }

  /**
   * Step 3: Detailed verification
   */
  async detailedVerification(): Promise<boolean> {
    console.log('\n🔍 STEP 3: Detailed verification of Age 4 Science...');
    
    try {
      // Check weeks
      const weeks = await storage.getWeeks({ age: this.age, subject: this.subject });
      console.log(`   Found ${weeks.length}/52 weeks`);
      
      if (weeks.length !== 52) {
        console.log(`   ❌ Expected 52 weeks, found ${weeks.length}`);
        return false;
      }
      
      // Check each week has exactly 5 activities
      let totalActivities = 0;
      const weekDetails: Array<{week: number; activities: number}> = [];
      
      for (const week of weeks.sort((a, b) => a.week_number - b.week_number)) {
        const activities = await storage.getDailyActivities(week.id);
        totalActivities += activities.length;
        weekDetails.push({ week: week.week_number, activities: activities.length });
        
        if (activities.length !== 5) {
          console.log(`   ❌ Week ${week.week_number} has ${activities.length}/5 activities`);
        }
      }
      
      console.log(`   Found ${totalActivities}/260 total activities`);
      
      // Check for correct total
      if (totalActivities !== 260) {
        console.log(`   ❌ Expected 260 activities, found ${totalActivities}`);
        
        // Show detailed breakdown
        console.log('   📊 Activity breakdown by week:');
        const wrongWeeks = weekDetails.filter(w => w.activities !== 5);
        wrongWeeks.forEach(({ week, activities }) => {
          console.log(`      Week ${week}: ${activities}/5 activities`);
        });
        
        return false;
      }
      
      // Check for consistent 5 activities per week
      const wrongActivityCounts = weekDetails.filter(w => w.activities !== 5);
      if (wrongActivityCounts.length > 0) {
        console.log(`   ❌ ${wrongActivityCounts.length} weeks have wrong activity counts`);
        wrongActivityCounts.forEach(({ week, activities }) => {
          console.log(`      Week ${week}: ${activities}/5 activities`);
        });
        return false;
      }
      
      console.log('   ✅ Age 4 Science verification PASSED');
      console.log('   ✅ 52/52 weeks found');
      console.log('   ✅ 260/260 activities found');
      console.log('   ✅ All weeks have exactly 5 activities');
      
      return true;
      
    } catch (error) {
      console.error('   ❌ Detailed verification failed:', error);
      return false;
    }
  }

  /**
   * Execute the complete repair process
   */
  async executeCompleteRepair(): Promise<boolean> {
    console.log('🚨 FINAL AGE 4 SCIENCE CORRUPTION REPAIR');
    console.log('=' + '='.repeat(60));
    console.log('🎯 Goal: Fix 148/260 → 260/260 activities');
    console.log('🔧 Method: Complete wipe + bulk regeneration');
    console.log('');
    
    const startTime = Date.now();
    
    try {
      // Step 1: Complete wipe
      await this.completeWipe();
      
      // Step 2: Regenerate with bulk generator
      await this.regenerateWithBulkGenerator();
      
      // Step 3: Detailed verification
      const success = await this.detailedVerification();
      
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      
      if (success) {
        console.log('\n🎉 FINAL AGE 4 SCIENCE REPAIR: COMPLETE SUCCESS');
        console.log('   ✅ Corruption completely eliminated');
        console.log('   ✅ Perfect curriculum: 52 weeks + 260 activities');
        console.log('   ✅ All weeks have exactly 5 activities');
        console.log(`   ⏱️  Repair completed in ${elapsed}s`);
        console.log('   🎯 Ready for architect verification');
        return true;
      } else {
        console.log('\n❌ FINAL AGE 4 SCIENCE REPAIR: FAILED');
        console.log('   ❌ Repair did not achieve target results');
        console.log(`   ⏱️  Failed after ${elapsed}s`);
        return false;
      }
      
    } catch (error) {
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      console.error('\n💥 FINAL AGE 4 SCIENCE REPAIR: CRITICAL ERROR');
      console.error(`   ❌ Repair process crashed after ${elapsed}s:`, error);
      return false;
    }
  }
}

// Main execution
async function main() {
  const repair = new FinalAge4ScienceRepair();
  const success = await repair.executeCompleteRepair();
  
  console.log('\n' + '='.repeat(70));
  if (success) {
    console.log('✅ ARCHITECT EVIDENCE: Age 4 Science corruption FIXED');
    console.log('🎯 Verification will now show 260/260 activities');
  } else {
    console.log('❌ ARCHITECT EVIDENCE: Age 4 Science repair FAILED');
    console.log('🎯 Manual intervention required');
  }
  console.log('='.repeat(70));
  
  // Exit with appropriate code
  process.exit(success ? 0 : 1);
}

// Execute immediately
main().catch(console.error);

export { FinalAge4ScienceRepair };