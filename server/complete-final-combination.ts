#!/usr/bin/env tsx

/**
 * Complete Final Curriculum Combination
 * Specifically targets Age 12 Reading to complete the last partial combination
 */

import { curriculumGenerator } from './services/curriculum-generator';
import { storage } from './storage';

async function completeFinalCombination() {
  console.log('🎯 Completing Final Curriculum Combination');
  console.log('=' + '='.repeat(50));
  
  const age = 12;
  const subject = 'Reading';
  
  try {
    console.log(`🔄 Generating: Age ${age}, Subject ${subject}`);
    
    // Check current status
    const existingWeeks = await storage.getWeeks({ age, subject });
    console.log(`📊 Current status: ${existingWeeks.length}/52 weeks`);
    
    if (existingWeeks.length === 52) {
      console.log(`✅ Already complete!`);
      return;
    }
    
    // Generate curriculum for Age 12 Reading
    const generated = curriculumGenerator.generateCurriculum({
      age: 12,
      subject: 'Reading',
      ageGroup: '8-12'
    });
    
    // Validate generated content
    const validation = curriculumGenerator.validateCurriculum(generated);
    if (!validation.isValid) {
      console.error(`❌ Validation failed:`, validation.errors);
      return;
    }
    
    console.log(`📚 Generated ${generated.weeks.length} weeks, ${generated.activities.length} activities`);
    
    // Store weeks
    const storedWeeks = await storage.batchUpsertWeeks(generated.weeks);
    console.log(`✅ Stored ${storedWeeks.length} weeks`);
    
    // CRITICAL FIX: Map activities to stored week IDs using deterministic week_number matching
    // Sort stored weeks by week_number to ensure deterministic ordering
    const sortedStoredWeeks = storedWeeks.sort((a, b) => a.week_number - b.week_number);
    
    // Create a map of week_number to week_id for efficient lookup
    const weekNumberToIdMap = new Map<number, string>();
    sortedStoredWeeks.forEach(week => {
      weekNumberToIdMap.set(week.week_number, week.id);
    });
    
    // Map activities using week_number instead of array indices
    const activitiesWithWeekIds = generated.activities.map((activity, index) => {
      const weekNumber = Math.floor(index / 5) + 1; // Week 1-52 (add 1 because index starts at 0)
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
    console.log(`✅ Stored ${storedActivities.length} activities`);
    
    // Final verification
    if (storedWeeks.length === 52 && storedActivities.length === 260) {
      console.log(`🎉 SUCCESS: Age ${age} ${subject} now complete!`);
      console.log(`📊 Final: 52/52 weeks, 260/260 activities`);
    } else {
      console.error(`❌ Completion failed: ${storedWeeks.length} weeks, ${storedActivities.length} activities`);
    }
    
  } catch (error) {
    console.error(`❌ Error completing Age ${age} ${subject}:`, error);
  }
}

completeFinalCombination().then(() => {
  console.log('\n✅ Final combination completion attempt finished');
  process.exit(0);
}).catch(error => {
  console.error('❌ Final combination completion failed:', error);
  process.exit(1);
});