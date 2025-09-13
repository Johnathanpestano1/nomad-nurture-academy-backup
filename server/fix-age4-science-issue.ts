#!/usr/bin/env tsx

/**
 * FIX AGE 4 SCIENCE DATA CORRUPTION
 * 
 * Verification found: Age 4 Science has 52/52 weeks but only 12/260 activities
 * This script diagnoses and fixes this specific data corruption issue.
 */

import { curriculumGenerator } from './services/curriculum-generator';
import { storage } from './storage';

async function fixAge4ScienceIssue() {
  console.log('🔧 FIXING AGE 4 SCIENCE DATA CORRUPTION');
  console.log('=' + '='.repeat(50));
  
  const age = 4;
  const subject = 'Science';
  
  try {
    // 1. Diagnose the current state
    console.log('🔍 Phase 1: Diagnosing current state...');
    const weeks = await storage.getWeeks({ age, subject });
    console.log(`   Found ${weeks.length} weeks for Age ${age} ${subject}`);
    
    let totalActivities = 0;
    const weekDetails: { weekNumber: number; weekId: string; activities: number }[] = [];
    
    for (const week of weeks) {
      const activities = await storage.getDailyActivities(week.id);
      weekDetails.push({
        weekNumber: week.week_number,
        weekId: week.id,
        activities: activities.length
      });
      totalActivities += activities.length;
    }
    
    console.log(`   Total activities found: ${totalActivities}/260`);
    console.log(`   Issue confirmed: Missing ${260 - totalActivities} activities`);
    
    // 2. Show weeks with missing activities
    console.log('\n📊 Phase 2: Analyzing week activity counts...');
    const problematicWeeks = weekDetails.filter(w => w.activities !== 5);
    console.log(`   Weeks with correct activity count (5): ${weekDetails.length - problematicWeeks.length}`);
    console.log(`   Weeks with incorrect activity count: ${problematicWeeks.length}`);
    
    if (problematicWeeks.length > 0) {
      console.log('   Problematic weeks:');
      problematicWeeks.forEach(week => {
        console.log(`     Week ${week.weekNumber}: ${week.activities}/5 activities`);
      });
    }
    
    // 3. Generate complete curriculum for Age 4 Science
    console.log('\n🔄 Phase 3: Regenerating Age 4 Science curriculum...');
    const generated = curriculumGenerator.generateCurriculum({
      age: 4,
      subject: 'Science',
      ageGroup: '2-4'
    });
    
    console.log(`   Generated: ${generated.weeks.length} weeks, ${generated.activities.length} activities`);
    
    // 4. Store the complete curriculum (upsert will fix missing activities)
    console.log('\n💾 Phase 4: Storing corrected curriculum...');
    const storedWeeks = await storage.batchUpsertWeeks(generated.weeks);
    console.log(`   ✅ Stored/Updated ${storedWeeks.length} weeks`);
    
    // Map activities using deterministic week_number mapping
    const sortedStoredWeeks = storedWeeks.sort((a, b) => a.week_number - b.week_number);
    const weekNumberToIdMap = new Map<number, string>();
    sortedStoredWeeks.forEach(week => {
      weekNumberToIdMap.set(week.week_number, week.id);
    });
    
    const activitiesWithWeekIds = generated.activities.map((activity, index) => {
      const weekNumber = Math.floor(index / 5) + 1;
      const weekId = weekNumberToIdMap.get(weekNumber);
      
      if (!weekId) {
        throw new Error(`Cannot find stored week ID for week_number ${weekNumber}`);
      }
      
      return {
        ...activity,
        week_id: weekId
      };
    });
    
    const storedActivities = await storage.batchUpsertDaily(activitiesWithWeekIds);
    console.log(`   ✅ Stored/Updated ${storedActivities.length} activities`);
    
    // 5. Final verification
    console.log('\n✅ Phase 5: Final verification...');
    const finalWeeks = await storage.getWeeks({ age, subject });
    let finalActivities = 0;
    
    for (const week of finalWeeks) {
      const activities = await storage.getDailyActivities(week.id);
      finalActivities += activities.length;
    }
    
    console.log(`   Final result: ${finalWeeks.length}/52 weeks, ${finalActivities}/260 activities`);
    
    if (finalWeeks.length === 52 && finalActivities === 260) {
      console.log('🎉 SUCCESS: Age 4 Science data corruption FIXED!');
      console.log('   All 52 weeks now have complete activities (260 total)');
    } else {
      console.error('❌ FAILED: Age 4 Science still has data issues after repair attempt');
    }
    
  } catch (error) {
    console.error(`❌ Error fixing Age 4 Science:`, error);
  }
}

fixAge4ScienceIssue().then(() => {
  console.log('\n✅ Age 4 Science fix attempt completed');
  process.exit(0);
}).catch(error => {
  console.error('❌ Age 4 Science fix failed:', error);
  process.exit(1);
});