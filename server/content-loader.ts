import { readdir, readFile } from 'fs/promises';
import { join } from 'path';
import { db } from './db';
import { curriculumModules, activities } from '@shared/schema';
import type { InsertCurriculumModule, InsertActivity } from '@shared/schema';

export class ContentLoader {
  private contentBasePath = join(process.cwd(), 'content');

  async loadAllCurriculum() {
    console.log('Loading curriculum content...');
    
    // Load Wee Explorers (ages 2-4) curriculum
    await this.loadAgeBandCurriculum('wee-explorers-2-4', 'wee_2_4');
    
    console.log('Curriculum content loaded successfully!');
  }

  async loadAgeBandCurriculum(folderName: string, ageBand: 'wee_2_4' | 'junior_5_7' | 'tween_8_12') {
    const curriculumPath = join(this.contentBasePath, 'curriculum', folderName);
    
    try {
      const subjects = await readdir(curriculumPath);
      
      for (const subject of subjects) {
        await this.loadSubjectModules(curriculumPath, subject, ageBand);
      }
    } catch (error) {
      console.error(`Error loading curriculum for ${folderName}:`, error);
    }
  }

  async loadSubjectModules(basePath: string, subject: string, ageBand: 'wee_2_4' | 'junior_5_7' | 'tween_8_12') {
    const subjectPath = join(basePath, subject);
    
    try {
      const files = await readdir(subjectPath);
      const jsonFiles = files.filter(file => file.endsWith('.json'));
      
      for (const file of jsonFiles) {
        await this.loadModuleFromFile(join(subjectPath, file), ageBand);
      }
    } catch (error) {
      console.error(`Error loading ${subject} modules:`, error);
    }
  }

  async loadModuleFromFile(filePath: string, ageBand: 'wee_2_4' | 'junior_5_7' | 'tween_8_12') {
    try {
      const fileContent = await readFile(filePath, 'utf-8');
      const moduleData = JSON.parse(fileContent);
      
      // Check if module already exists
      const existingModule = await db.query.curriculumModules.findFirst({
        where: (modules, { eq, and }) => 
          and(
            eq(modules.title, moduleData.title),
            eq(modules.ageBand, ageBand)
          )
      });

      if (existingModule) {
        console.log(`Module "${moduleData.title}" already exists, skipping...`);
        return;
      }

      // Insert curriculum module
      const moduleInsert: InsertCurriculumModule = {
        ageBand,
        subject: moduleData.subject,
        title: moduleData.title,
        summary: moduleData.summary,
        standardsTags: JSON.stringify(moduleData.standardsTags || []),
        culturalTags: JSON.stringify(moduleData.culturalTags || []),
        difficulty: moduleData.difficulty || 1,
        offlinePack: moduleData.offlinePack ?? true,
        version: moduleData.version || '1.0.0'
      };

      const [insertedModule] = await db.insert(curriculumModules)
        .values(moduleInsert)
        .returning();

      console.log(`Created module: ${insertedModule.title}`);

      // Insert activities for this module
      if (moduleData.activities && Array.isArray(moduleData.activities)) {
        for (const activity of moduleData.activities) {
          await this.insertActivity(activity, insertedModule.id);
        }
      }

    } catch (error) {
      console.error(`Error loading module from ${filePath}:`, error);
    }
  }

  async insertActivity(activityData: any, moduleId: string) {
    try {
      const activityInsert: InsertActivity = {
        moduleId,
        slug: activityData.slug,
        kind: activityData.kind,
        durationMin: activityData.durationMin || 15,
        content: JSON.stringify(activityData.content || {}),
        media: JSON.stringify(activityData.media || {}),
        learningObjectives: JSON.stringify(activityData.learningObjectives || []),
        nutritionFocus: activityData.nutritionFocus || false,
        culturalContext: activityData.culturalContext
      };

      const [insertedActivity] = await db.insert(activities)
        .values(activityInsert)
        .returning();

      console.log(`  - Created activity: ${activityData.title || activityData.slug}`);

    } catch (error) {
      console.error(`Error inserting activity ${activityData.slug}:`, error);
    }
  }

  async loadStandardsMappings() {
    console.log('Loading standards mappings...');
    
    // Load AU, UK, US standards
    const regions = ['AU', 'UK', 'US'];
    
    for (const region of regions) {
      await this.loadRegionStandards(region as 'AU' | 'UK' | 'US');
    }
    
    console.log('Standards mappings loaded!');
  }

  async loadRegionStandards(region: 'AU' | 'UK' | 'US') {
    const standardsPath = join(this.contentBasePath, 'standards', region);
    
    try {
      const files = await readdir(standardsPath);
      // Implementation for standards loading would go here
      console.log(`Found standards files for ${region}:`, files);
    } catch (error) {
      console.log(`No standards directory found for ${region}, skipping...`);
    }
  }

  async clearAllContent() {
    console.log('Clearing existing curriculum content...');
    
    // Delete in reverse dependency order
    await db.delete(activities);
    await db.delete(curriculumModules);
    
    console.log('Content cleared!');
  }

  async reloadAllContent() {
    await this.clearAllContent();
    await this.loadAllCurriculum();
    await this.loadStandardsMappings();
  }
}

export const contentLoader = new ContentLoader();