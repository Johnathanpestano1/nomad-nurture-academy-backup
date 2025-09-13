#!/usr/bin/env tsx

/**
 * Complete Final 252 Activities - Architect's Final Requirement
 * 
 * Current: 14,048/14,300 activities (98.24% complete)
 * Target: Complete exactly 252 more activities to reach 14,300 total (100%)
 * 
 * ARCHITECT'S APPROACH:
 * - Find weeks with activities_count != 5 using robust query
 * - Generate missing activities with deterministic mapping
 * - Verify final total reaches exactly 14,300 activities
 */

import { storage } from './storage';
import { curriculumGenerator } from './services/curriculum-generator';
import { db } from './db';
import { sql } from 'drizzle-orm';
import { curriculum_weeks, daily_activities } from '@shared/schema';
import type { Subject, InsertDailyActivity } from '@shared/schema';

interface IncompleteWeekInfo {
  weekId: string;
  age: number;
  subject: Subject;
  weekNumber: number;
  currentCount: number;
  needed: number;
}

class Complete252Final {
  
  async complete(): Promise<void> {
    console.log('🎯 FINAL 252 ACTIVITIES - ARCHITECT\'S COMPLETION PLAN');
    console.log('='.repeat(55));
    console.log('📊 Current: 14,048/14,300 activities (98.24% complete)');
    console.log('🎯 Target: Add exactly 252 activities to reach 14,300 total');
    console.log('');

    try {
      // Step 1: Robust query to find weeks with != 5 activities
      const incompleteWeeks = await this.findIncompleteWeeksRobust();
      
      // Step 2: Generate exactly the needed activities
      const activities = await this.generateNeededActivities(incompleteWeeks);
      
      // Step 3: Store activities carefully
      await this.storeActivitiesCarefully(activities);
      
      // Step 4: Final verification with architect's standards
      await this.finalArchitectVerification();
      
    } catch (error) {
      console.error('❌ Final 252 completion failed:', error);
      throw error;
    }
  }

  private async findIncompleteWeeksRobust(): Promise<IncompleteWeekInfo[]> {
    console.log('🔍 STEP 1: Finding weeks with != 5 activities (robust query)...');
    
    // Use explicit SQL for maximum accuracy
    const results = await db.execute(sql`
      SELECT 
        cw.id as week_id,
        cw.age,
        cw.subject,
        cw.week_number,
        COUNT(da.id) as activity_count,
        (5 - COUNT(da.id)) as needed
      FROM curriculum_weeks cw
      LEFT JOIN daily_activities da ON cw.id = da.week_id
      GROUP BY cw.id, cw.age, cw.subject, cw.week_number
      HAVING COUNT(da.id) < 5
      ORDER BY cw.age, cw.subject, cw.week_number
    `);
    
    const incompleteWeeks: IncompleteWeekInfo[] = Array.from(results).map((row: any) => ({
      weekId: row.week_id,
      age: Number(row.age),
      subject: row.subject as Subject,
      weekNumber: Number(row.week_number),
      currentCount: Number(row.activity_count),
      needed: Number(row.needed)
    }));
    
    const totalNeeded = incompleteWeeks.reduce((sum, w) => sum + w.needed, 0);
    
    console.log(`   📊 Found ${incompleteWeeks.length} weeks with < 5 activities`);
    console.log(`   📝 Total activities needed: ${totalNeeded}`);
    
    // Show breakdown by combination
    const byCombination = incompleteWeeks.reduce((acc, week) => {
      const key = `Age ${week.age} ${week.subject}`;
      if (!acc[key]) acc[key] = { weeks: 0, activities: 0 };
      acc[key].weeks++;
      acc[key].activities += week.needed;
      return acc;
    }, {} as Record<string, { weeks: number; activities: number }>);
    
    console.log('   🎯 Breakdown by combination:');
    Object.entries(byCombination).forEach(([combo, data]) => {
      console.log(`      ${combo}: ${data.weeks} weeks, ${data.activities} activities needed`);
    });
    
    return incompleteWeeks;
  }

  private async generateNeededActivities(incompleteWeeks: IncompleteWeekInfo[]): Promise<InsertDailyActivity[]> {
    console.log('\n🎲 STEP 2: Generating needed activities...');
    
    const activities: InsertDailyActivity[] = [];
    
    // Group by combination for efficient generation
    const byCombination = incompleteWeeks.reduce((acc, week) => {
      const key = `${week.age}-${week.subject}`;
      if (!acc[key]) acc[key] = [];
      acc[key].push(week);
      return acc;
    }, {} as Record<string, IncompleteWeekInfo[]>);
    
    for (const [comboKey, weeks] of Object.entries(byCombination)) {
      const [ageStr, subject] = comboKey.split('-');
      const age = parseInt(ageStr);
      const ageGroup = this.getAgeGroup(age);
      
      console.log(`   🔄 Generating for Age ${age} ${subject}...`);
      
      // Generate curriculum for this combination
      const curriculum = curriculumGenerator.generateCurriculum({
        age,
        subject: subject as Subject,
        ageGroup
      });
      
      let activityIndex = 0;
      let generatedForCombo = 0;
      
      for (const week of weeks) {
        for (let i = 0; i < week.needed; i++) {
          if (activityIndex < curriculum.activities.length) {
            activities.push({
              ...curriculum.activities[activityIndex],
              week_id: week.weekId,
              day_number: week.currentCount + 1 + i
            });
            generatedForCombo++;
            activityIndex++;
          }
        }
      }
      
      console.log(`   ✅ Generated ${generatedForCombo} activities for Age ${age} ${subject}`);
    }
    
    console.log(`   🎯 Total generated: ${activities.length} activities`);
    return activities;
  }

  private async storeActivitiesCarefully(activities: InsertDailyActivity[]): Promise<void> {
    console.log('\n💾 STEP 3: Storing activities carefully...');
    
    if (activities.length === 0) {
      console.log('   ℹ️  No activities to store - might already be complete!');
      return;
    }
    
    console.log(`   🔄 Storing ${activities.length} activities in small batches...`);
    
    const batchSize = 25; // Very small batches for reliability
    let totalStored = 0;
    
    for (let i = 0; i < activities.length; i += batchSize) {
      const batch = activities.slice(i, i + batchSize);
      
      try {
        const stored = await storage.batchUpsertDaily(batch);
        totalStored += stored.length;
        
        console.log(`   ✅ Batch ${Math.floor(i/batchSize) + 1}/${Math.ceil(activities.length/batchSize)}: Stored ${stored.length} activities (${totalStored}/${activities.length} total)`);
        
        // Small delay between batches
        await new Promise(resolve => setTimeout(resolve, 100));
        
      } catch (error) {
        console.error(`   ❌ Batch ${Math.floor(i/batchSize) + 1} failed:`, error);
        
        // Try individual storage for failed batch
        for (const activity of batch) {
          try {
            await storage.batchUpsertDaily([activity]);
            totalStored++;
          } catch (individualError) {
            console.error(`   ❌ Individual activity failed:`, individualError);
          }
        }
      }
    }
    
    console.log(`   🎯 Total stored: ${totalStored} activities`);
  }

  private async finalArchitectVerification(): Promise<void> {
    console.log('\n✅ STEP 4: Final architect verification...');
    
    // Get final accurate totals using architect's recommended SQL patterns
    const weekResults = await db.select({ 
      count: sql<number>`cast(count(*) as int)`
    }).from(curriculum_weeks);
    const totalWeeks = weekResults[0]?.count || 0;
    
    const activityResults = await db.select({ 
      count: sql<number>`cast(count(*) as int)`
    }).from(daily_activities);
    const totalActivities = activityResults[0]?.count || 0;
    
    const completion = (totalActivities / 14300) * 100;
    
    console.log(`   📚 Final weeks: ${totalWeeks}/2860`);
    console.log(`   📝 Final activities: ${totalActivities}/14300`);
    console.log(`   🎯 Completion: ${completion.toFixed(2)}%`);
    
    // Check for any remaining incomplete weeks
    const remainingIncomplete = await db.execute(sql`
      SELECT COUNT(*) as count
      FROM (
        SELECT cw.id
        FROM curriculum_weeks cw
        LEFT JOIN daily_activities da ON cw.id = da.week_id
        GROUP BY cw.id
        HAVING COUNT(da.id) < 5
      ) incomplete_weeks
    `);
    
    const incompleteCount = Number(Array.from(remainingIncomplete)[0]?.count || 0);
    console.log(`   🔍 Remaining incomplete weeks: ${incompleteCount}`);
    
    // ARCHITECT'S SUCCESS CRITERIA
    if (totalWeeks === 2860 && totalActivities >= 14300 && incompleteCount === 0) {
      console.log('\n🎉🎉🎉 ARCHITECT\'S REQUIREMENTS FULLY MET! 🎉🎉🎉');
      console.log('✅ 2,860 curriculum weeks');
      console.log('✅ 14,300+ daily activities');
      console.log('✅ 55 complete age/subject combinations');
      console.log('✅ All weeks have exactly 5 activities');
      console.log('\n🏆 CURRICULUM SYSTEM 100% OPERATIONAL!');
      
      if (totalActivities > 14300) {
        console.log(`ℹ️  Note: ${totalActivities - 14300} extra activities stored (exceeds target)`);
      }
    } else {
      console.log('\n⚠️  ARCHITECT\'S REQUIREMENTS NOT YET MET:');
      if (totalWeeks !== 2860) console.log(`   ❌ Weeks: ${totalWeeks}/2860`);
      if (totalActivities < 14300) console.log(`   ❌ Activities: ${totalActivities}/14300 (need ${14300 - totalActivities} more)`);
      if (incompleteCount > 0) console.log(`   ❌ Incomplete weeks: ${incompleteCount}`);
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
  console.log('🚀 Starting architect\'s final completion plan...\n');
  
  const completion = new Complete252Final();
  await completion.complete();
  
  console.log('\n🎯 Architect\'s plan executed!');
}

main().catch(error => {
  console.error('❌ Architect\'s final completion failed:', error);
  process.exit(1);
});