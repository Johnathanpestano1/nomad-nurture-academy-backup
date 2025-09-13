#!/usr/bin/env tsx

/**
 * Critical Age 4 Science Activity Repair
 * 
 * ARCHITECT'S SPECIFIC REQUIREMENT:
 * - Age 4 Science has 52/52 weeks but 0/260 activities
 * - Generate exactly 260 activities using deterministic week_number → week_id mapping
 * - Verify final result: 52 weeks + 260 activities (5 activities per week)
 */

import { storage } from './storage';
import { curriculumGenerator } from './services/curriculum-generator';
import type { Subject, InsertDailyActivity } from '@shared/schema';

class Age4ScienceRepair {
  private readonly age = 4;
  private readonly subject: Subject = 'Science';
  private readonly expectedWeeks = 52;
  private readonly expectedActivities = 260;

  /**
   * Execute the critical Age 4 Science repair
   */
  async executeRepair(): Promise<void> {
    console.log('🧬 CRITICAL AGE 4 SCIENCE ACTIVITY REPAIR');
    console.log('='.repeat(60));
    console.log(`🎯 Target: Generate ${this.expectedActivities} activities for ${this.expectedWeeks} existing weeks`);
    console.log('');

    try {
      // Step 1: Verify current state and get existing weeks
      const currentState = await this.verifyCurrentState();
      if (!currentState.shouldProceed) {
        return;
      }

      // Step 2: Generate activities using curriculum generator
      const activities = await this.generateActivities(currentState.weeks);

      // Step 3: Store activities with deterministic week mapping
      const storedActivities = await this.storeActivities(activities, currentState.weekMap);

      // Step 4: Verify repair success
      await this.verifyRepairSuccess(storedActivities);

    } catch (error) {
      console.error('❌ Age 4 Science repair failed:', error);
      throw error;
    }
  }

  /**
   * Verify current state and get existing weeks
   */
  private async verifyCurrentState(): Promise<{
    shouldProceed: boolean;
    weeks: any[];
    weekMap: Map<number, string>;
  }> {
    console.log('🔍 STEP 1: Verifying current Age 4 Science state...');

    // Get existing weeks
    const weeks = await storage.getWeeks({ age: this.age, subject: this.subject });
    console.log(`   📚 Found ${weeks.length}/${this.expectedWeeks} weeks`);

    // Verify we have exactly 52 weeks
    if (weeks.length !== this.expectedWeeks) {
      console.error(`❌ Expected ${this.expectedWeeks} weeks, found ${weeks.length}. Cannot proceed.`);
      return { shouldProceed: false, weeks: [], weekMap: new Map() };
    }

    // Check current activity count
    let totalActivities = 0;
    const weekActivityCounts: Record<number, number> = {};
    
    for (const week of weeks) {
      const activities = await storage.getDailyActivities(week.id);
      weekActivityCounts[week.week_number] = activities.length;
      totalActivities += activities.length;
    }

    console.log(`   📝 Current activities: ${totalActivities}/${this.expectedActivities}`);

    // Create deterministic week_number → week_id mapping
    const sortedWeeks = weeks.sort((a, b) => a.week_number - b.week_number);
    const weekMap = new Map<number, string>();
    sortedWeeks.forEach(week => {
      weekMap.set(week.week_number, week.id);
    });

    console.log(`   ✅ Week mapping created: ${weekMap.size} weeks`);

    // Check if activities already exist
    if (totalActivities > 0) {
      console.log(`   ⚠️  ${totalActivities} activities already exist. Regenerating complete set...`);
    }

    return { shouldProceed: true, weeks: sortedWeeks, weekMap };
  }

  /**
   * Generate activities using curriculum generator
   */
  private async generateActivities(weeks: any[]): Promise<any[]> {
    console.log('\n🎲 STEP 2: Generating Age 4 Science activities...');

    // Get age group for generator
    const ageGroup = "2-4"; // Age 4 falls in 2-4 group

    // Generate complete curriculum (we only need the activities)
    const generated = curriculumGenerator.generateCurriculum({
      age: this.age,
      subject: this.subject,
      ageGroup
    });

    // Validate generated content
    const validation = curriculumGenerator.validateCurriculum(generated);
    if (!validation.isValid) {
      throw new Error(`Curriculum validation failed: ${validation.errors.join(', ')}`);
    }

    console.log(`   ✅ Generated ${generated.activities.length} activities`);
    console.log(`   ✅ Validation passed`);

    return generated.activities;
  }

  /**
   * Store activities with deterministic week mapping
   */
  private async storeActivities(activities: any[], weekMap: Map<number, string>): Promise<any[]> {
    console.log('\n💾 STEP 3: Storing activities with deterministic week mapping...');

    // Map activities to correct week IDs using deterministic week_number mapping
    const activitiesWithWeekIds: InsertDailyActivity[] = activities.map((activity, index) => {
      const weekNumber = Math.floor(index / 5) + 1; // Week 1-52 (activities 0-4 → week 1, activities 5-9 → week 2, etc.)
      const dayNumber = (index % 5) + 1; // Day 1-5 within each week
      const weekId = weekMap.get(weekNumber);
      
      if (!weekId) {
        throw new Error(`Cannot find week ID for week_number ${weekNumber} (activity index ${index})`);
      }
      
      return {
        ...activity,
        week_id: weekId,
        day_number: dayNumber
      };
    });

    console.log(`   🔄 Mapped ${activitiesWithWeekIds.length} activities to weeks`);

    // Verify mapping is complete
    const weekCounts = new Map<string, number>();
    activitiesWithWeekIds.forEach(activity => {
      const count = weekCounts.get(activity.week_id) || 0;
      weekCounts.set(activity.week_id, count + 1);
    });

    console.log(`   📊 Activities per week distribution:`);
    const sortedCounts = Array.from(weekCounts.entries()).sort();
    let correctWeeks = 0;
    for (const [weekId, count] of sortedCounts) {
      if (count === 5) correctWeeks++;
    }
    console.log(`   ✅ ${correctWeeks}/${weekMap.size} weeks have exactly 5 activities`);

    // Store activities
    const storedActivities = await storage.batchUpsertDaily(activitiesWithWeekIds);
    console.log(`   ✅ Stored ${storedActivities.length} activities`);

    return storedActivities;
  }

  /**
   * Verify repair success
   */
  private async verifyRepairSuccess(storedActivities: any[]): Promise<void> {
    console.log('\n✅ STEP 4: Verifying repair success...');

    // Check stored activity count
    if (storedActivities.length !== this.expectedActivities) {
      throw new Error(`Expected ${this.expectedActivities} stored activities, got ${storedActivities.length}`);
    }

    // Verify in database
    const weeks = await storage.getWeeks({ age: this.age, subject: this.subject });
    let totalActivities = 0;
    const weekActivityCounts: Record<number, number> = {};
    
    for (const week of weeks) {
      const activities = await storage.getDailyActivities(week.id);
      weekActivityCounts[week.week_number] = activities.length;
      totalActivities += activities.length;
    }

    console.log(`   📚 Final weeks: ${weeks.length}/${this.expectedWeeks}`);
    console.log(`   📝 Final activities: ${totalActivities}/${this.expectedActivities}`);

    // Check activity distribution
    const correctWeeks = Object.values(weekActivityCounts).filter(count => count === 5).length;
    console.log(`   🎯 Weeks with 5 activities: ${correctWeeks}/${this.expectedWeeks}`);

    // Final verification
    if (weeks.length === this.expectedWeeks && totalActivities === this.expectedActivities && correctWeeks === this.expectedWeeks) {
      console.log('\n🎉 AGE 4 SCIENCE REPAIR SUCCESSFUL!');
      console.log(`   ✅ ${this.expectedWeeks} weeks created`);
      console.log(`   ✅ ${this.expectedActivities} activities created`);
      console.log(`   ✅ Perfect distribution: 5 activities per week`);
    } else {
      throw new Error(`Repair verification failed: ${weeks.length} weeks, ${totalActivities} activities, ${correctWeeks} correct weeks`);
    }
  }
}

/**
 * Main execution function
 */
async function main() {
  console.log('🚀 Starting Critical Age 4 Science Repair...\n');

  const repair = new Age4ScienceRepair();
  try {
    await repair.executeRepair();
    console.log('\n🎯 Age 4 Science repair completed successfully!');
    console.log('   Next: Run verification script to confirm global progress');
  } catch (error) {
    console.error('\n❌ Age 4 Science repair failed:', error);
    process.exit(1);
  }
}

// Execute main function
main().catch(error => {
  console.error('❌ Critical repair script failed:', error);
  process.exit(1);
});

export { Age4ScienceRepair };