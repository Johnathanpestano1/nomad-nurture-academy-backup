import {
  users,
  childProfiles,
  learningModules,
  childProgress,
  achievements,
  childAchievements,
  curriculumModules,
  activities,
  assessments,
  curriculumProgress,
  curriculumAchievements,
  nutritionActivities,
  culturalExperiences,
  standardsMaps,
  type User,
  type UpsertUser,
  type ChildProfile,
  type InsertChildProfile,
  type LearningModule,
  type InsertLearningModule,
  type ChildProgress,
  type Achievement,
  type ChildAchievement,
  type CurriculumModule,
  type InsertCurriculumModule,
  type Activity,
  type InsertActivity,
  type Assessment,
  type InsertAssessment,
  type CurriculumProgress,
  type CurriculumAchievement,
  type NutritionActivity,
  type CulturalExperience,
  type StandardsMap,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Child Profile operations
  getChildProfiles(parentId: string): Promise<ChildProfile[]>;
  createChildProfile(parentId: string, profile: InsertChildProfile): Promise<ChildProfile>;
  updateChildProfile(childId: string, updates: Partial<InsertChildProfile>): Promise<ChildProfile | undefined>;

  // Learning Module operations
  getLearningModules(subject?: string, gradeLevel?: string): Promise<LearningModule[]>;
  getLearningModule(id: string): Promise<LearningModule | undefined>;
  createLearningModule(module: InsertLearningModule): Promise<LearningModule>;

  // Progress operations
  getChildProgress(childId: string): Promise<ChildProgress[]>;
  updateProgress(childId: string, moduleId: string, updates: Partial<ChildProgress>): Promise<ChildProgress>;

  // Achievement operations
  getAchievements(): Promise<Achievement[]>;
  getChildAchievements(childId: string): Promise<ChildAchievement[]>;
  awardAchievement(childId: string, achievementId: string, location?: string): Promise<ChildAchievement>;

  // Curriculum Module operations
  getCurriculumModules(ageBand?: string, subject?: string): Promise<CurriculumModule[]>;
  getCurriculumModule(id: string): Promise<CurriculumModule | undefined>;
  createCurriculumModule(module: InsertCurriculumModule): Promise<CurriculumModule>;
  
  // Activity operations
  getActivities(moduleId?: string, kind?: string): Promise<Activity[]>;
  getActivity(id: string): Promise<Activity | undefined>;
  createActivity(activity: InsertActivity): Promise<Activity>;
  
  // Assessment operations
  getAssessments(childId: string): Promise<Assessment[]>;
  createAssessment(assessment: InsertAssessment): Promise<Assessment>;
  updateAssessmentResult(assessmentId: string, result: any, recommendedPath: any): Promise<Assessment | undefined>;
  
  // Enhanced Progress operations
  getCurriculumProgress(childId: string, moduleId?: string): Promise<CurriculumProgress[]>;
  updateCurriculumProgress(childId: string, moduleId: string, activityId?: string, updates?: Partial<CurriculumProgress>): Promise<CurriculumProgress>;
  
  // Enhanced Achievement operations
  getCurriculumAchievements(childId: string): Promise<CurriculumAchievement[]>;
  awardCurriculumAchievement(childId: string, type: string, category: string, title: string, meta?: any): Promise<CurriculumAchievement>;
  
  // Standards mapping operations
  getStandardsMapping(region: string, subject?: string): Promise<StandardsMap[]>;
  createStandardsMapping(mapping: Partial<StandardsMap>): Promise<StandardsMap>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Child Profile operations
  async getChildProfiles(parentId: string): Promise<ChildProfile[]> {
    return db.select().from(childProfiles).where(eq(childProfiles.parentId, parentId));
  }

  async createChildProfile(parentId: string, profile: InsertChildProfile): Promise<ChildProfile> {
    const [childProfile] = await db
      .insert(childProfiles)
      .values({ ...profile, parentId, userId: parentId })
      .returning();
    return childProfile;
  }

  async updateChildProfile(childId: string, updates: Partial<InsertChildProfile>): Promise<ChildProfile | undefined> {
    const [updated] = await db
      .update(childProfiles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(childProfiles.id, childId))
      .returning();
    return updated;
  }

  // Learning Module operations
  async getLearningModules(subject?: string, gradeLevel?: string): Promise<LearningModule[]> {
    const query = db.select().from(learningModules);
    
    const conditions = [];
    if (subject) conditions.push(eq(learningModules.subject, subject));
    if (gradeLevel) conditions.push(eq(learningModules.gradeLevel, gradeLevel));
    
    if (conditions.length > 0) {
      return query.where(and(...conditions));
    }
    
    return query;
  }

  async getLearningModule(id: string): Promise<LearningModule | undefined> {
    const [module] = await db.select().from(learningModules).where(eq(learningModules.id, id));
    return module;
  }

  async createLearningModule(module: InsertLearningModule): Promise<LearningModule> {
    const [created] = await db
      .insert(learningModules)
      .values(module)
      .returning();
    return created;
  }

  // Progress operations
  async getChildProgress(childId: string): Promise<ChildProgress[]> {
    return db.select().from(childProgress).where(eq(childProgress.childId, childId));
  }

  async updateProgress(childId: string, moduleId: string, updates: Partial<ChildProgress>): Promise<ChildProgress> {
    const [existing] = await db
      .select()
      .from(childProgress)
      .where(and(eq(childProgress.childId, childId), eq(childProgress.moduleId, moduleId)));

    if (existing) {
      const [updated] = await db
        .update(childProgress)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(childProgress.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(childProgress)
        .values({ childId, moduleId, ...updates })
        .returning();
      return created;
    }
  }

  // Achievement operations
  async getAchievements(): Promise<Achievement[]> {
    return db.select().from(achievements);
  }

  async getChildAchievements(childId: string): Promise<ChildAchievement[]> {
    return db.select().from(childAchievements).where(eq(childAchievements.childId, childId));
  }

  async awardAchievement(childId: string, achievementId: string, location?: string): Promise<ChildAchievement> {
    const [awarded] = await db
      .insert(childAchievements)
      .values({ childId, achievementId, location })
      .returning();
    return awarded;
  }

  // Curriculum Module operations
  async getCurriculumModules(ageBand?: string, subject?: string): Promise<CurriculumModule[]> {
    const query = db.select().from(curriculumModules);
    
    const conditions = [];
    if (ageBand) conditions.push(eq(curriculumModules.ageBand, ageBand));
    if (subject) conditions.push(eq(curriculumModules.subject, subject));
    
    if (conditions.length > 0) {
      return query.where(and(...conditions));
    }
    
    return query;
  }

  async getCurriculumModule(id: string): Promise<CurriculumModule | undefined> {
    const [module] = await db.select().from(curriculumModules).where(eq(curriculumModules.id, id));
    return module;
  }

  async createCurriculumModule(module: InsertCurriculumModule): Promise<CurriculumModule> {
    const [created] = await db
      .insert(curriculumModules)
      .values(module)
      .returning();
    return created;
  }
  
  // Activity operations
  async getActivities(moduleId?: string, kind?: string): Promise<Activity[]> {
    const query = db.select().from(activities);
    
    const conditions = [];
    if (moduleId) conditions.push(eq(activities.moduleId, moduleId));
    if (kind) conditions.push(eq(activities.kind, kind));
    
    if (conditions.length > 0) {
      return query.where(and(...conditions));
    }
    
    return query;
  }

  async getActivity(id: string): Promise<Activity | undefined> {
    const [activity] = await db.select().from(activities).where(eq(activities.id, id));
    return activity;
  }

  async createActivity(activity: InsertActivity): Promise<Activity> {
    const [created] = await db
      .insert(activities)
      .values(activity)
      .returning();
    return created;
  }
  
  // Assessment operations
  async getAssessments(childId: string): Promise<Assessment[]> {
    return db.select().from(assessments).where(eq(assessments.childId, childId));
  }

  async createAssessment(assessment: InsertAssessment): Promise<Assessment> {
    const [created] = await db
      .insert(assessments)
      .values(assessment)
      .returning();
    return created;
  }

  async updateAssessmentResult(assessmentId: string, result: any, recommendedPath: any): Promise<Assessment | undefined> {
    const [updated] = await db
      .update(assessments)
      .set({ result, recommendedPath })
      .where(eq(assessments.id, assessmentId))
      .returning();
    return updated;
  }
  
  // Enhanced Progress operations
  async getCurriculumProgress(childId: string, moduleId?: string): Promise<CurriculumProgress[]> {
    const query = db.select().from(curriculumProgress).where(eq(curriculumProgress.childId, childId));
    
    if (moduleId) {
      return query.where(and(eq(curriculumProgress.childId, childId), eq(curriculumProgress.moduleId, moduleId)));
    }
    
    return query;
  }

  async updateCurriculumProgress(childId: string, moduleId: string, activityId?: string, updates?: Partial<CurriculumProgress>): Promise<CurriculumProgress> {
    const conditions = [eq(curriculumProgress.childId, childId), eq(curriculumProgress.moduleId, moduleId)];
    if (activityId) conditions.push(eq(curriculumProgress.activityId, activityId));
    
    const [existing] = await db
      .select()
      .from(curriculumProgress)
      .where(and(...conditions));

    if (existing) {
      const [updated] = await db
        .update(curriculumProgress)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(curriculumProgress.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(curriculumProgress)
        .values({ childId, moduleId, activityId, ...updates })
        .returning();
      return created;
    }
  }
  
  // Enhanced Achievement operations
  async getCurriculumAchievements(childId: string): Promise<CurriculumAchievement[]> {
    return db.select().from(curriculumAchievements).where(eq(curriculumAchievements.childId, childId));
  }

  async awardCurriculumAchievement(childId: string, type: string, category: string, title: string, meta?: any): Promise<CurriculumAchievement> {
    const [awarded] = await db
      .insert(curriculumAchievements)
      .values({ childId, type, category, title, meta })
      .returning();
    return awarded;
  }
  
  // Standards mapping operations
  async getStandardsMapping(region: string, subject?: string): Promise<StandardsMap[]> {
    const query = db.select().from(standardsMaps).where(eq(standardsMaps.region, region));
    
    if (subject) {
      return query.where(and(eq(standardsMaps.region, region), eq(standardsMaps.subject, subject)));
    }
    
    return query;
  }

  async createStandardsMapping(mapping: Partial<StandardsMap>): Promise<StandardsMap> {
    const [created] = await db
      .insert(standardsMaps)
      .values(mapping as any)
      .returning();
    return created;
  }
}

export const storage = new DatabaseStorage();
