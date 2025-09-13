#!/usr/bin/env tsx

/**
 * Force Repair Age 4 Science Corruption
 * 
 * Specifically targets and repairs the Age 4 Science curriculum
 * that currently has only 53/260 activities instead of 260.
 */

import { storage } from './storage';
import { curriculumGenerator } from './services/curriculum-generator';

async function forceRepairAge4Science() {
  console.log('🚨 FORCE REPAIRING Age 4 Science Corruption');
  console.log('='.repeat(60));
  
  try {
    // Step 1: Verify current corruption
    console.log('📊 STEP 1: Verifying current corruption...');
    const currentWeeks = await storage.getWeeks({ age: 4, subject: 'Science' });
    console.log(`   Current weeks: ${currentWeeks.length}/52`);
    
    let currentActivities = 0;
    const weekBreakdown: Record<number, number> = {};
    
    for (const week of currentWeeks) {
      const activities = await storage.getDailyActivities(week.id);
      weekBreakdown[week.week_number] = activities.length;
      currentActivities += activities.length;
    }
    
    console.log(`   Current activities: ${currentActivities}/260`);
    console.log(`   ❌ CORRUPTION CONFIRMED - Age 4 Science has ${currentActivities} activities instead of 260`);
    
    // Step 2: Generate fresh curriculum
    console.log('\n🔄 STEP 2: Generating fresh Age 4 Science curriculum...');
    const generated = curriculumGenerator.generateCurriculum({
      age: 4,
      subject: 'Science',
      ageGroup: '2-4'
    });
    
    console.log(`   Generated: ${generated.weeks.length} weeks, ${generated.activities.length} activities`);
    
    // Step 3: Store weeks (upsert overwrites existing)
    console.log('\n💾 STEP 3: Storing weeks...');
    const storedWeeks = await storage.batchUpsertWeeks(generated.weeks);
    console.log(`   Stored: ${storedWeeks.length} weeks`);
    
    // Step 4: Map activities to stored week IDs deterministically
    console.log('\n🔗 STEP 4: Mapping activities to weeks...');
    const weekNumberToIdMap = new Map<number, string>();
    storedWeeks.sort((a, b) => a.week_number - b.week_number);
    storedWeeks.forEach(week => {
      weekNumberToIdMap.set(week.week_number, week.id);
    });
    
    // Map activities using week_number for deterministic mapping
    const activitiesWithWeekIds = generated.activities.map((activity, index) => {
      const weekNumber = Math.floor(index / 5) + 1; // Week 1-52
      const weekId = weekNumberToIdMap.get(weekNumber);
      
      if (!weekId) {
        throw new Error(`Cannot find week ID for week_number ${weekNumber}`);
      }
      
      return {
        ...activity,
        week_id: weekId
      };
    });
    
    console.log(`   Mapped ${activitiesWithWeekIds.length} activities to weeks`);
    
    // Step 5: Store activities (upsert overwrites existing)
    console.log('\n💾 STEP 5: Storing activities...');
    const storedActivities = await storage.batchUpsertDaily(activitiesWithWeekIds);
    console.log(`   Stored: ${storedActivities.length} activities`);
    
    // Step 6: Verify repair success
    console.log('\n✅ STEP 6: Verifying repair success...');
    const verifyWeeks = await storage.getWeeks({ age: 4, subject: 'Science' });
    
    let verifyActivities = 0;
    const verifyBreakdown: Record<number, number> = {};
    
    for (const week of verifyWeeks) {
      const activities = await storage.getDailyActivities(week.id);
      verifyBreakdown[week.week_number] = activities.length;
      verifyActivities += activities.length;
    }
    
    console.log(`   Verification: ${verifyWeeks.length}/52 weeks, ${verifyActivities}/260 activities`);
    
    if (verifyWeeks.length === 52 && verifyActivities === 260) {
      console.log('   ✅ REPAIR SUCCESSFUL!');
      console.log(`   ✅ Age 4 Science now has 260/260 activities`);
      
      // Check for any incorrect week activity counts
      const incorrectWeeks = Object.entries(verifyBreakdown).filter(([_, count]) => count !== 5);
      if (incorrectWeeks.length === 0) {
        console.log('   ✅ All weeks have exactly 5 activities');
      } else {
        console.log(`   ⚠️  ${incorrectWeeks.length} weeks have incorrect activity counts`);
        incorrectWeeks.forEach(([week, count]) => {
          console.log(`      Week ${week}: ${count} activities`);
        });
      }
    } else {
      console.log('   ❌ REPAIR FAILED');
      console.log(`   ❌ Still has ${verifyActivities}/260 activities`);
      throw new Error('Repair verification failed');
    }
    
    console.log('\n🎉 AGE 4 SCIENCE CORRUPTION REPAIR COMPLETE');
    console.log(`   Before: ${currentActivities}/260 activities`);
    console.log(`   After: ${verifyActivities}/260 activities`);
    console.log('='.repeat(60));
    
  } catch (error) {
    console.error('❌ Repair failed:', error);
    throw error;
  }
}

// Execute repair
forceRepairAge4Science()
  .then(() => {
    console.log('\n✅ SUCCESS: Age 4 Science corruption has been repaired');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ FAILURE: Age 4 Science repair failed', error);
    process.exit(1);
  });