#!/usr/bin/env tsx

/**
 * Complete Age 4 Science Final 32 Activities
 * 
 * Age 4 Science is at 228/260 activities (32 short)
 * Find weeks with <5 activities and fill gaps to reach exactly 260 total
 */

import { storage } from './storage';
import { curriculumGenerator } from './services/curriculum-generator';
import type { InsertDailyActivity } from '@shared/schema';

class Age4ScienceFinalCompletion {
  private readonly age = 4;
  private readonly subject = 'Science' as const;

  async complete(): Promise<void> {
    console.log('🧬 COMPLETING FINAL AGE 4 SCIENCE ACTIVITIES');
    console.log('='.repeat(50));

    try {
      // Step 1: Find weeks with <5 activities
      const incompleteWeeks = await this.findIncompleteWeeks();
      
      // Step 2: Generate missing activities
      const missingActivities = await this.generateMissingActivities(incompleteWeeks);
      
      // Step 3: Store missing activities
      await this.storeMissingActivities(missingActivities);
      
      // Step 4: Verify completion
      await this.verifyCompletion();
      
    } catch (error) {
      console.error('❌ Final completion failed:', error);
      throw error;
    }
  }

  private async findIncompleteWeeks(): Promise<Array<{weekId: string, weekNumber: number, currentCount: number, needed: number}>> {
    console.log('🔍 Finding weeks with <5 activities...');
    
    const weeks = await storage.getWeeks({ age: this.age, subject: this.subject });
    const incompleteWeeks = [];
    
    for (const week of weeks) {
      const activities = await storage.getDailyActivities(week.id);
      if (activities.length < 5) {
        incompleteWeeks.push({
          weekId: week.id,
          weekNumber: week.week_number,
          currentCount: activities.length,
          needed: 5 - activities.length
        });
      }
    }
    
    const totalNeeded = incompleteWeeks.reduce((sum, week) => sum + week.needed, 0);
    console.log(`   📊 Found ${incompleteWeeks.length} incomplete weeks`);
    console.log(`   📝 Total activities needed: ${totalNeeded}`);
    
    return incompleteWeeks;
  }

  private async generateMissingActivities(incompleteWeeks: Array<{weekId: string, weekNumber: number, currentCount: number, needed: number}>): Promise<InsertDailyActivity[]> {
    console.log('🎲 Generating missing activities...');
    
    const missingActivities: InsertDailyActivity[] = [];
    
    // Generate base activities using curriculum generator
    const generated = curriculumGenerator.generateCurriculum({
      age: this.age,
      subject: this.subject,
      ageGroup: "2-4"
    });
    
    let activityIndex = 0;
    
    for (const week of incompleteWeeks) {
      for (let i = 0; i < week.needed; i++) {
        // Get existing activities for this week to determine next day_number
        const existingActivities = await storage.getDailyActivities(week.weekId);
        const nextDayNumber = existingActivities.length + 1 + i;
        
        if (activityIndex < generated.activities.length) {
          missingActivities.push({
            ...generated.activities[activityIndex],
            week_id: week.weekId,
            day_number: nextDayNumber
          });
          activityIndex++;
        }
      }
    }
    
    console.log(`   ✅ Generated ${missingActivities.length} missing activities`);
    return missingActivities;
  }

  private async storeMissingActivities(activities: InsertDailyActivity[]): Promise<void> {
    console.log('💾 Storing missing activities...');
    
    if (activities.length === 0) {
      console.log('   ℹ️  No activities to store');
      return;
    }
    
    const stored = await storage.batchUpsertDaily(activities);
    console.log(`   ✅ Stored ${stored.length} activities`);
  }

  private async verifyCompletion(): Promise<void> {
    console.log('✅ Verifying Age 4 Science completion...');
    
    const weeks = await storage.getWeeks({ age: this.age, subject: this.subject });
    let totalActivities = 0;
    let correctWeeks = 0;
    
    for (const week of weeks) {
      const activities = await storage.getDailyActivities(week.id);
      totalActivities += activities.length;
      if (activities.length === 5) correctWeeks++;
    }
    
    console.log(`   📚 Weeks: ${weeks.length}/52`);
    console.log(`   📝 Activities: ${totalActivities}/260`);
    console.log(`   🎯 Complete weeks: ${correctWeeks}/52`);
    
    if (weeks.length === 52 && totalActivities === 260 && correctWeeks === 52) {
      console.log('\n🎉 AGE 4 SCIENCE FULLY COMPLETE!');
    } else {
      throw new Error(`Completion failed: ${weeks.length} weeks, ${totalActivities} activities, ${correctWeeks} complete weeks`);
    }
  }
}

// Execute
async function main() {
  const completion = new Age4ScienceFinalCompletion();
  await completion.complete();
}

main().catch(console.error);