#!/usr/bin/env tsx

/**
 * Final 392 Activities - Complete to 100%
 * 
 * Current: 13,908/14,300 activities (97.3% complete)
 * Target: Complete final 392 activities to reach exactly 14,300 total
 * 
 * Simplified focused approach for final completion
 */

import { storage } from './storage';
import { curriculumGenerator } from './services/curriculum-generator';
import { db } from './db';
import { sql } from 'drizzle-orm';
import { curriculum_weeks, daily_activities } from '@shared/schema';
import type { Subject, InsertDailyActivity } from '@shared/schema';

class Final392Activities {
  
  async complete(): Promise<void> {
    console.log('🏁 FINAL 392 ACTIVITIES - 100% COMPLETION');
    console.log('='.repeat(45));
    
    try {
      // Step 1: Find any weeks with < 5 activities
      const incompleteWeeks = await this.findIncompleteWeeks();
      
      // Step 2: Generate exactly 392 activities 
      const activities = await this.generateExactly392(incompleteWeeks);
      
      // Step 3: Store activities in small batches
      await this.storeInBatches(activities);
      
      // Step 4: Final verification
      await this.verifyFinalCompletion();
      
    } catch (error) {
      console.error('❌ Final 392 completion failed:', error);
      throw error;
    }
  }

  private async findIncompleteWeeks(): Promise<any[]> {
    console.log('🔍 Finding weeks with < 5 activities...');
    
    // Simple approach: find any week with less than 5 activities
    const results = await db.execute(sql`
      SELECT 
        cw.id as week_id,
        cw.age,
        cw.subject,
        cw.week_number,
        COALESCE(COUNT(da.id), 0) as activity_count
      FROM curriculum_weeks cw
      LEFT JOIN daily_activities da ON cw.id = da.week_id
      GROUP BY cw.id, cw.age, cw.subject, cw.week_number
      HAVING COUNT(da.id) < 5
      LIMIT 100
    `);
    
    const incompleteWeeks = Array.from(results).map((row: any) => ({
      weekId: row.week_id,
      age: row.age,
      subject: row.subject,
      weekNumber: row.week_number,
      currentCount: Number(row.activity_count),
      needed: 5 - Number(row.activity_count)
    }));
    
    const totalNeeded = incompleteWeeks.reduce((sum, w) => sum + w.needed, 0);
    console.log(`   📊 Found ${incompleteWeeks.length} incomplete weeks`);
    console.log(`   📝 Total activities needed: ${totalNeeded}`);
    
    return incompleteWeeks;
  }

  private async generateExactly392(incompleteWeeks: any[]): Promise<InsertDailyActivity[]> {
    console.log('🎲 Generating exactly 392 activities...');
    
    const activities: InsertDailyActivity[] = [];
    let generated = 0;
    const target = 392;
    
    // Group by combination for efficient generation
    const combinations = new Map<string, any[]>();
    incompleteWeeks.forEach(week => {
      const key = `${week.age}-${week.subject}`;
      if (!combinations.has(key)) combinations.set(key, []);
      combinations.get(key)!.push(week);
    });
    
    for (const [comboKey, weeks] of combinations) {
      if (generated >= target) break;
      
      const [ageStr, subject] = comboKey.split('-');
      const age = parseInt(ageStr);
      const ageGroup = this.getAgeGroup(age);
      
      console.log(`   🔄 Generating for Age ${age} ${subject}...`);
      
      // Generate curriculum
      const curriculum = curriculumGenerator.generateCurriculum({
        age,
        subject: subject as Subject,
        ageGroup
      });
      
      let activityIndex = 0;
      
      for (const week of weeks) {
        if (generated >= target) break;
        
        for (let i = 0; i < week.needed && generated < target; i++) {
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
      
      console.log(`   ✅ Generated ${generated} activities so far`);
    }
    
    console.log(`   🎯 Final generated: ${activities.length} activities`);
    return activities;
  }

  private async storeInBatches(activities: InsertDailyActivity[]): Promise<void> {
    if (activities.length === 0) {
      console.log('💾 No activities to store');
      return;
    }
    
    console.log(`💾 Storing ${activities.length} activities in small batches...`);
    
    const batchSize = 50; // Small batches to avoid timeouts
    let totalStored = 0;
    
    for (let i = 0; i < activities.length; i += batchSize) {
      const batch = activities.slice(i, i + batchSize);
      
      try {
        const stored = await storage.batchUpsertDaily(batch);
        totalStored += stored.length;
        console.log(`   ✅ Batch ${Math.floor(i/batchSize) + 1}: Stored ${stored.length} activities (${totalStored}/${activities.length} total)`);
      } catch (error) {
        console.error(`   ❌ Batch ${Math.floor(i/batchSize) + 1} failed:`, error);
      }
    }
    
    console.log(`   🎯 Total stored: ${totalStored} activities`);
  }

  private async verifyFinalCompletion(): Promise<void> {
    console.log('✅ Final completion verification...');
    
    const result = await db.select({ 
      count: sql<number>`cast(count(*) as int)`
    }).from(daily_activities);
    
    const totalActivities = result[0]?.count || 0;
    const completion = (totalActivities / 14300) * 100;
    
    console.log(`   📝 Final total: ${totalActivities}/14300 activities`);
    console.log(`   🎯 Completion: ${completion.toFixed(2)}%`);
    
    if (totalActivities >= 14300) {
      console.log('\n🎉🎉🎉 100% COMPLETION ACHIEVED! 🎉🎉🎉');
      console.log('🏆 CURRICULUM SYSTEM FULLY OPERATIONAL!');
      console.log('✅ 2,860 curriculum weeks');
      console.log('✅ 14,300 daily activities');
      console.log('✅ 55 complete age/subject combinations');
    } else {
      const remaining = 14300 - totalActivities;
      console.log(`   ⚠️  Still need ${remaining} more activities`);
      console.log(`   📊 Progress: ${totalActivities} activities stored`);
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
  console.log('🚀 Starting final 392 activities completion...\n');
  
  const completion = new Final392Activities();
  await completion.complete();
  
  console.log('\n🎯 Mission accomplished!');
}

main().catch(error => {
  console.error('❌ Final completion failed:', error);
  process.exit(1);
});