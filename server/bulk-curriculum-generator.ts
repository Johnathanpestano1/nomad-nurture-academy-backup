#!/usr/bin/env tsx

/**
 * Bulk Curriculum Generator
 * 
 * Generates comprehensive 12-month curriculum content for all ages and subjects.
 * Bypasses HTTP endpoints and uses services directly for maximum efficiency.
 * 
 * Coverage:
 * - Ages: 2-12 (11 individual ages)
 * - Subjects: Math, Reading, Science, SocialStudies, Arts, ElectiveClimate, ElectiveNutrition, ElectiveFinance (8 subjects)  
 * - Total: 88 age/subject combinations
 * - Output: 52 weeks + 260 daily activities per combination
 */

import { curriculumGenerator } from './services/curriculum-generator';
import { storage } from './storage';
import type { Subject } from '@shared/schema';

interface GenerationProgress {
  totalCombinations: number;
  completed: number;
  failed: number;
  currentAge: number;
  currentSubject: string;
  startTime: Date;
}

class BulkCurriculumGenerator {
  private progress: GenerationProgress;
  private subjects: Subject[] = ['Math', 'Reading', 'Science', 'SocialStudies', 'Arts', 'ElectiveClimate', 'ElectiveNutrition', 'ElectiveFinance'];
  private ages: number[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  constructor() {
    this.progress = {
      totalCombinations: this.ages.length * this.subjects.length, // 88
      completed: 0,
      failed: 0,
      currentAge: 0,
      currentSubject: '',
      startTime: new Date()
    };
  }

  /**
   * Generate age group mapping (required by curriculum generator)
   */
  private getAgeGroup(age: number): string {
    if (age >= 2 && age <= 4) return "2-4";
    if (age >= 5 && age <= 7) return "5-7";
    if (age >= 8 && age <= 12) return "8-12";
    throw new Error(`Invalid age: ${age}`);
  }

  /**
   * Generate curriculum for a single age/subject combination
   */
  private async generateSingleCurriculum(age: number, subject: Subject): Promise<boolean> {
    try {
      console.log(`🔄 Generating: Age ${age}, Subject ${subject}`);
      
      // Check if curriculum already exists and is complete
      const existingWeeks = await storage.getWeeks({ age, subject });
      if (existingWeeks.length === 52) {
        console.log(`✅ Curriculum already complete for Age ${age}, Subject ${subject} (52/52 weeks)`);
        return true;
      } else if (existingWeeks.length > 0) {
        console.log(`⚠️  Partial curriculum exists for Age ${age}, Subject ${subject} (${existingWeeks.length}/52 weeks) - regenerating complete set`);
        // Continue to regenerate the complete curriculum
      }

      // Get age group for generator
      const ageGroup = this.getAgeGroup(age);

      // Generate curriculum
      const generated = curriculumGenerator.generateCurriculum({
        age,
        subject,
        ageGroup
      });

      // Validate generated content
      const validation = curriculumGenerator.validateCurriculum(generated);
      if (!validation.isValid) {
        console.error(`❌ Validation failed for Age ${age}, Subject ${subject}:`, validation.errors);
        return false;
      }

      // Store weeks first
      const storedWeeks = await storage.batchUpsertWeeks(generated.weeks);
      console.log(`   📚 Stored ${storedWeeks.length} weeks`);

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
      console.log(`   📝 Stored ${storedActivities.length} activities`);

      // Final validation
      if (storedWeeks.length !== 52 || storedActivities.length !== 260) {
        console.error(`❌ Storage mismatch: ${storedWeeks.length} weeks, ${storedActivities.length} activities`);
        return false;
      }

      console.log(`✅ Successfully generated: Age ${age}, Subject ${subject}`);
      return true;

    } catch (error) {
      console.error(`❌ Error generating Age ${age}, Subject ${subject}:`, error);
      return false;
    }
  }

  /**
   * Print current progress status
   */
  private printProgress() {
    const { completed, failed, totalCombinations, currentAge, currentSubject, startTime } = this.progress;
    const elapsed = (Date.now() - startTime.getTime()) / 1000;
    const percentage = Math.round((completed / totalCombinations) * 100);
    
    console.log(`\n📊 PROGRESS: ${completed}/${totalCombinations} (${percentage}%) | Failed: ${failed} | Elapsed: ${elapsed.toFixed(1)}s`);
    console.log(`🎯 Current: Age ${currentAge}, Subject ${currentSubject}`);
    
    if (completed > 0) {
      const avgTimePerCombination = elapsed / completed;
      const remainingCombinations = totalCombinations - completed;
      const estimatedTimeRemaining = (remainingCombinations * avgTimePerCombination) / 60;
      console.log(`⏱️  Estimated time remaining: ${estimatedTimeRemaining.toFixed(1)} minutes`);
    }
    console.log('─'.repeat(60));
  }

  /**
   * Generate all curriculum combinations
   */
  async generateAll(): Promise<void> {
    console.log('🚀 Starting Bulk Curriculum Generation');
    console.log(`📋 Target: ${this.progress.totalCombinations} combinations`);
    console.log(`📚 Ages: ${this.ages.join(', ')}`);
    console.log(`🎓 Subjects: ${this.subjects.join(', ')}`);
    console.log('='.repeat(60));

    for (const age of this.ages) {
      for (const subject of this.subjects) {
        this.progress.currentAge = age;
        this.progress.currentSubject = subject;

        const success = await this.generateSingleCurriculum(age, subject);
        
        if (success) {
          this.progress.completed++;
        } else {
          this.progress.failed++;
        }

        // Print progress every 5 combinations
        if ((this.progress.completed + this.progress.failed) % 5 === 0) {
          this.printProgress();
        }

        // Small delay to prevent overwhelming the database
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    // Final report
    this.printFinalReport();
  }

  /**
   * Print final generation report
   */
  private printFinalReport() {
    const { completed, failed, totalCombinations, startTime } = this.progress;
    const elapsed = (Date.now() - startTime.getTime()) / 1000;
    
    console.log('\n🏁 BULK GENERATION COMPLETE');
    console.log('='.repeat(60));
    console.log(`✅ Successfully generated: ${completed}/${totalCombinations} combinations`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`⏱️  Total time: ${(elapsed / 60).toFixed(1)} minutes`);
    console.log(`📊 Success rate: ${Math.round((completed / totalCombinations) * 100)}%`);
    
    if (completed > 0) {
      const totalWeeks = completed * 52;
      const totalActivities = completed * 260;
      console.log(`📚 Total content generated:`);
      console.log(`   - ${totalWeeks} curriculum weeks`);
      console.log(`   - ${totalActivities} daily activities`);
    }
    
    if (failed > 0) {
      console.log(`\n⚠️  ${failed} combinations failed. Review the logs above for details.`);
    }
    
    console.log('\n🎯 Next steps:');
    console.log('   1. Verify database content with: npm run verify-curriculum');
    console.log('   2. Test curriculum delivery endpoints');
    console.log('   3. Run frontend integration tests');
  }

  /**
   * Verify current database state
   */
  async verifyDatabase(): Promise<void> {
    console.log('🔍 Verifying current database state...');
    
    try {
      const stats = {
        subjects: this.subjects,
        ages: this.ages,
        availability: {} as Record<string, Record<number, { weeks: number; activities: number }>>
      };

      for (const subject of this.subjects) {
        stats.availability[subject] = {};
        for (const age of this.ages) {
          const weeks = await storage.getWeeks({ age, subject });
          
          let totalActivities = 0;
          for (const week of weeks) {
            const activities = await storage.getDailyActivities(week.id);
            totalActivities += activities.length;
          }
          
          stats.availability[subject][age] = {
            weeks: weeks.length,
            activities: totalActivities
          };
        }
      }

      // Print verification results
      console.log('\n📊 Database Verification Results:');
      console.log('─'.repeat(80));
      
      for (const subject of this.subjects) {
        console.log(`\n📖 ${subject}:`);
        for (const age of this.ages) {
          const data = stats.availability[subject][age];
          const status = (data.weeks === 52 && data.activities === 260) ? '✅' : '❌';
          console.log(`   Age ${age.toString().padEnd(2)}: ${status} ${data.weeks} weeks, ${data.activities} activities`);
        }
      }

      // Summary
      let completeCount = 0;
      let totalWeeks = 0;
      let totalActivities = 0;
      
      for (const subject of this.subjects) {
        for (const age of this.ages) {
          const data = stats.availability[subject][age];
          totalWeeks += data.weeks;
          totalActivities += data.activities;
          if (data.weeks === 52 && data.activities === 260) {
            completeCount++;
          }
        }
      }

      console.log(`\n🎯 Summary:`);
      console.log(`   Complete combinations: ${completeCount}/${this.progress.totalCombinations}`);
      console.log(`   Total weeks: ${totalWeeks}`);
      console.log(`   Total activities: ${totalActivities}`);
      console.log(`   Success rate: ${Math.round((completeCount / this.progress.totalCombinations) * 100)}%`);

    } catch (error) {
      console.error('❌ Database verification failed:', error);
    }
  }
}

/**
 * Main execution function
 */
async function main() {
  const generator = new BulkCurriculumGenerator();
  
  // Parse command line arguments
  const command = process.argv[2];
  
  switch (command) {
    case 'generate':
    case undefined:
      await generator.generateAll();
      break;
      
    case 'verify':
      await generator.verifyDatabase();
      break;
      
    default:
      console.log('Usage:');
      console.log('  npm run bulk-generate        # Generate all curriculum');
      console.log('  npm run bulk-generate verify # Verify database content');
      break;
  }
  
  process.exit(0);
}

// Execute main function
main().catch(error => {
  console.error('❌ Bulk generation failed:', error);
  process.exit(1);
});

export { BulkCurriculumGenerator };