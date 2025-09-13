#!/usr/bin/env tsx

/**
 * Close Remaining Gaps - Complete Curriculum to 100%
 * 
 * ARCHITECT'S FINAL REQUIREMENT:
 * - Find weeks with activities_count != 5 across all 55 combinations  
 * - Generate missing activities to reach exactly 14,300 total activities
 * - Use deterministic week_number → week_id mapping
 * - Target: 100% completion (14,300 activities across all combinations)
 */

import { storage } from './storage';
import { curriculumGenerator } from './services/curriculum-generator';
import { db } from './db';
import { sql } from 'drizzle-orm';
import { curriculum_weeks, daily_activities } from '@shared/schema';
import type { Subject, InsertDailyActivity } from '@shared/schema';

interface IncompleteWeek {
  weekId: string;
  age: number;
  subject: Subject;
  weekNumber: number;
  currentCount: number;
  needed: number;
}

class RemainingGapsCloser {
  private subjects: Subject[] = ['Math', 'Reading', 'Science', 'SocialStudies', 'Arts'];
  private ages: number[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  async closeAllGaps(): Promise<void> {
    console.log('🎯 CLOSING REMAINING GAPS - FINAL PUSH TO 100%');
    console.log('='.repeat(60));
    console.log('🎯 Target: 14,300 total activities (currently 13,369)');
    console.log('📊 Remaining gap: 931 activities');
    console.log('');

    try {
      // Step 1: Get current state
      const currentState = await this.getCurrentState();
      
      // Step 2: Find all incomplete weeks
      const incompleteWeeks = await this.findAllIncompleteWeeks();
      
      // Step 3: Generate missing activities
      const missingActivities = await this.generateMissingActivities(incompleteWeeks);
      
      // Step 4: Store missing activities
      await this.storeMissingActivities(missingActivities);
      
      // Step 5: Verify 100% completion
      await this.verifyCompletion();
      
    } catch (error) {
      console.error('❌ Gap closing failed:', error);
      throw error;
    }
  }

  private async getCurrentState(): Promise<{ totalWeeks: number; totalActivities: number }> {
    console.log('📊 STEP 1: Getting current state...');
    
    const weekResults = await db.select({ 
      count: sql<number>`cast(count(*) as int)`
    }).from(curriculum_weeks);
    const totalWeeks = weekResults[0]?.count || 0;
    
    const activityResults = await db.select({ 
      count: sql<number>`cast(count(*) as int)`
    }).from(daily_activities);
    const totalActivities = activityResults[0]?.count || 0;
    
    console.log(`   📚 Total weeks: ${totalWeeks}/2860`);
    console.log(`   📝 Total activities: ${totalActivities}/14300`);
    console.log(`   🎯 Completion: ${((totalActivities / 14300) * 100).toFixed(1)}%`);
    
    return { totalWeeks, totalActivities };
  }

  private async findAllIncompleteWeeks(): Promise<IncompleteWeek[]> {
    console.log('\n🔍 STEP 2: Finding all incomplete weeks...');
    
    // Use efficient SQL to find weeks with != 5 activities
    const incompleteResults = await db.select({
      weekId: curriculum_weeks.id,
      age: curriculum_weeks.age,
      subject: curriculum_weeks.subject,
      weekNumber: curriculum_weeks.week_number,
      activityCount: sql<number>`cast(count(${daily_activities.id}) as int)`
    })
    .from(curriculum_weeks)
    .leftJoin(daily_activities, sql`${curriculum_weeks.id} = ${daily_activities.week_id}`)
    .groupBy(curriculum_weeks.id, curriculum_weeks.age, curriculum_weeks.subject, curriculum_weeks.week_number)
    .having(sql`count(${daily_activities.id}) != 5`);

    const incompleteWeeks: IncompleteWeek[] = incompleteResults.map(result => ({
      weekId: result.weekId,
      age: result.age,
      subject: result.subject as Subject,
      weekNumber: result.weekNumber,
      currentCount: result.activityCount,
      needed: 5 - result.activityCount
    }));

    const totalNeeded = incompleteWeeks.reduce((sum, week) => sum + week.needed, 0);
    
    console.log(`   📊 Found ${incompleteWeeks.length} incomplete weeks`);
    console.log(`   📝 Total activities needed: ${totalNeeded}`);
    
    // Group by combination for reporting
    const byCombination = incompleteWeeks.reduce((acc, week) => {
      const key = `Age ${week.age} ${week.subject}`;
      if (!acc[key]) acc[key] = [];
      acc[key].push(week);
      return acc;
    }, {} as Record<string, IncompleteWeek[]>);
    
    console.log(`   🎯 Incomplete combinations:`);
    Object.entries(byCombination).forEach(([combo, weeks]) => {
      const totalNeeded = weeks.reduce((sum, w) => sum + w.needed, 0);
      console.log(`      ${combo}: ${weeks.length} weeks, ${totalNeeded} activities needed`);
    });
    
    return incompleteWeeks;
  }

  private async generateMissingActivities(incompleteWeeks: IncompleteWeek[]): Promise<InsertDailyActivity[]> {
    console.log('\n🎲 STEP 3: Generating missing activities...');
    
    const missingActivities: InsertDailyActivity[] = [];
    
    // Group by age/subject combination for efficient generation
    const byCombination = incompleteWeeks.reduce((acc, week) => {
      const key = `${week.age}-${week.subject}`;
      if (!acc[key]) acc[key] = [];
      acc[key].push(week);
      return acc;
    }, {} as Record<string, IncompleteWeek[]>);
    
    for (const [comboKey, weeks] of Object.entries(byCombination)) {
      const [ageStr, subject] = comboKey.split('-');
      const age = parseInt(ageStr);
      const ageGroup = this.getAgeGroup(age);
      
      console.log(`   🔄 Generating for Age ${age} ${subject}...`);
      
      // Generate curriculum for this combination
      const generated = curriculumGenerator.generateCurriculum({
        age,
        subject: subject as Subject,
        ageGroup
      });
      
      // Validate generated content
      const validation = curriculumGenerator.validateCurriculum(generated);
      if (!validation.isValid) {
        console.warn(`   ⚠️  Validation issues for Age ${age} ${subject}: ${validation.errors.join(', ')}`);
      }
      
      let activityIndex = 0;
      
      for (const week of weeks) {
        for (let i = 0; i < week.needed; i++) {
          if (activityIndex < generated.activities.length) {
            // Calculate the next day_number for this week
            const nextDayNumber = week.currentCount + 1 + i;
            
            missingActivities.push({
              ...generated.activities[activityIndex],
              week_id: week.weekId,
              day_number: nextDayNumber
            });
            activityIndex++;
          }
        }
      }
      
      console.log(`   ✅ Generated activities for Age ${age} ${subject}: ${weeks.reduce((sum, w) => sum + w.needed, 0)} activities`);
    }
    
    console.log(`   🎯 Total missing activities generated: ${missingActivities.length}`);
    return missingActivities;
  }

  private async storeMissingActivities(activities: InsertDailyActivity[]): Promise<void> {
    console.log('\n💾 STEP 4: Storing missing activities...');
    
    if (activities.length === 0) {
      console.log('   ℹ️  No activities to store - all gaps already filled!');
      return;
    }
    
    console.log(`   🔄 Storing ${activities.length} activities...`);
    
    // Store in batches to avoid memory issues
    const batchSize = 100;
    let stored = 0;
    
    for (let i = 0; i < activities.length; i += batchSize) {
      const batch = activities.slice(i, i + batchSize);
      const result = await storage.batchUpsertDaily(batch);
      stored += result.length;
      console.log(`   📝 Stored batch ${Math.floor(i/batchSize) + 1}: ${result.length} activities (${stored}/${activities.length} total)`);
    }
    
    console.log(`   ✅ Successfully stored ${stored} activities`);
  }

  private async verifyCompletion(): Promise<void> {
    console.log('\n✅ STEP 5: Verifying 100% completion...');
    
    // Get final totals
    const weekResults = await db.select({ 
      count: sql<number>`cast(count(*) as int)`
    }).from(curriculum_weeks);
    const totalWeeks = weekResults[0]?.count || 0;
    
    const activityResults = await db.select({ 
      count: sql<number>`cast(count(*) as int)`
    }).from(daily_activities);
    const totalActivities = activityResults[0]?.count || 0;
    
    console.log(`   📚 Final weeks: ${totalWeeks}/2860`);
    console.log(`   📝 Final activities: ${totalActivities}/14300`);
    console.log(`   🎯 Completion: ${((totalActivities / 14300) * 100).toFixed(1)}%`);
    
    // Check for any remaining incomplete weeks
    const stillIncomplete = await db.select({
      count: sql<number>`cast(count(*) as int)`
    })
    .from(curriculum_weeks)
    .leftJoin(daily_activities, sql`${curriculum_weeks.id} = ${daily_activities.week_id}`)
    .groupBy(curriculum_weeks.id)
    .having(sql`count(${daily_activities.id}) != 5`);
    
    const incompleteCount = stillIncomplete.length;
    console.log(`   🔍 Remaining incomplete weeks: ${incompleteCount}`);
    
    // Final assessment
    if (totalWeeks === 2860 && totalActivities === 14300 && incompleteCount === 0) {
      console.log('\n🎉🎉🎉 100% COMPLETION ACHIEVED! 🎉🎉🎉');
      console.log('   ✅ 2,860 curriculum weeks');
      console.log('   ✅ 14,300 daily activities');
      console.log('   ✅ 55 complete age/subject combinations');
      console.log('   ✅ Perfect distribution: 5 activities per week');
      console.log('\n🏆 CURRICULUM SYSTEM FULLY OPERATIONAL!');
    } else {
      throw new Error(`Completion verification failed: ${totalWeeks} weeks, ${totalActivities} activities, ${incompleteCount} incomplete weeks`);
    }
  }

  private getAgeGroup(age: number): string {
    if (age >= 2 && age <= 4) return "2-4";
    if (age >= 5 && age <= 7) return "5-7";
    if (age >= 8 && age <= 12) return "8-12";
    throw new Error(`Invalid age: ${age}`);
  }
}

// Execute
async function main() {
  console.log('🚀 Starting final gap closing process...\n');

  const closer = new RemainingGapsCloser();
  try {
    await closer.closeAllGaps();
    console.log('\n🎯 ALL GAPS CLOSED - CURRICULUM SYSTEM 100% COMPLETE!');
  } catch (error) {
    console.error('\n❌ Gap closing failed:', error);
    process.exit(1);
  }
}

main().catch(error => {
  console.error('❌ Final gap closing script failed:', error);
  process.exit(1);
});

export { RemainingGapsCloser };