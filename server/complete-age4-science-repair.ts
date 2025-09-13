#!/usr/bin/env tsx

/**
 * Complete Age 4 Science Corruption Repair
 * 
 * This script properly repairs the Age 4 Science corruption by:
 * 1. Completely deleting existing corrupted Age 4 Science data
 * 2. Regenerating the complete Age 4 Science curriculum (52 weeks + 260 activities)
 * 3. Verifying the repair worked (should show 260/260 activities)
 */

import { db } from './db';
import { curriculum_weeks, daily_activities } from '@shared/schema';
import { eq, and } from 'drizzle-orm';
import { curriculumGenerator } from './services/curriculum-generator';
import { storage } from './storage';
import type { Subject } from '@shared/schema';

class Age4ScienceRepairTool {
  private age = 4;
  private subject: Subject = 'Science';

  /**
   * Step 1: Delete all existing corrupted Age 4 Science data
   */
  async deleteCorruptedData(): Promise<void> {
    console.log('🗑️  STEP 1: Deleting corrupted Age 4 Science data...');
    
    try {
      // Get existing weeks to get the week IDs
      const existingWeeks = await storage.getWeeks({ age: this.age, subject: this.subject });
      console.log(`   Found ${existingWeeks.length} existing weeks to delete`);
      
      // Delete activities first (foreign key constraint)
      if (existingWeeks.length > 0) {
        for (const week of existingWeeks) {
          const activities = await storage.getDailyActivities(week.id);
          console.log(`   Deleting ${activities.length} activities for week ${week.week_number}`);
          
          // Delete activities for this week
          await db.delete(daily_activities)
            .where(eq(daily_activities.week_id, week.id));
        }
        
        console.log(`   Deleted activities for ${existingWeeks.length} weeks`);
        
        // Delete weeks
        await db.delete(curriculum_weeks)
          .where(and(
            eq(curriculum_weeks.age, this.age),
            eq(curriculum_weeks.subject, this.subject)
          ));
          
        console.log(`   Deleted ${existingWeeks.length} curriculum weeks`);
      }
      
      console.log('   ✅ Corrupted Age 4 Science data completely deleted');
      
    } catch (error) {
      console.error('   ❌ Failed to delete corrupted data:', error);
      throw error;
    }
  }

  /**
   * Step 2: Regenerate complete Age 4 Science curriculum
   */
  async regenerateCompleteCurriculum(): Promise<void> {
    console.log('\n🔧 STEP 2: Regenerating complete Age 4 Science curriculum...');
    
    try {
      // Get age group for generator
      const ageGroup = "2-4"; // Age 4 falls in the 2-4 group
      
      console.log(`   Generating curriculum for Age ${this.age}, Subject ${this.subject}, Group ${ageGroup}`);
      
      // Generate curriculum using the fixed generator
      const generated = curriculumGenerator.generateCurriculum({
        age: this.age,
        subject: this.subject,
        ageGroup
      });

      console.log(`   Generated ${generated.weeks.length} weeks and ${generated.activities.length} activities`);

      // Validate generated content
      const validation = curriculumGenerator.validateCurriculum(generated);
      if (!validation.isValid) {
        throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
      }
      
      console.log('   ✅ Generated curriculum passed validation');

      // Store weeks first
      const storedWeeks = await storage.batchUpsertWeeks(generated.weeks);
      console.log(`   📚 Stored ${storedWeeks.length} weeks`);

      // CRITICAL FIX: Map activities to stored week IDs using deterministic week_number matching
      const sortedStoredWeeks = storedWeeks.sort((a, b) => a.week_number - b.week_number);
      
      // Create a map of week_number to week_id for efficient lookup
      const weekNumberToIdMap = new Map<number, string>();
      sortedStoredWeeks.forEach(week => {
        weekNumberToIdMap.set(week.week_number, week.id);
      });
      
      // Map activities using week_number instead of array indices
      const activitiesWithWeekIds = generated.activities.map((activity, index) => {
        const weekNumber = Math.floor(index / 5) + 1; // Week 1-52
        const weekId = weekNumberToIdMap.get(weekNumber);
        
        if (!weekId) {
          throw new Error(`Cannot find stored week ID for week_number ${weekNumber}`);
        }
        
        return {
          ...activity,
          week_id: weekId
        };
      });

      // Store activities
      const storedActivities = await storage.batchUpsertDaily(activitiesWithWeekIds);
      console.log(`   📝 Stored ${storedActivities.length} activities`);

      // Validate final storage
      if (storedWeeks.length !== 52) {
        throw new Error(`Expected 52 weeks, got ${storedWeeks.length}`);
      }
      
      if (storedActivities.length !== 260) {
        throw new Error(`Expected 260 activities, got ${storedActivities.length}`);
      }
      
      console.log('   ✅ Age 4 Science curriculum completely regenerated');
      console.log(`   ✅ Stored: ${storedWeeks.length}/52 weeks, ${storedActivities.length}/260 activities`);
      
    } catch (error) {
      console.error('   ❌ Failed to regenerate curriculum:', error);
      throw error;
    }
  }

  /**
   * Step 3: Verify repair worked
   */
  async verifyRepair(): Promise<boolean> {
    console.log('\n🔍 STEP 3: Verifying Age 4 Science repair...');
    
    try {
      // Check weeks
      const weeks = await storage.getWeeks({ age: this.age, subject: this.subject });
      console.log(`   Found ${weeks.length}/52 weeks`);
      
      if (weeks.length !== 52) {
        console.log(`   ❌ Expected 52 weeks, found ${weeks.length}`);
        return false;
      }
      
      // Check activities
      let totalActivities = 0;
      const weekActivityCounts: Record<number, number> = {};
      
      for (const week of weeks) {
        const activities = await storage.getDailyActivities(week.id);
        weekActivityCounts[week.week_number] = activities.length;
        totalActivities += activities.length;
        
        if (activities.length !== 5) {
          console.log(`   ❌ Week ${week.week_number} has ${activities.length}/5 activities`);
        }
      }
      
      console.log(`   Found ${totalActivities}/260 activities`);
      
      if (totalActivities !== 260) {
        console.log(`   ❌ Expected 260 activities, found ${totalActivities}`);
        return false;
      }
      
      // Check for consistent activity counts per week
      const wrongCounts = Object.entries(weekActivityCounts).filter(([_, count]) => count !== 5);
      if (wrongCounts.length > 0) {
        console.log(`   ❌ ${wrongCounts.length} weeks have incorrect activity counts`);
        wrongCounts.forEach(([week, count]) => {
          console.log(`      Week ${week}: ${count}/5 activities`);
        });
        return false;
      }
      
      console.log('   ✅ Age 4 Science repair VERIFIED');
      console.log('   ✅ 52/52 weeks found');
      console.log('   ✅ 260/260 activities found');
      console.log('   ✅ All weeks have 5 activities each');
      
      return true;
      
    } catch (error) {
      console.error('   ❌ Verification failed:', error);
      return false;
    }
  }

  /**
   * Execute complete repair process
   */
  async executeCompleteRepair(): Promise<boolean> {
    console.log('🚨 AGE 4 SCIENCE CORRUPTION REPAIR TOOL');
    console.log('=' + '='.repeat(50));
    console.log('🎯 Objective: Fix corruption and restore 260/260 activities');
    console.log('');
    
    try {
      // Step 1: Delete corrupted data
      await this.deleteCorruptedData();
      
      // Step 2: Regenerate complete curriculum
      await this.regenerateCompleteCurriculum();
      
      // Step 3: Verify repair
      const repairWorked = await this.verifyRepair();
      
      if (repairWorked) {
        console.log('\n🎉 AGE 4 SCIENCE CORRUPTION REPAIR: SUCCESS');
        console.log('   ✅ Corruption completely eliminated');
        console.log('   ✅ Full curriculum restored (52 weeks + 260 activities)');
        console.log('   ✅ Ready for architect verification');
        return true;
      } else {
        console.log('\n❌ AGE 4 SCIENCE CORRUPTION REPAIR: FAILED');
        console.log('   ❌ Repair did not achieve expected results');
        return false;
      }
      
    } catch (error) {
      console.error('\n❌ AGE 4 SCIENCE CORRUPTION REPAIR: ERROR');
      console.error('   ❌ Repair process failed:', error);
      return false;
    }
  }
}

// Main execution
async function main() {
  const repairTool = new Age4ScienceRepairTool();
  const success = await repairTool.executeCompleteRepair();
  
  // Exit with appropriate code
  process.exit(success ? 0 : 1);
}

// Auto-execute when run directly
main().catch(console.error);

export { Age4ScienceRepairTool };