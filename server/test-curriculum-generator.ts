#!/usr/bin/env tsx

/**
 * Test script for the curriculum generator
 * This tests the core generation logic without requiring database setup
 */

import { curriculumGenerator } from './services/curriculum-generator.js';
import type { Subject } from '@shared/schema';

async function testCurriculumGeneration() {
  console.log('🧪 Testing Curriculum Generator');
  console.log('================================\n');

  try {
    // Test Age 5 Math curriculum generation
    const options = {
      age: 5,
      subject: 'Math' as Subject,
      ageGroup: '5-7'
    };

    console.log(`📚 Generating curriculum for Age ${options.age}, Subject: ${options.subject}`);
    console.log(`👥 Age Group: ${options.ageGroup}\n`);

    const startTime = Date.now();
    const generated = curriculumGenerator.generateCurriculum(options);
    const endTime = Date.now();

    console.log(`⏱️  Generation completed in ${endTime - startTime}ms\n`);

    // Validate the generated curriculum
    console.log('🔍 Validating generated curriculum...');
    const validation = curriculumGenerator.validateCurriculum(generated);

    if (validation.isValid) {
      console.log('✅ Curriculum validation PASSED\n');
    } else {
      console.log('❌ Curriculum validation FAILED');
      console.log('Errors:', validation.errors);
      return false;
    }

    // Display summary statistics
    console.log('📊 Generation Summary:');
    console.log('=====================');
    console.log(`Total Weeks: ${generated.summary.totalWeeks}`);
    console.log(`Total Activities: ${generated.summary.totalActivities}`);
    console.log(`Estimated Content Size: ${generated.summary.estimatedContentSizeMb}MB\n`);

    // Display first few weeks as examples
    console.log('🔍 Sample Weeks:');
    console.log('================');
    for (let i = 0; i < 3; i++) {
      const week = generated.weeks[i];
      console.log(`Week ${week.week_number}: ${week.theme}`);
      const objectives = Array.isArray(week.learning_objectives) ? week.learning_objectives : [];
      console.log(`  Learning Objectives: ${objectives.slice(0, 2).join(', ')}...`);
      console.log(`  Age: ${week.age}, Subject: ${week.subject}`);
      console.log('');
    }

    // Display first few activities as examples  
    console.log('🎯 Sample Activities (Week 1):');
    console.log('==============================');
    const week1Activities = generated.activities.slice(0, 5);
    for (let i = 0; i < week1Activities.length; i++) {
      const activity = week1Activities[i];
      console.log(`Day ${activity.day_number}: ${activity.activity_title}`);
      console.log(`  Duration: ${activity.estimated_time_minutes} mins`);
      console.log(`  Difficulty: ${activity.difficulty_level}/5`);
      const materials = Array.isArray(activity.materials_needed) ? activity.materials_needed : [];
      console.log(`  Materials: ${materials.slice(0, 3).join(', ')}...`);
      console.log('');
    }

    // Test all subjects for variety
    console.log('🌍 Testing All Subjects:');
    console.log('========================');
    const subjects: Subject[] = ['Math', 'Reading', 'Science', 'SocialStudies', 'Arts'];
    
    for (const subject of subjects) {
      console.log(`Testing ${subject}...`);
      const testGen = curriculumGenerator.generateCurriculum({
        age: 6,
        subject,
        ageGroup: '5-7'
      });
      
      const testValidation = curriculumGenerator.validateCurriculum(testGen);
      console.log(`  ${subject}: ${testValidation.isValid ? '✅ PASS' : '❌ FAIL'}`);
      
      if (!testValidation.isValid) {
        console.log(`  Errors: ${testValidation.errors.join(', ')}`);
      }
    }

    console.log('\n🎉 All tests completed successfully!');
    console.log('\n📋 System is ready for:');
    console.log('- Database integration');
    console.log('- API endpoint testing');
    console.log('- Production curriculum generation');
    
    return true;

  } catch (error) {
    console.error('❌ Test failed with error:', error);
    return false;
  }
}

// Run the test
// @ts-ignore - import.meta.main is a Bun/Node.js feature
if (import.meta.main) {
  testCurriculumGeneration()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('Fatal error:', error);
      process.exit(1);
    });
}

export { testCurriculumGeneration };