#!/usr/bin/env tsx

/**
 * Final Completion Push - Last 523 Activities
 * 
 * Current: 13,777/14,300 activities (96.3% complete)
 * Remaining: 523 activities to reach 100%
 * 
 * Quick targeted approach to complete remaining gaps
 */

import { storage } from './storage';
import { curriculumGenerator } from './services/curriculum-generator';
import { db } from './db';
import { sql } from 'drizzle-orm';
import { curriculum_weeks, daily_activities } from '@shared/schema';
import type { Subject, InsertDailyActivity } from '@shared/schema';

class FinalCompletion {
  
  async completeRemaining(): Promise<void> {
    console.log('🏁 FINAL COMPLETION PUSH - LAST 523 ACTIVITIES');
    console.log('='.repeat(50));
    
    try {
      // Step 1: Quick current state check
      const currentTotal = await this.getCurrentTotal();
      const remaining = 14300 - currentTotal;
      
      console.log(`📊 Current: ${currentTotal}/14300 activities`);
      console.log(`🎯 Remaining: ${remaining} activities`);
      
      if (remaining <= 0) {
        console.log('🎉 Already at 100% completion!');
        return;
      }
      
      // Step 2: Find incomplete weeks efficiently  
      const incompleteWeeks = await this.findIncompleteWeeksQuick();
      
      // Step 3: Generate and store remaining activities
      await this.generateAndStoreQuick(incompleteWeeks, remaining);
      
      // Step 4: Final verification
      await this.finalVerification();
      
    } catch (error) {
      console.error('❌ Final completion failed:', error);
      throw error;
    }
  }

  private async getCurrentTotal(): Promise<number> {
    const result = await db.select({ 
      count: sql<number>`cast(count(*) as int)`
    }).from(daily_activities);
    return result[0]?.count || 0;
  }

  private async findIncompleteWeeksQuick(): Promise<Array<{weekId: string, age: number, subject: string, weekNumber: number, currentCount: number}>> {
    console.log('🔍 Finding incomplete weeks...');
    
    const results = await db.select({
      weekId: curriculum_weeks.id,
      age: curriculum_weeks.age,
      subject: curriculum_weeks.subject,
      weekNumber: curriculum_weeks.week_number,
      activityCount: sql<number>`cast(count(${daily_activities.id}) as int)`
    })
    .from(curriculum_weeks)
    .leftJoin(daily_activities, sql`${curriculum_weeks.id} = ${daily_activities.week_id}`)
    .groupBy(curriculum_weeks.id, curriculum_weeks.age, curriculum_weeks.subject, curriculum_weeks.week_number)
    .having(sql`count(${daily_activities.id}) < 5`)
    .limit(200); // Focus on first 200 incomplete weeks

    console.log(`   📊 Found ${results.length} incomplete weeks`);
    
    return results.map(r => ({
      weekId: r.weekId,
      age: r.age,
      subject: r.subject,
      weekNumber: r.weekNumber,
      currentCount: r.activityCount
    }));
  }

  private async generateAndStoreQuick(incompleteWeeks: any[], targetCount: number): Promise<void> {
    console.log('🎲 Generating final activities...');
    
    const activities: InsertDailyActivity[] = [];
    let generated = 0;
    
    // Group by combination for efficient generation
    const byCombination = incompleteWeeks.reduce((acc, week) => {
      const key = `${week.age}-${week.subject}`;
      if (!acc[key]) acc[key] = [];
      acc[key].push(week);
      return acc;
    }, {} as Record<string, any[]>);
    
    for (const [comboKey, weeks] of Object.entries(byCombination)) {
      if (generated >= targetCount) break;
      
      const [ageStr, subject] = comboKey.split('-');
      const age = parseInt(ageStr);
      const ageGroup = this.getAgeGroup(age);
      
      console.log(`   🔄 Generating for Age ${age} ${subject}...`);
      
      const curriculum = curriculumGenerator.generateCurriculum({
        age,
        subject: subject as Subject,
        ageGroup
      });
      
      let activityIndex = 0;
      
      for (const week of weeks) {
        if (generated >= targetCount) break;
        
        const needed = 5 - week.currentCount;
        for (let i = 0; i < needed && generated < targetCount; i++) {
          if (activityIndex < curriculum.activities.length) {
            activities.push({
              ...curriculum.activities[activityIndex],
              week_id: week.weekId,
              day_number: week.currentCount + 1 + i
            });
            generated++;
            activityIndex++;
          }
        }
      }
    }
    
    console.log(`   ✅ Generated ${activities.length} activities`);
    
    // Store activities
    if (activities.length > 0) {
      console.log('💾 Storing final activities...');
      const stored = await storage.batchUpsertDaily(activities);
      console.log(`   ✅ Stored ${stored.length} activities`);
    }
  }

  private async finalVerification(): Promise<void> {
    console.log('✅ Final verification...');
    
    const totalActivities = await this.getCurrentTotal();
    const completion = (totalActivities / 14300) * 100;
    
    console.log(`   📝 Final total: ${totalActivities}/14300 activities`);
    console.log(`   🎯 Completion: ${completion.toFixed(1)}%`);
    
    if (totalActivities >= 14300) {
      console.log('\n🎉🎉🎉 100% COMPLETION ACHIEVED! 🎉🎉🎉');
      console.log('🏆 CURRICULUM SYSTEM FULLY OPERATIONAL!');
    } else {
      console.log(`   ⚠️  Still need ${14300 - totalActivities} more activities`);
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
  const completion = new FinalCompletion();
  await completion.completeRemaining();
}

main().catch(console.error);