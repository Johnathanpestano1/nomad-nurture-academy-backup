import { db } from "./db";
import { concepts, activityConcepts, daily_activities, type InsertConcept, type InsertActivityConcept } from "@shared/schema";
import { eq, and } from "drizzle-orm";

// Core concept definitions for Math, Reading, and ElectiveClimate
const mathConcepts: InsertConcept[] = [
  // Early Math (Ages 2-4)
  { subject: "Math", name: "Number Recognition 1-10", description: "Identifying and naming numbers 1-10", ageMin: 2, ageMax: 4, difficultyBand: 1, prerequisites: [] },
  { subject: "Math", name: "Counting to 10", description: "Counting objects and understanding quantity", ageMin: 2, ageMax: 4, difficultyBand: 1, prerequisites: [] },
  { subject: "Math", name: "Shape Recognition", description: "Identifying basic shapes: circle, square, triangle", ageMin: 2, ageMax: 4, difficultyBand: 1, prerequisites: [] },
  { subject: "Math", name: "Size Comparison", description: "Understanding big/small, more/less concepts", ageMin: 2, ageMax: 4, difficultyBand: 1, prerequisites: [] },
  
  // Elementary Math (Ages 5-7)
  { subject: "Math", name: "Number Recognition 1-100", description: "Reading and writing numbers up to 100", ageMin: 5, ageMax: 7, difficultyBand: 2, prerequisites: ["Number Recognition 1-10"] },
  { subject: "Math", name: "Addition Facts to 10", description: "Memorizing basic addition combinations", ageMin: 5, ageMax: 7, difficultyBand: 2, prerequisites: ["Counting to 10"] },
  { subject: "Math", name: "Subtraction Facts to 10", description: "Understanding subtraction as inverse of addition", ageMin: 5, ageMax: 7, difficultyBand: 2, prerequisites: ["Addition Facts to 10"] },
  { subject: "Math", name: "Place Value Tens and Ones", description: "Understanding base-10 number system", ageMin: 5, ageMax: 7, difficultyBand: 3, prerequisites: ["Number Recognition 1-100"] },
  { subject: "Math", name: "Measurement Length", description: "Using non-standard units to measure length", ageMin: 5, ageMax: 7, difficultyBand: 2, prerequisites: ["Size Comparison"] },
  
  // Intermediate Math (Ages 8-10)
  { subject: "Math", name: "Multiplication Tables", description: "Memorizing multiplication facts 2-12", ageMin: 8, ageMax: 10, difficultyBand: 3, prerequisites: ["Addition Facts to 10"] },
  { subject: "Math", name: "Division Facts", description: "Understanding division as inverse of multiplication", ageMin: 8, ageMax: 10, difficultyBand: 3, prerequisites: ["Multiplication Tables"] },
  { subject: "Math", name: "Fractions Basics", description: "Understanding halves, quarters, thirds", ageMin: 8, ageMax: 10, difficultyBand: 4, prerequisites: ["Place Value Tens and Ones"] },
  { subject: "Math", name: "Decimal Notation", description: "Reading and writing decimal numbers", ageMin: 8, ageMax: 10, difficultyBand: 4, prerequisites: ["Place Value Tens and Ones"] },
  
  // Advanced Math (Ages 11-12)
  { subject: "Math", name: "Fraction Operations", description: "Adding, subtracting, multiplying fractions", ageMin: 11, ageMax: 12, difficultyBand: 5, prerequisites: ["Fractions Basics"] },
  { subject: "Math", name: "Percentage Calculations", description: "Converting between fractions, decimals, and percentages", ageMin: 11, ageMax: 12, difficultyBand: 4, prerequisites: ["Decimal Notation", "Fractions Basics"] },
  { subject: "Math", name: "Basic Algebra", description: "Solving simple equations with unknowns", ageMin: 11, ageMax: 12, difficultyBand: 5, prerequisites: ["Multiplication Tables", "Division Facts"] }
];

const readingConcepts: InsertConcept[] = [
  // Early Reading (Ages 2-4)
  { subject: "Reading", name: "Letter Recognition", description: "Identifying uppercase and lowercase letters", ageMin: 2, ageMax: 4, difficultyBand: 1, prerequisites: [] },
  { subject: "Reading", name: "Phonemic Awareness", description: "Recognizing sounds in spoken words", ageMin: 2, ageMax: 4, difficultyBand: 1, prerequisites: [] },
  { subject: "Reading", name: "Print Concepts", description: "Understanding that print carries meaning", ageMin: 2, ageMax: 4, difficultyBand: 1, prerequisites: [] },
  
  // Beginning Reading (Ages 5-7)
  { subject: "Reading", name: "Letter Sounds", description: "Connecting letters to their sounds (phonics)", ageMin: 5, ageMax: 7, difficultyBand: 2, prerequisites: ["Letter Recognition", "Phonemic Awareness"] },
  { subject: "Reading", name: "CVC Words", description: "Reading consonant-vowel-consonant words", ageMin: 5, ageMax: 7, difficultyBand: 2, prerequisites: ["Letter Sounds"] },
  { subject: "Reading", name: "Sight Words", description: "Recognizing high-frequency words instantly", ageMin: 5, ageMax: 7, difficultyBand: 2, prerequisites: ["Letter Recognition"] },
  { subject: "Reading", name: "Reading Fluency", description: "Reading smoothly with appropriate speed", ageMin: 5, ageMax: 7, difficultyBand: 3, prerequisites: ["CVC Words", "Sight Words"] },
  
  // Developing Reading (Ages 8-10)
  { subject: "Reading", name: "Reading Comprehension", description: "Understanding and retelling what was read", ageMin: 8, ageMax: 10, difficultyBand: 3, prerequisites: ["Reading Fluency"] },
  { subject: "Reading", name: "Vocabulary Development", description: "Learning new words through context", ageMin: 8, ageMax: 10, difficultyBand: 3, prerequisites: ["Reading Comprehension"] },
  { subject: "Reading", name: "Story Elements", description: "Identifying character, setting, plot", ageMin: 8, ageMax: 10, difficultyBand: 3, prerequisites: ["Reading Comprehension"] },
  { subject: "Reading", name: "Inference Skills", description: "Reading between the lines", ageMin: 8, ageMax: 10, difficultyBand: 4, prerequisites: ["Reading Comprehension"] },
  
  // Advanced Reading (Ages 11-12)
  { subject: "Reading", name: "Text Analysis", description: "Analyzing author's purpose and techniques", ageMin: 11, ageMax: 12, difficultyBand: 4, prerequisites: ["Story Elements", "Inference Skills"] },
  { subject: "Reading", name: "Compare and Contrast", description: "Comparing texts, characters, themes", ageMin: 11, ageMax: 12, difficultyBand: 4, prerequisites: ["Text Analysis"] },
  { subject: "Reading", name: "Critical Thinking", description: "Evaluating arguments and evidence", ageMin: 11, ageMax: 12, difficultyBand: 5, prerequisites: ["Text Analysis", "Inference Skills"] }
];

const climateEducationConcepts: InsertConcept[] = [
  // Basic Climate Awareness (Ages 5-7)
  { subject: "ElectiveClimate", name: "Weather Patterns", description: "Understanding basic weather types and changes", ageMin: 5, ageMax: 7, difficultyBand: 1, prerequisites: [] },
  { subject: "ElectiveClimate", name: "Seasons and Climate", description: "How seasons affect local environments", ageMin: 5, ageMax: 7, difficultyBand: 2, prerequisites: ["Weather Patterns"] },
  { subject: "ElectiveClimate", name: "Animal Habitats", description: "How animals adapt to different climates", ageMin: 5, ageMax: 7, difficultyBand: 2, prerequisites: ["Seasons and Climate"] },
  
  // Climate Systems (Ages 8-10)
  { subject: "ElectiveClimate", name: "Water Cycle", description: "Understanding evaporation, condensation, precipitation", ageMin: 8, ageMax: 10, difficultyBand: 3, prerequisites: ["Weather Patterns"] },
  { subject: "ElectiveClimate", name: "Greenhouse Effect", description: "How Earth's atmosphere traps heat", ageMin: 8, ageMax: 10, difficultyBand: 3, prerequisites: ["Seasons and Climate"] },
  { subject: "ElectiveClimate", name: "Renewable Energy", description: "Solar, wind, and water power sources", ageMin: 8, ageMax: 10, difficultyBand: 3, prerequisites: ["Greenhouse Effect"] },
  
  // Climate Action (Ages 11-12)
  { subject: "ElectiveClimate", name: "Climate Change Causes", description: "Human activities affecting global climate", ageMin: 11, ageMax: 12, difficultyBand: 4, prerequisites: ["Greenhouse Effect"] },
  { subject: "ElectiveClimate", name: "Sustainable Practices", description: "Individual and community actions for climate", ageMin: 11, ageMax: 12, difficultyBand: 4, prerequisites: ["Climate Change Causes", "Renewable Energy"] },
  { subject: "ElectiveClimate", name: "Global Climate Solutions", description: "International cooperation and technology solutions", ageMin: 11, ageMax: 12, difficultyBand: 5, prerequisites: ["Sustainable Practices"] }
];

// Sample activity-concept mappings - this would normally be much more extensive
const sampleActivityConceptMappings = [
  // Math activity mappings (examples)
  { activityTitle: "Counting Seashells", conceptName: "Counting to 10", weight: 0.8, isPrimary: true, baseDifficulty: 1 },
  { activityTitle: "Counting Seashells", conceptName: "Number Recognition 1-10", weight: 0.4, isPrimary: false, baseDifficulty: 1 },
  { activityTitle: "Thai Number Adventure", conceptName: "Number Recognition 1-100", weight: 0.9, isPrimary: true, baseDifficulty: 2 },
  { activityTitle: "Market Math", conceptName: "Addition Facts to 10", weight: 0.7, isPrimary: true, baseDifficulty: 2 },
  { activityTitle: "Market Math", conceptName: "Counting to 10", weight: 0.3, isPrimary: false, baseDifficulty: 1 },
  
  // Reading activity mappings
  { activityTitle: "Story Reading", conceptName: "Reading Fluency", weight: 0.8, isPrimary: true, baseDifficulty: 3 },
  { activityTitle: "Story Reading", conceptName: "Sight Words", weight: 0.5, isPrimary: false, baseDifficulty: 2 },
  { activityTitle: "Local Legend Reading", conceptName: "Reading Comprehension", weight: 0.9, isPrimary: true, baseDifficulty: 3 },
  { activityTitle: "Local Legend Reading", conceptName: "Vocabulary Development", weight: 0.6, isPrimary: false, baseDifficulty: 3 },
  
  // Climate education mappings
  { activityTitle: "Weather Tracking", conceptName: "Weather Patterns", weight: 1.0, isPrimary: true, baseDifficulty: 1 },
  { activityTitle: "Water Cycle Experiment", conceptName: "Water Cycle", weight: 0.9, isPrimary: true, baseDifficulty: 3 },
  { activityTitle: "Solar Panel Building", conceptName: "Renewable Energy", weight: 0.8, isPrimary: true, baseDifficulty: 3 },
  { activityTitle: "Solar Panel Building", conceptName: "Greenhouse Effect", weight: 0.4, isPrimary: false, baseDifficulty: 3 }
];

export class MasteryConceptSeeder {
  private conceptIdMap = new Map<string, string>();
  
  async seedConcepts() {
    console.log("🌱 Starting concept seeding for mastery engine...");
    
    try {
      // Step 1: Insert concepts
      const allConcepts = [...mathConcepts, ...readingConcepts, ...climateEducationConcepts];
      
      for (const concept of allConcepts) {
        // Check if concept already exists
        const [existingConcept] = await db
          .select()
          .from(concepts)
          .where(and(
            eq(concepts.subject, concept.subject),
            eq(concepts.name, concept.name)
          ));
        
        if (!existingConcept) {
          const [insertedConcept] = await db
            .insert(concepts)
            .values(concept)
            .returning();
          
          this.conceptIdMap.set(concept.name, insertedConcept.id);
          console.log(`✅ Created concept: ${concept.subject} - ${concept.name}`);
        } else {
          this.conceptIdMap.set(concept.name, existingConcept.id);
          console.log(`⏭️  Concept already exists: ${concept.subject} - ${concept.name}`);
        }
      }
      
      // Step 2: Update concept prerequisites (now that we have all IDs)
      await this.updatePrerequisites();
      
      // Step 3: Map activities to concepts
      await this.mapActivitiesToConcepts();
      
      console.log("🎉 Concept seeding completed successfully!");
      
      return {
        conceptsCreated: allConcepts.length,
        conceptIdMap: this.conceptIdMap,
        mappingsCreated: sampleActivityConceptMappings.length
      };
      
    } catch (error) {
      console.error("❌ Error during concept seeding:", error);
      throw error;
    }
  }
  
  private async updatePrerequisites() {
    console.log("📚 Updating concept prerequisites...");
    
    const prerequisiteUpdates = [
      { name: "Number Recognition 1-100", prerequisites: [this.conceptIdMap.get("Number Recognition 1-10")!] },
      { name: "Addition Facts to 10", prerequisites: [this.conceptIdMap.get("Counting to 10")!] },
      { name: "Subtraction Facts to 10", prerequisites: [this.conceptIdMap.get("Addition Facts to 10")!] },
      { name: "Place Value Tens and Ones", prerequisites: [this.conceptIdMap.get("Number Recognition 1-100")!] },
      { name: "Measurement Length", prerequisites: [this.conceptIdMap.get("Size Comparison")!] },
      { name: "Multiplication Tables", prerequisites: [this.conceptIdMap.get("Addition Facts to 10")!] },
      { name: "Division Facts", prerequisites: [this.conceptIdMap.get("Multiplication Tables")!] },
      { name: "Fractions Basics", prerequisites: [this.conceptIdMap.get("Place Value Tens and Ones")!] },
      { name: "Decimal Notation", prerequisites: [this.conceptIdMap.get("Place Value Tens and Ones")!] },
      { name: "Fraction Operations", prerequisites: [this.conceptIdMap.get("Fractions Basics")!] },
      { name: "Percentage Calculations", prerequisites: [this.conceptIdMap.get("Decimal Notation")!, this.conceptIdMap.get("Fractions Basics")!] },
      { name: "Basic Algebra", prerequisites: [this.conceptIdMap.get("Multiplication Tables")!, this.conceptIdMap.get("Division Facts")!] },
      
      // Reading prerequisites
      { name: "Letter Sounds", prerequisites: [this.conceptIdMap.get("Letter Recognition")!, this.conceptIdMap.get("Phonemic Awareness")!] },
      { name: "CVC Words", prerequisites: [this.conceptIdMap.get("Letter Sounds")!] },
      { name: "Sight Words", prerequisites: [this.conceptIdMap.get("Letter Recognition")!] },
      { name: "Reading Fluency", prerequisites: [this.conceptIdMap.get("CVC Words")!, this.conceptIdMap.get("Sight Words")!] },
      { name: "Reading Comprehension", prerequisites: [this.conceptIdMap.get("Reading Fluency")!] },
      { name: "Vocabulary Development", prerequisites: [this.conceptIdMap.get("Reading Comprehension")!] },
      { name: "Story Elements", prerequisites: [this.conceptIdMap.get("Reading Comprehension")!] },
      { name: "Inference Skills", prerequisites: [this.conceptIdMap.get("Reading Comprehension")!] },
      { name: "Text Analysis", prerequisites: [this.conceptIdMap.get("Story Elements")!, this.conceptIdMap.get("Inference Skills")!] },
      { name: "Compare and Contrast", prerequisites: [this.conceptIdMap.get("Text Analysis")!] },
      { name: "Critical Thinking", prerequisites: [this.conceptIdMap.get("Text Analysis")!, this.conceptIdMap.get("Inference Skills")!] },
      
      // Climate prerequisites
      { name: "Seasons and Climate", prerequisites: [this.conceptIdMap.get("Weather Patterns")!] },
      { name: "Animal Habitats", prerequisites: [this.conceptIdMap.get("Seasons and Climate")!] },
      { name: "Water Cycle", prerequisites: [this.conceptIdMap.get("Weather Patterns")!] },
      { name: "Greenhouse Effect", prerequisites: [this.conceptIdMap.get("Seasons and Climate")!] },
      { name: "Renewable Energy", prerequisites: [this.conceptIdMap.get("Greenhouse Effect")!] },
      { name: "Climate Change Causes", prerequisites: [this.conceptIdMap.get("Greenhouse Effect")!] },
      { name: "Sustainable Practices", prerequisites: [this.conceptIdMap.get("Climate Change Causes")!, this.conceptIdMap.get("Renewable Energy")!] },
      { name: "Global Climate Solutions", prerequisites: [this.conceptIdMap.get("Sustainable Practices")!] }
    ];
    
    for (const update of prerequisiteUpdates) {
      const conceptId = this.conceptIdMap.get(update.name);
      if (conceptId) {
        await db
          .update(concepts)
          .set({ prerequisites: update.prerequisites.filter(Boolean) })
          .where(eq(concepts.id, conceptId));
        
        console.log(`📋 Updated prerequisites for: ${update.name}`);
      }
    }
  }
  
  private async mapActivitiesToConcepts() {
    console.log("🔗 Mapping activities to concepts...");
    
    for (const mapping of sampleActivityConceptMappings) {
      // Find activity by title (this is a simplified approach)
      const [activity] = await db
        .select()
        .from(daily_activities)
        .where(eq(daily_activities.activity_title, mapping.activityTitle))
        .limit(1);
      
      if (!activity) {
        console.log(`⚠️  Activity not found: ${mapping.activityTitle}`);
        continue;
      }
      
      const conceptId = this.conceptIdMap.get(mapping.conceptName);
      if (!conceptId) {
        console.log(`⚠️  Concept not found: ${mapping.conceptName}`);
        continue;
      }
      
      // Check if mapping already exists
      const [existingMapping] = await db
        .select()
        .from(activityConcepts)
        .where(and(
          eq(activityConcepts.activityId, activity.id),
          eq(activityConcepts.conceptId, conceptId)
        ));
      
      if (!existingMapping) {
        const mappingData: InsertActivityConcept = {
          activityId: activity.id,
          conceptId: conceptId,
          weight: mapping.weight,
          baseDifficulty: mapping.baseDifficulty,
          isPrimary: mapping.isPrimary
        };
        
        await db.insert(activityConcepts).values(mappingData);
        console.log(`🔗 Mapped: ${mapping.activityTitle} → ${mapping.conceptName} (weight: ${mapping.weight})`);
      } else {
        console.log(`⏭️  Mapping already exists: ${mapping.activityTitle} → ${mapping.conceptName}`);
      }
    }
  }
  
  async getConceptStats() {
    const [mathCount] = await db
      .select({ count: db.fn.count().as("count") })
      .from(concepts)
      .where(eq(concepts.subject, "Math"));
    
    const [readingCount] = await db
      .select({ count: db.fn.count().as("count") })
      .from(concepts)
      .where(eq(concepts.subject, "Reading"));
    
    const [climateCount] = await db
      .select({ count: db.fn.count().as("count") })
      .from(concepts)
      .where(eq(concepts.subject, "ElectiveClimate"));
    
    const [mappingCount] = await db
      .select({ count: db.fn.count().as("count") })
      .from(activityConcepts);
    
    return {
      mathConcepts: mathCount.count,
      readingConcepts: readingCount.count,
      climateConcepts: climateCount.count,
      totalMappings: mappingCount.count
    };
  }
}

// Export for direct use
export const masteryConceptSeeder = new MasteryConceptSeeder();