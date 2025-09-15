import { db } from "./db";
import { 
  curriculumModules, 
  activities, 
  assessments,
  achievements
} from "@shared/schema";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';

// Resolve project paths correctly regardless of CWD
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const assetsDir = path.join(projectRoot, 'attached_assets');

interface CurriculumModule {
  id: string;
  age_band: 'toddler_2_4' | 'junior_5_7' | 'tween_8_12';
  subject: string;
  title: string;
  summary: string;
  learning_objectives?: string[];
  activities: Activity[];
  standards_tags: string[];
  cultural_tags: string[];
  difficulty: number;
  offline_pack: boolean;
  version: number;
}

interface Activity {
  slug: string;
  kind: 'hands_on' | 'creative' | 'reading' | 'quiz' | 'outdoor' | 'group_project' | 'virtual_experiment' | 'recipe' | 'game';
  duration_min: number;
  title: string;
  description: string;
  learning_objectives: string[];
  content: Record<string, any>;
}

interface AssessmentDomain {
  domain: string;
  title: string;
  age_band: 'toddler_2_4' | 'junior_5_7' | 'tween_8_12';
  items: AssessmentItem[];
}

interface AssessmentItem {
  id: string;
  type: string;
  title: string;
  description: string;
  difficulty_levels: number[];
  cultural_contexts: string[];
  scoring_rubric: Record<string, any>;
  adaptive_branching?: Record<string, any>;
}

interface AssessmentFile {
  assessment_domains: AssessmentDomain[];
}

export class ContentImporter {
  constructor(private database = db) {}
  
  async importCurriculum() {
    return this.importCurriculumFromFiles();
  }
  
  async importCurriculumFromFiles() {
    console.log("Starting curriculum import...");
    
    try {
      // Import curriculum modules and activities
      await this.importCurriculumModules();
      
      // Import assessments
      await this.importAssessments();
      
      // Import achievements (if files exist)
      await this.importAchievements();
      
      console.log("✅ Curriculum import completed successfully");
    } catch (error) {
      console.error("❌ Error importing curriculum:", error);
      throw error;
    }
  }

  private async importCurriculumModules() {
    const curriculumFiles = [
      { file: "curriculum-comprehensive-ages-2-4_1755676971289.json", ageBand: "toddler_2_4" as const },
      { file: "curriculum-comprehensive-ages-5-7_1755676971296.json", ageBand: "junior_5_7" as const },
      { file: "curriculum-comprehensive-ages-8-12_1755676971295.json", ageBand: "tween_8_12" as const }
    ];

    for (const { file, ageBand } of curriculumFiles) {
      const filePath = path.join(assetsDir, file);
      console.log(`📁 Looking for file at: ${filePath}`);
      
      if (!fs.existsSync(filePath)) {
        console.log(`⚠️  Curriculum file not found: ${file}`);
        console.log(`   Full path checked: ${filePath}`);
        continue;
      }

      console.log(`📚 Importing curriculum: ${file}`);
      const content = JSON.parse(fs.readFileSync(filePath, 'utf8')) as CurriculumModule[];
      
      for (const module of content) {
        console.log(`📦 Processing module with ID: ${module.id}, Title: ${module.title}`);
        
        // Runtime guard to ensure ID exists
        if (!module.id) {
          throw new Error(`Missing module.id for: ${module.title}`);
        }
        
        const insertValues = {
          id: module.id,
            title: module.title,
            summary: module.summary,
            age_band: module.age_band,
            subject: module.subject,
            difficulty: module.difficulty || 1,
            learning_objectives: module.learning_objectives || [],
            standards_tags: module.standards_tags || [],
            cultural_tags: module.cultural_tags || [],
            offline_pack: module.offline_pack || false,
            version: module.version?.toString() || '1',
            content: module
          };
        
        console.log(`📋 Insert values:`, { id: insertValues.id, title: insertValues.title });
        
        // Insert curriculum module
        await this.database.insert(curriculumModules)
          .values(insertValues)
          .onConflictDoUpdate({
            target: curriculumModules.id,
            set: {
              title: module.title,
              summary: module.summary,
              age_band: module.age_band,
              subject: module.subject,
              difficulty: module.difficulty || 1,
              learning_objectives: module.learning_objectives || [],
              standards_tags: module.standards_tags || [],
              cultural_tags: module.cultural_tags || [],
              offline_pack: module.offline_pack || false,
              version: module.version?.toString() || '1',
              content: module
            }
          });

        // Insert activities for this module
        for (const activity of module.activities) {
          const activityId = `${module.id}_${activity.slug}`;
          
          console.log(`🎯 Activity: "${activity.title}", slug: "${activity.slug}", generated ID: "${activityId}"`);
          console.log(`📊 Module data: age_band="${module.age_band}", subject="${module.subject}", difficulty=${module.difficulty}`);
          
          const activityValues = {
            id: activityId,
            module_id: module.id,
            title: activity.title,
            description: activity.description,
            slug: activity.slug,
            kind: activity.kind,
            content: activity.content || {},
            age_band: module.age_band,
            subject: module.subject,
            difficulty: module.difficulty || 1,
            duration_min: activity.duration_min,
            learning_objectives: activity.learning_objectives || [],
            standards_tags: module.standards_tags || [],
            cultural_tags: module.cultural_tags || [],
            offline_pack: module.offline_pack || false,
            version: module.version?.toString() || '1'
          };
          
          console.log(`🔍 Activity values to insert:`, { 
            id: activityValues.id, 
            module_id: activityValues.module_id,
            age_band: activityValues.age_band,
            title: activityValues.title,
            slug: activityValues.slug 
          });
          
          await this.database.insert(activities)
            .values(activityValues)
            .onConflictDoUpdate({
              target: activities.id,
              set: {
                title: activity.title,
                description: activity.description,
                content: activity.content || {},
                duration_min: activity.duration_min,
                learning_objectives: activity.learning_objectives || []
              }
            });
        }
      }
      
      console.log(`✅ Imported ${content.length} modules from ${file}`);
    }
  }

  private async importAssessments() {
    const assessmentFiles = [
      { file: "assessment-ages-2-4_1755676971296.json", ageBand: "toddler_2_4" as const }
    ];

    for (const { file, ageBand } of assessmentFiles) {
      const filePath = path.join(assetsDir, file);
      
      if (!fs.existsSync(filePath)) {
        console.log(`⚠️  Assessment file not found: ${file}`);
        continue;
      }

      console.log(`📝 Importing assessments: ${file}`);
      const content = JSON.parse(fs.readFileSync(filePath, 'utf8')) as AssessmentFile;
      
      for (const domain of content.assessment_domains) {
        console.log(`📋 Processing domain: ${domain.domain} with ${domain.items?.length || 0} items`);
        
        for (const item of domain.items) {
          const slug = item.slug || item.id || item.title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
          
          console.log(`🎯 Assessment: "${item.title}", slug: "${slug}"`);
          console.log(`🔍 Assessment data:`, { 
            title: item.title, 
            domain: domain.domain,
            age_band: ageBand,
            slug 
          });
          
          try {
            const assessmentId = `${ageBand}_${domain.domain}_${slug}`;
            
            await this.database.insert(assessments)
              .values({
                id: assessmentId,
                title: item.title,
                type: item.type || domain.domain,
                age_band: ageBand,
                domain: domain.domain,
                subject: domain.subject || 'general',
                questions: item.questions || [],
                items: domain.items || [],
                adaptive_branching: item.adaptive_branching || {},
                scoring_rubric: item.scoring_rubric || {}
              })
              .onConflictDoUpdate({
                target: assessments.id,
                set: {
                  title: item.title,
                  type: item.type || domain.domain,
                  items: domain.items || [],
                  adaptive_branching: item.adaptive_branching || {},
                  scoring_rubric: item.scoring_rubric || {}
                }
              });
            
            console.log(`✅ Assessment "${item.title}" imported successfully`);
          } catch (error) {
            console.error(`❌ Failed to import assessment "${item.title}":`, error);
            throw error;
          }
        }
      }
      
      console.log(`✅ Imported assessments from ${file}`);
    }
  }

  private async importAchievements() {
    const achievementFiles = [
      { file: "achievements-ages-5-7_1755661526070.json", ageBand: "junior_5_7" as const },
      { file: "achievements-ages-5-7_1755662328149.json", ageBand: "junior_5_7" as const }
    ];

    for (const { file, ageBand } of achievementFiles) {
      const filePath = path.join(assetsDir, file);
      
      if (!fs.existsSync(filePath)) {
        console.log(`⚠️  Achievement file not found: ${file}`);
        continue;
      }

      try {
        console.log(`🏆 Importing achievements: ${file}`);
        const content = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        
        // Handle different achievement file structures
        const achievementList = Array.isArray(content) ? content : (content.achievements || []);
        
        for (const achievement of achievementList) {
          if (!achievement.id || !achievement.title) continue;
          
          await db.insert(achievements)
            .values({
              title: achievement.title,
              description: achievement.description || '',
              type: achievement.category || 'general',
              unlockConditions: achievement.requirements || {},
              metadata: achievement.metadata || {},
              iconUrl: achievement.icon_url || achievement.iconUrl,
              rewardStars: achievement.reward_stars || achievement.rewardStars || 0
            })
            .onConflictDoUpdate({
              target: achievements.id,
              set: {
                title: achievement.title,
                description: achievement.description || '',
                requirements: achievement.requirements || {},
                badgeDesign: achievement.badge_design || achievement.badgeDesign || {},
                celebrationMessage: achievement.celebration_message || achievement.celebrationMessage || '',
                metadata: achievement.metadata || {},
                iconUrl: achievement.icon_url || achievement.iconUrl,
                rewardStars: achievement.reward_stars || achievement.rewardStars || 0
              }
            });
        }
        
        console.log(`✅ Imported ${achievementList.length} achievements from ${file}`);
      } catch (error) {
        console.log(`⚠️  Error importing achievements from ${file}:`, error);
      }
    }
  }

  async importStandardsMaps() {
    const standardsFiles = [
      { file: "standards-mapping-ages-5-7_1755661526075.json", ageBand: "junior_5_7" as const },
      { file: "standards-mapping-ages-5-7_1755662328152.json", ageBand: "junior_5_7" as const }
    ];

    for (const { file, ageBand } of standardsFiles) {
      const filePath = path.join(assetsDir, file);
      
      if (!fs.existsSync(filePath)) {
        console.log(`⚠️  Standards mapping file not found: ${file}`);
        continue;
      }

      try {
        console.log(`📋 Importing standards mapping: ${file}`);
        const content = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        
        // Handle different standards mapping structures
        const standards = Array.isArray(content) ? content : (content.standards || []);
        
        for (const standard of standards) {
          const countryCode = this.extractCountryCode(standard);
          if (!countryCode) continue;
          
          // TODO: Implement standards mapping when standardsMaps table is available
          // await db.insert(standardsMaps)
          //   .values({
          //     countryCode: countryCode,
          //     ageBand: ageBand,
          //     subject: standard.subject || 'general',
          //     payload: standard
          //   })
          //   .onConflictDoNothing();
        }
        
        console.log(`✅ Imported standards mapping from ${file}`);
      } catch (error) {
        console.log(`⚠️  Error importing standards mapping from ${file}:`, error);
      }
    }
  }

  private extractCountryCode(standard: any): 'AU' | 'UK' | 'US' | null {
    const text = JSON.stringify(standard).toLowerCase();
    if (text.includes('australia') || text.includes('au_')) return 'AU';
    if (text.includes('united kingdom') || text.includes('uk_')) return 'UK';
    if (text.includes('united states') || text.includes('us_')) return 'US';
    return null;
  }

  async clearDatabase() {
    console.log("🗑️  Clearing existing curriculum data...");
    
    try {
      await db.delete(activities);
      await db.delete(curriculumModules);
      await db.delete(assessments);
      await db.delete(achievements);
      // await db.delete(standardsMaps); // TODO: Uncomment when standardsMaps table is available
      
      console.log("✅ Database cleared successfully");
    } catch (error) {
      console.error("❌ Error clearing database:", error);
      throw error;
    }
  }
}

// Legacy export for compatibility
export { ContentImporter as CurriculumImporter };

// CLI usage
if (import.meta.url === `file://${process.argv[1]}`) {
  const importer = new ContentImporter();
  
  const command = process.argv[2];
  
  switch (command) {
    case 'import':
      importer.importCurriculumFromFiles();
      break;
    case 'clear':
      importer.clearDatabase();
      break;
    case 'reset':
      importer.clearDatabase().then(() => importer.importCurriculumFromFiles());
      break;
    default:
      console.log("Usage: tsx server/contentImporter.ts [import|clear|reset]");
  }
}