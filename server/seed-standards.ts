import { db } from "./db";
import { standards_frameworks, standards, age_grade_mappings } from "@shared/schema";
import { eq, sql } from "drizzle-orm";
import { readFileSync } from "fs";
import { join } from "path";

// Types for the standards data structure
interface StandardsFrameworkData {
  code: string;
  name: string;
  country: string;
  url?: string;
  version?: string;
  description?: string;
}

interface AgeGradeMappingData {
  age: number;
  gradeBand: string;
  yearLevel?: string;
  isTypical?: boolean;
}

interface StandardData {
  code: string;
  title: string;
  description: string;
  subject: string;
  gradeBand: string;
  ageRange: string;
  tags?: string[];
  parentCode?: string;
  level?: number;
  isCore?: boolean;
}

interface StandardsJSONFile {
  framework: StandardsFrameworkData;
  ageGradeMappings: AgeGradeMappingData[];
  standards: StandardData[];
}

class StandardsSeeder {
  private standardsPath = join(process.cwd(), "content", "standards");

  /**
   * Load and parse a standards JSON file
   */
  private loadStandardsFile(filename: string): StandardsJSONFile {
    try {
      const filePath = join(this.standardsPath, filename);
      const fileContent = readFileSync(filePath, "utf-8");
      return JSON.parse(fileContent);
    } catch (error) {
      console.error(`Error loading standards file ${filename}:`, error);
      throw error;
    }
  }

  /**
   * Seed or update a standards framework
   */
  private async seedFramework(frameworkData: StandardsFrameworkData): Promise<string> {
    console.log(`  📋 Seeding framework: ${frameworkData.code}`);
    
    try {
      // Upsert framework
      const [framework] = await db
        .insert(standards_frameworks)
        .values({
          code: frameworkData.code,
          name: frameworkData.name,
          country: frameworkData.country,
          url: frameworkData.url,
          version: frameworkData.version,
          description: frameworkData.description,
          isActive: true,
          updatedAt: new Date()
        })
        .onConflictDoUpdate({
          target: standards_frameworks.code,
          set: {
            name: frameworkData.name,
            country: frameworkData.country,
            url: frameworkData.url,
            version: frameworkData.version,
            description: frameworkData.description,
            updatedAt: new Date()
          }
        })
        .returning();

      return framework.id;
    } catch (error) {
      console.error(`  ❌ Error seeding framework ${frameworkData.code}:`, error);
      throw error;
    }
  }

  /**
   * Seed age-to-grade mappings for a framework
   */
  private async seedAgeGradeMappings(
    frameworkId: string, 
    mappings: AgeGradeMappingData[]
  ): Promise<void> {
    console.log(`  🎯 Seeding ${mappings.length} age-grade mappings`);

    try {
      // Clear existing mappings for this framework
      await db
        .delete(age_grade_mappings)
        .where(eq(age_grade_mappings.frameworkId, frameworkId));

      // Insert new mappings
      if (mappings.length > 0) {
        await db
          .insert(age_grade_mappings)
          .values(
            mappings.map(mapping => ({
              frameworkId,
              age: mapping.age,
              gradeBand: mapping.gradeBand,
              yearLevel: mapping.yearLevel,
              isTypical: mapping.isTypical ?? true
            }))
          );
      }
    } catch (error) {
      console.error(`  ❌ Error seeding age-grade mappings:`, error);
      throw error;
    }
  }

  /**
   * Seed standards for a framework
   */
  private async seedStandards(
    frameworkId: string,
    standardsData: StandardData[]
  ): Promise<void> {
    console.log(`  📚 Seeding ${standardsData.length} standards`);

    try {
      // Clear existing standards for this framework
      await db
        .delete(standards)
        .where(eq(standards.frameworkId, frameworkId));

      // Insert standards in batches for performance
      const batchSize = 50;
      for (let i = 0; i < standardsData.length; i += batchSize) {
        const batch = standardsData.slice(i, i + batchSize);
        
        await db
          .insert(standards)
          .values(
            batch.map(standard => ({
              frameworkId,
              code: standard.code,
              title: standard.title,
              description: standard.description,
              subject: standard.subject,
              gradeBand: standard.gradeBand,
              ageRange: standard.ageRange,
              tags: standard.tags || [],
              parentCode: standard.parentCode,
              level: standard.level ?? 1,
              isCore: standard.isCore ?? true
            }))
          );

        console.log(`    ✓ Seeded batch ${Math.floor(i/batchSize) + 1}/${Math.ceil(standardsData.length/batchSize)}`);
      }
    } catch (error) {
      console.error(`  ❌ Error seeding standards:`, error);
      throw error;
    }
  }

  /**
   * Seed standards from a single JSON file
   */
  private async seedStandardsFile(filename: string): Promise<void> {
    console.log(`\n🌱 Processing ${filename}...`);

    try {
      // Load the standards file
      const data = this.loadStandardsFile(filename);
      
      // Seed the framework
      const frameworkId = await this.seedFramework(data.framework);
      
      // Seed age-grade mappings
      await this.seedAgeGradeMappings(frameworkId, data.ageGradeMappings);
      
      // Seed standards
      await this.seedStandards(frameworkId, data.standards);
      
      console.log(`  ✅ Successfully seeded ${data.framework.code}`);
    } catch (error) {
      console.error(`  ❌ Error processing ${filename}:`, error);
      throw error;
    }
  }

  /**
   * Seed all standards frameworks from JSON files
   */
  async seedAll(): Promise<void> {
    console.log("🚀 Starting curriculum standards seeding...\n");

    const standardsFiles = [
      'acara.json',
      'uk-key-stages.json', 
      'ccss.json',
      'ngss.json'
    ];

    try {
      for (const filename of standardsFiles) {
        await this.seedStandardsFile(filename);
      }

      // Print summary
      await this.printSummary();
      
      console.log("\n✅ All curriculum standards have been successfully seeded!");
    } catch (error) {
      console.error("\n❌ Failed to seed curriculum standards:", error);
      throw error;
    }
  }

  /**
   * Print seeding summary
   */
  private async printSummary(): Promise<void> {
    console.log("\n📊 Seeding Summary:");
    
    try {
      const [frameworksCount] = await db
        .select({ count: sql<number>`count(*)` })
        .from(standards_frameworks);

      const [standardsCount] = await db
        .select({ count: sql<number>`count(*)` })
        .from(standards);

      const [mappingsCount] = await db
        .select({ count: sql<number>`count(*)` })
        .from(age_grade_mappings);

      console.log(`  📋 Frameworks: ${frameworksCount.count}`);
      console.log(`  📚 Standards: ${standardsCount.count}`);
      console.log(`  🎯 Age-Grade Mappings: ${mappingsCount.count}`);

      // Show breakdown by framework
      const frameworkBreakdown = await db
        .select({
          code: standards_frameworks.code,
          name: standards_frameworks.name,
          standardsCount: sql<number>`count(${standards.id})`,
        })
        .from(standards_frameworks)
        .leftJoin(standards, eq(standards_frameworks.id, standards.frameworkId))
        .groupBy(standards_frameworks.id, standards_frameworks.code, standards_frameworks.name)
        .orderBy(standards_frameworks.code);

      console.log("\n  📋 Framework Breakdown:");
      for (const framework of frameworkBreakdown) {
        console.log(`    ${framework.code}: ${framework.standardsCount} standards`);
      }
    } catch (error) {
      console.error("Error generating summary:", error);
    }
  }

  /**
   * Verify seeded data integrity
   */
  async verify(): Promise<boolean> {
    console.log("\n🔍 Verifying seeded data...");

    try {
      // Check that we have all expected frameworks
      const expectedFrameworks = ['ACARA', 'UK-KS', 'CCSS', 'NGSS'];
      const actualFrameworks = await db
        .select({ code: standards_frameworks.code })
        .from(standards_frameworks);

      const actualCodes = actualFrameworks.map(f => f.code);
      const missingFrameworks = expectedFrameworks.filter(code => !actualCodes.includes(code));
      
      if (missingFrameworks.length > 0) {
        console.log(`  ❌ Missing frameworks: ${missingFrameworks.join(', ')}`);
        return false;
      }

      // Check that each framework has standards
      for (const framework of actualFrameworks) {
        const [{ count }] = await db
          .select({ count: sql<number>`count(*)` })
          .from(standards)
          .innerJoin(standards_frameworks, eq(standards.frameworkId, standards_frameworks.id))
          .where(eq(standards_frameworks.code, framework.code));

        if (count === 0) {
          console.log(`  ❌ Framework ${framework.code} has no standards`);
          return false;
        }
      }

      console.log("  ✅ Data integrity verified successfully");
      return true;
    } catch (error) {
      console.error("  ❌ Verification failed:", error);
      return false;
    }
  }
}

// CLI execution when run directly
async function main() {
  const seeder = new StandardsSeeder();
  
  try {
    await seeder.seedAll();
    
    const isValid = await seeder.verify();
    if (!isValid) {
      process.exit(1);
    }
    
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
}

// Export seeder for use in other scripts
export { StandardsSeeder };

// Run seeder if called directly
if (require.main === module) {
  main();
}