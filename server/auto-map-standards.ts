import { db } from "./db";
import { 
  worldschoolingActivities, 
  standards, 
  standards_frameworks, 
  activity_standards,
  type Standard,
  type WorldschoolingActivity,
  type InsertActivityStandard
} from "@shared/schema";
import { eq, and, gte, inArray } from "drizzle-orm";
import { ageGradeMappingService, type FrameworkCode } from "./utils/age-grade-mapping";

// Configuration for auto-mapping
interface AutoMappingConfig {
  confidenceThreshold: number; // Minimum confidence to create mapping
  batchSize: number; // Activities to process per batch
  maxMappingsPerActivity: number; // Limit mappings to avoid over-mapping
  subjectWeighting: number; // Weight for subject match (0-1)
  keywordWeighting: number; // Weight for keyword match (0-1)
  ageWeighting: number; // Weight for age/grade match (0-1)
  titleWeighting: number; // Weight for title matches (0-1)
}

const DEFAULT_CONFIG: AutoMappingConfig = {
  confidenceThreshold: 0.7,
  batchSize: 50,
  maxMappingsPerActivity: 5,
  subjectWeighting: 0.4,
  keywordWeighting: 0.3,
  ageWeighting: 0.2,
  titleWeighting: 0.1
};

// Subject mapping between activity subjects and standard subjects
const SUBJECT_MAPPINGS: Record<string, string[]> = {
  'Math': ['Math', 'Mathematics', 'Number', 'Algebra', 'Geometry', 'Measurement', 'Statistics', 'Probability'],
  'Reading': ['Reading', 'Language', 'Literature', 'Writing', 'English', 'Literacy', 'Communication'],
  'Science': ['Science', 'Biology', 'Physics', 'Chemistry', 'Earth Science', 'Life Science', 'Physical Science'],
  'SocialStudies': ['Social Studies', 'History', 'Geography', 'Civics', 'Culture', 'Society', 'Citizenship'],
  'Arts': ['Art', 'Creative', 'Music', 'Visual', 'Performing', 'Drama', 'Dance'],
  'ElectiveClimate': ['Science', 'Earth Science', 'Environment', 'Climate', 'Weather', 'Geography'],
  'ElectiveNutrition': ['Science', 'Health', 'Biology', 'Life Science'],
  'ElectiveFinance': ['Math', 'Mathematics', 'Social Studies', 'Economics']
};

// Common educational keywords for matching
const EDUCATIONAL_KEYWORDS = {
  math: [
    'count', 'number', 'add', 'subtract', 'multiply', 'divide', 'fraction', 'decimal',
    'geometry', 'shape', 'measure', 'pattern', 'sequence', 'equation', 'problem solve',
    'calculate', 'estimate', 'graph', 'chart', 'data', 'statistics'
  ],
  reading: [
    'read', 'write', 'story', 'book', 'letter', 'word', 'sentence', 'paragraph',
    'phonics', 'comprehension', 'vocabulary', 'fluency', 'grammar', 'spelling',
    'narrative', 'fiction', 'non-fiction', 'poetry', 'communication'
  ],
  science: [
    'observe', 'experiment', 'investigate', 'hypothesis', 'predict', 'classify',
    'plant', 'animal', 'weather', 'material', 'force', 'motion', 'energy',
    'life cycle', 'habitat', 'ecosystem', 'adaptation', 'property', 'change'
  ],
  social: [
    'community', 'family', 'culture', 'tradition', 'history', 'past', 'present',
    'future', 'map', 'location', 'country', 'continent', 'citizenship',
    'responsibility', 'rights', 'rules', 'government', 'society'
  ]
};

interface MatchResult {
  standardId: string;
  confidence: number;
  reasons: string[];
}

/**
 * Automatic standards mapping service using heuristic algorithms
 */
export class AutoStandardsMapper {
  private config: AutoMappingConfig;
  private standardsCache: Map<string, Standard[]> = new Map();

  constructor(config: AutoMappingConfig = DEFAULT_CONFIG) {
    this.config = config;
  }

  /**
   * Load and cache standards for a framework
   */
  private async loadStandards(frameworkCode: FrameworkCode): Promise<Standard[]> {
    if (this.standardsCache.has(frameworkCode)) {
      return this.standardsCache.get(frameworkCode)!;
    }

    const standardsData = await db
      .select()
      .from(standards)
      .innerJoin(standards_frameworks, eq(standards.frameworkId, standards_frameworks.id))
      .where(eq(standards_frameworks.code, frameworkCode));

    const standardsList = standardsData.map(row => row.standards);
    this.standardsCache.set(frameworkCode, standardsList);
    return standardsList;
  }

  /**
   * Calculate subject matching confidence
   */
  private calculateSubjectMatch(activitySubject: string, standardSubject: string): number {
    // Direct subject match
    if (activitySubject.toLowerCase() === standardSubject.toLowerCase()) {
      return 1.0;
    }

    // Check subject mappings
    const mappings = SUBJECT_MAPPINGS[activitySubject] || [];
    if (mappings.some(mapping => 
      standardSubject.toLowerCase().includes(mapping.toLowerCase()) ||
      mapping.toLowerCase().includes(standardSubject.toLowerCase())
    )) {
      return 0.8;
    }

    // Partial matches
    if (activitySubject.toLowerCase().includes(standardSubject.toLowerCase()) ||
        standardSubject.toLowerCase().includes(activitySubject.toLowerCase())) {
      return 0.6;
    }

    return 0.0;
  }

  /**
   * Calculate age/grade matching confidence
   */
  private async calculateAgeMatch(
    activityAge: number, 
    standardAgeRange: string,
    frameworkCode: FrameworkCode
  ): Promise<number> {
    try {
      // Parse standard age range (e.g., "5-6", "7-8")
      const [minAge, maxAge] = standardAgeRange.split('-').map(age => parseInt(age.trim()));
      
      if (isNaN(minAge)) {
        return 0.0;
      }

      const maxAgeValue = isNaN(maxAge) ? minAge : maxAge;

      // Perfect age match
      if (activityAge >= minAge && activityAge <= maxAgeValue) {
        return 1.0;
      }

      // Close age match (±1 year)
      if (Math.abs(activityAge - minAge) <= 1 || Math.abs(activityAge - maxAgeValue) <= 1) {
        return 0.7;
      }

      // Reasonable range (±2 years)
      if (Math.abs(activityAge - minAge) <= 2 || Math.abs(activityAge - maxAgeValue) <= 2) {
        return 0.4;
      }

      return 0.0;
    } catch (error) {
      return 0.0;
    }
  }

  /**
   * Calculate keyword matching confidence
   */
  private calculateKeywordMatch(activityText: string, standard: Standard): number {
    const text = `${activityText} ${standard.title} ${standard.description}`.toLowerCase();
    
    // Get relevant keywords based on subject
    let relevantKeywords: string[] = [];
    const subject = standard.subject.toLowerCase();
    
    if (subject.includes('math')) {
      relevantKeywords = EDUCATIONAL_KEYWORDS.math;
    } else if (subject.includes('read') || subject.includes('lang') || subject.includes('english')) {
      relevantKeywords = EDUCATIONAL_KEYWORDS.reading;
    } else if (subject.includes('science')) {
      relevantKeywords = EDUCATIONAL_KEYWORDS.science;
    } else if (subject.includes('social') || subject.includes('history') || subject.includes('geo')) {
      relevantKeywords = EDUCATIONAL_KEYWORDS.social;
    }

    if (relevantKeywords.length === 0) {
      return 0.0;
    }

    // Count keyword matches
    const matches = relevantKeywords.filter(keyword => 
      text.includes(keyword.toLowerCase())
    ).length;

    return Math.min(matches / relevantKeywords.length * 2, 1.0); // Scale and cap at 1.0
  }

  /**
   * Calculate title/description similarity
   */
  private calculateTitleMatch(activityTitle: string, standard: Standard): number {
    const actTitle = activityTitle.toLowerCase();
    const stdTitle = standard.title.toLowerCase();
    
    // Extract key concepts from both titles
    const actWords = actTitle.split(/\s+/).filter(word => word.length > 3);
    const stdWords = stdTitle.split(/\s+/).filter(word => word.length > 3);
    
    if (actWords.length === 0 || stdWords.length === 0) {
      return 0.0;
    }

    // Calculate overlap
    const commonWords = actWords.filter(word => 
      stdWords.some(stdWord => 
        stdWord.includes(word) || word.includes(stdWord)
      )
    );

    const similarity = commonWords.length / Math.max(actWords.length, stdWords.length);
    return Math.min(similarity * 1.5, 1.0); // Boost and cap
  }

  /**
   * Find matching standards for an activity
   */
  private async findMatches(
    activity: WorldschoolingActivity, 
    frameworkCode: FrameworkCode
  ): Promise<MatchResult[]> {
    const standards = await this.loadStandards(frameworkCode);
    const matches: MatchResult[] = [];

    for (const standard of standards) {
      const reasons: string[] = [];
      let totalConfidence = 0;

      // Subject matching
      const subjectMatch = this.calculateSubjectMatch(activity.subject, standard.subject);
      if (subjectMatch > 0) {
        totalConfidence += subjectMatch * this.config.subjectWeighting;
        reasons.push(`Subject match: ${(subjectMatch * 100).toFixed(0)}%`);
      }

      // Age/grade matching
      const ageMatch = await this.calculateAgeMatch(activity.age, standard.ageRange, frameworkCode);
      if (ageMatch > 0) {
        totalConfidence += ageMatch * this.config.ageWeighting;
        reasons.push(`Age match: ${(ageMatch * 100).toFixed(0)}%`);
      }

      // Keyword matching
      const activityText = `${activity.title} ${activity.description || ''}`;
      const keywordMatch = this.calculateKeywordMatch(activityText, standard);
      if (keywordMatch > 0) {
        totalConfidence += keywordMatch * this.config.keywordWeighting;
        reasons.push(`Keywords: ${(keywordMatch * 100).toFixed(0)}%`);
      }

      // Title similarity
      const titleMatch = this.calculateTitleMatch(activity.title, standard);
      if (titleMatch > 0) {
        totalConfidence += titleMatch * this.config.titleWeighting;
        reasons.push(`Title similarity: ${(titleMatch * 100).toFixed(0)}%`);
      }

      // Only include matches above threshold
      if (totalConfidence >= this.config.confidenceThreshold && reasons.length >= 2) {
        matches.push({
          standardId: standard.id,
          confidence: Math.min(totalConfidence, 1.0),
          reasons
        });
      }
    }

    // Sort by confidence and limit results
    return matches
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, this.config.maxMappingsPerActivity);
  }

  /**
   * Map a single activity to standards for a framework
   */
  async mapActivityStandards(
    activity: WorldschoolingActivity, 
    frameworkCode: FrameworkCode,
    userId: string = 'system'
  ): Promise<InsertActivityStandard[]> {
    console.log(`  🔍 Mapping activity "${activity.title}" to ${frameworkCode} standards`);

    try {
      const matches = await this.findMatches(activity, frameworkCode);
      
      const mappings: InsertActivityStandard[] = matches.map(match => ({
        activityId: activity.id,
        standardId: match.standardId,
        confidence: match.confidence.toString(),
        method: 'auto',
        mappedBy: userId,
        mappedAt: new Date(),
        isVerified: false,
        notes: `Auto-mapped: ${match.reasons.join(', ')}`
      }));

      console.log(`    ✓ Found ${mappings.length} matches (confidence ≥ ${this.config.confidenceThreshold})`);
      return mappings;
    } catch (error) {
      console.error(`    ❌ Error mapping activity ${activity.id}:`, error);
      return [];
    }
  }

  /**
   * Batch map activities to standards
   */
  async batchMapActivities(
    activityIds: string[], 
    frameworkCode: FrameworkCode,
    userId: string = 'system'
  ): Promise<void> {
    console.log(`\n🚀 Starting batch auto-mapping for ${activityIds.length} activities to ${frameworkCode}`);

    try {
      // Process in batches for performance
      const totalBatches = Math.ceil(activityIds.length / this.config.batchSize);
      
      for (let i = 0; i < activityIds.length; i += this.config.batchSize) {
        const batchIds = activityIds.slice(i, i + this.config.batchSize);
        const batchNum = Math.floor(i / this.config.batchSize) + 1;
        
        console.log(`📦 Processing batch ${batchNum}/${totalBatches} (${batchIds.length} activities)`);

        // Load activities for this batch
        const activities = await db
          .select()
          .from(worldschoolingActivities)
          .where(inArray(worldschoolingActivities.id, batchIds));

        // Map each activity
        const allMappings: InsertActivityStandard[] = [];
        
        for (const activity of activities) {
          const mappings = await this.mapActivityStandards(activity, frameworkCode, userId);
          allMappings.push(...mappings);
        }

        // Save mappings to database
        if (allMappings.length > 0) {
          await db.insert(activity_standards).values(allMappings);
          console.log(`    ✓ Saved ${allMappings.length} standard mappings`);
        }
        
        // Brief pause to avoid overwhelming the database
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      console.log(`✅ Completed batch auto-mapping for ${frameworkCode}`);
    } catch (error) {
      console.error(`❌ Batch mapping failed for ${frameworkCode}:`, error);
      throw error;
    }
  }

  /**
   * Auto-map all activities to all frameworks
   */
  async mapAllActivities(userId: string = 'system'): Promise<void> {
    console.log("🌍 Starting comprehensive auto-mapping for all frameworks...");

    try {
      // Get all activity IDs
      const allActivities = await db
        .select({ id: worldschoolingActivities.id })
        .from(worldschoolingActivities);

      const activityIds = allActivities.map(a => a.id);
      console.log(`📚 Found ${activityIds.length} activities to map`);

      // Map to each framework
      const frameworks: FrameworkCode[] = ['ACARA', 'UK-KS', 'CCSS', 'NGSS'];
      
      for (const framework of frameworks) {
        await this.batchMapActivities(activityIds, framework, userId);
      }

      // Print final summary
      await this.printMappingSummary();
      
      console.log("\n🎉 Comprehensive auto-mapping completed successfully!");
    } catch (error) {
      console.error("❌ Comprehensive auto-mapping failed:", error);
      throw error;
    }
  }

  /**
   * Re-map activities that have no standards mappings
   */
  async mapUnmappedActivities(frameworkCode: FrameworkCode, userId: string = 'system'): Promise<void> {
    console.log(`🔍 Finding unmapped activities for ${frameworkCode}...`);

    try {
      // Find activities with no mappings for this framework
      const unmappedActivities = await db
        .select({ id: worldschoolingActivities.id })
        .from(worldschoolingActivities)
        .leftJoin(activity_standards, eq(worldschoolingActivities.id, activity_standards.activityId))
        .leftJoin(standards, eq(activity_standards.standardId, standards.id))
        .leftJoin(standards_frameworks, eq(standards.frameworkId, standards_frameworks.id))
        .where(
          and(
            eq(standards_frameworks.code, frameworkCode),
            eq(activity_standards.id, null) // No existing mapping
          )
        );

      const activityIds = unmappedActivities.map(a => a.id);
      console.log(`📝 Found ${activityIds.length} unmapped activities`);

      if (activityIds.length > 0) {
        await this.batchMapActivities(activityIds, frameworkCode, userId);
      }
    } catch (error) {
      console.error(`❌ Failed to map unmapped activities for ${frameworkCode}:`, error);
      throw error;
    }
  }

  /**
   * Clear existing auto mappings and remap
   */
  async remapFramework(frameworkCode: FrameworkCode, userId: string = 'system'): Promise<void> {
    console.log(`🔄 Clearing and remapping ${frameworkCode} standards...`);

    try {
      // Clear existing auto mappings for this framework
      await db
        .delete(activity_standards)
        .where(
          and(
            eq(activity_standards.method, 'auto'),
            inArray(
              activity_standards.standardId,
              db.select({ id: standards.id })
                .from(standards)
                .innerJoin(standards_frameworks, eq(standards.frameworkId, standards_frameworks.id))
                .where(eq(standards_frameworks.code, frameworkCode))
            )
          )
        );

      // Get all activities
      const allActivities = await db
        .select({ id: worldschoolingActivities.id })
        .from(worldschoolingActivities);

      const activityIds = allActivities.map(a => a.id);
      
      // Remap everything
      await this.batchMapActivities(activityIds, frameworkCode, userId);
      
      console.log(`✅ Successfully remapped ${frameworkCode}`);
    } catch (error) {
      console.error(`❌ Failed to remap ${frameworkCode}:`, error);
      throw error;
    }
  }

  /**
   * Print mapping statistics
   */
  async printMappingSummary(): Promise<void> {
    console.log("\n📊 Auto-Mapping Summary:");

    try {
      const frameworks: FrameworkCode[] = ['ACARA', 'UK-KS', 'CCSS', 'NGSS'];
      
      for (const framework of frameworks) {
        const mappingStats = await db
          .select({
            totalMappings: db.$count(),
            avgConfidence: db.select().from(activity_standards) // This would need proper SQL aggregate
          })
          .from(activity_standards)
          .innerJoin(standards, eq(activity_standards.standardId, standards.id))
          .innerJoin(standards_frameworks, eq(standards.frameworkId, standards_frameworks.id))
          .where(
            and(
              eq(standards_frameworks.code, framework),
              eq(activity_standards.method, 'auto')
            )
          );

        console.log(`  ${framework}: ${mappingStats.length || 0} auto-mappings created`);
      }
    } catch (error) {
      console.error("Error generating mapping summary:", error);
    }
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<AutoMappingConfig>): void {
    this.config = { ...this.config, ...newConfig };
    console.log("📝 Auto-mapping configuration updated");
  }

  /**
   * Clear caches
   */
  clearCache(): void {
    this.standardsCache.clear();
    console.log("🧹 Standards cache cleared");
  }
}

// Export singleton instance
export const autoStandardsMapper = new AutoStandardsMapper();

// CLI execution when run directly
async function main() {
  console.log("🎯 Starting Auto-Standards Mapping CLI");
  
  const args = process.argv.slice(2);
  const command = args[0] || 'all';
  
  try {
    switch (command) {
      case 'all':
        await autoStandardsMapper.mapAllActivities('system');
        break;
      
      case 'framework':
        const framework = args[1] as FrameworkCode;
        if (!framework) {
          throw new Error("Framework code required (ACARA, UK-KS, CCSS, NGSS)");
        }
        await autoStandardsMapper.remapFramework(framework, 'system');
        break;
      
      case 'unmapped':
        const unmappedFramework = args[1] as FrameworkCode;
        if (!unmappedFramework) {
          throw new Error("Framework code required");
        }
        await autoStandardsMapper.mapUnmappedActivities(unmappedFramework, 'system');
        break;
      
      default:
        console.log("Usage:");
        console.log("  npm run map-standards all              # Map all activities to all frameworks");
        console.log("  npm run map-standards framework ACARA  # Remap specific framework");
        console.log("  npm run map-standards unmapped CCSS    # Map only unmapped activities");
    }
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Auto-mapping failed:", error);
    process.exit(1);
  }
}

// Run CLI if called directly
if (require.main === module) {
  main();
}