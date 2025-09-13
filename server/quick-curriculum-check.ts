#!/usr/bin/env tsx

/**
 * Quick Curriculum Database Check
 * Fast verification of curriculum database status without timing out
 */

import { storage } from './storage';

const SUBJECTS = ['Math', 'Reading', 'Science', 'SocialStudies', 'Arts'];
const AGES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

async function quickCheck() {
  console.log('🔍 Quick Curriculum Database Check');
  console.log('=' + '='.repeat(60));
  
  let totalWeeks = 0;
  let completeCombinations = 0;
  let partialCombinations = 0;
  let emptyCombinations = 0;
  
  // Sample check - first few combinations to verify status quickly
  const sampleCombinations = [
    { age: 2, subject: 'Math' },
    { age: 3, subject: 'Science' },
    { age: 5, subject: 'Reading' },
    { age: 10, subject: 'Math' },
    { age: 11, subject: 'Arts' },
    { age: 12, subject: 'Reading' }
  ];
  
  console.log('\n📊 Sample Check (6 combinations):');
  for (const { age, subject } of sampleCombinations) {
    try {
      const weeks = await storage.getWeeks({ age, subject: subject as any });
      const status = weeks.length === 52 ? '✅' : weeks.length > 0 ? '⚠️' : '❌';
      console.log(`   Age ${age} ${subject}: ${status} ${weeks.length}/52 weeks`);
      
      if (weeks.length === 52) completeCombinations++;
      else if (weeks.length > 0) partialCombinations++;
      else emptyCombinations++;
      
      totalWeeks += weeks.length;
    } catch (error) {
      console.log(`   Age ${age} ${subject}: ❌ Error - ${error}`);
    }
  }
  
  console.log('\n📈 Sample Summary:');
  console.log(`   Complete: ${completeCombinations}/6`);
  console.log(`   Partial: ${partialCombinations}/6`);
  console.log(`   Empty: ${emptyCombinations}/6`);
  console.log(`   Total weeks in sample: ${totalWeeks}`);
  
  // Full count (efficient aggregation)
  console.log('\n🔢 Full Database Count:');
  try {
    let totalDbWeeks = 0;
    let fullCompleteCount = 0;
    let fullPartialCount = 0;
    let fullEmptyCount = 0;
    
    for (const age of AGES) {
      for (const subject of SUBJECTS) {
        const weeks = await storage.getWeeks({ age, subject: subject as any });
        totalDbWeeks += weeks.length;
        
        if (weeks.length === 52) fullCompleteCount++;
        else if (weeks.length > 0) fullPartialCount++;
        else fullEmptyCount++;
      }
    }
    
    console.log(`   Total curriculum weeks: ${totalDbWeeks}/2860 (${Math.round((totalDbWeeks/2860)*100)}%)`);
    console.log(`   Complete combinations: ${fullCompleteCount}/55`);
    console.log(`   Partial combinations: ${fullPartialCount}/55`);
    console.log(`   Empty combinations: ${fullEmptyCount}/55`);
    
    // Generator readiness check
    const needsWork = fullPartialCount + fullEmptyCount;
    console.log(`\n🎯 Generator Status:`);
    console.log(`   Combinations needing work: ${needsWork}/55`);
    console.log(`   Ready to complete: ${needsWork > 0 ? 'YES' : 'NO'}`);
    
    if (fullCompleteCount === 55) {
      console.log('\n🎉 SUCCESS: All 55 combinations complete!');
    } else {
      console.log(`\n⚠️  Missing: ${55 - fullCompleteCount} combinations need completion`);
    }
    
  } catch (error) {
    console.error('❌ Full count failed:', error);
  }
}

quickCheck().then(() => {
  console.log('\n✅ Quick check complete');
  process.exit(0);
}).catch(error => {
  console.error('❌ Quick check failed:', error);
  process.exit(1);
});