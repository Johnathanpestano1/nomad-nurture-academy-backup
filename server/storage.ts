import {
  users,
  children,
  childProfiles,
  activities,
  activityProgress,
  achievements,
  childAchievements,
  curriculumModules,
  assessments,
  assessmentAttempts,
  portfolios,
  recommendations,
  standardsMaps,
  type User,
  type UpsertUser,
  type Child,
  type InsertChild,
  type ChildProfile,
  type InsertChildProfile,
  type Activity,
  type InsertActivity,
  type ActivityProgress,
  type Achievement,
  type InsertAchievement,
  type ChildAchievement,
  type CurriculumModule,
  type InsertCurriculumModule,
  type Assessment,
  type InsertAssessment,
  type AssessmentAttempt,
  type Portfolio,
  type Recommendation,
  type StandardsMap,
  type InsertStandardsMap,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;

  // Child operations (new primary table)
  getChildren(guardianId: string): Promise<Child[]>;
  createChild(guardianId: string, child: InsertChild): Promise<Child>;
  updateChild(childId: string, updates: Partial<InsertChild>): Promise<Child | undefined>;
  getChild(childId: string): Promise<Child | undefined>;

  // Legacy Child Profile operations (for backward compatibility)
  getChildProfiles(parentId: string): Promise<ChildProfile[]>;
  createChildProfile(parentId: string, profile: InsertChildProfile): Promise<ChildProfile>;
  updateChildProfile(childId: string, updates: Partial<InsertChildProfile>): Promise<ChildProfile | undefined>;

  // Curriculum Module operations
  getCurriculumModules(ageBand?: string, subject?: string): Promise<CurriculumModule[]>;
  getCurriculumModule(id: string): Promise<CurriculumModule | undefined>;
  createCurriculumModule(module: InsertCurriculumModule): Promise<CurriculumModule>;
  
  // Activity operations
  getActivities(moduleId?: string, kind?: string, ageBand?: string): Promise<Activity[]>;
  getActivity(id: string): Promise<Activity | undefined>;
  createActivity(activity: InsertActivity): Promise<Activity>;
  
  // Progress operations
  getActivityProgress(childId: string, activityId?: string): Promise<ActivityProgress[]>;
  updateActivityProgress(childId: string, activityId: string, updates: Partial<ActivityProgress>): Promise<ActivityProgress>;
  
  // Assessment operations
  getAssessments(ageBand?: string, domain?: string): Promise<Assessment[]>;
  getAssessment(id: string): Promise<Assessment | undefined>;
  createAssessment(assessment: InsertAssessment): Promise<Assessment>;
  createAssessmentAttempt(childId: string, assessmentId: string, scores: any, result: any): Promise<AssessmentAttempt>;
  getAssessmentAttempts(childId: string): Promise<AssessmentAttempt[]>;
  
  // Achievement operations
  getAchievements(ageBand?: string): Promise<Achievement[]>;
  getChildAchievements(childId: string): Promise<ChildAchievement[]>;
  awardAchievement(childId: string, achievementId: string, location?: string): Promise<ChildAchievement>;
  
  // Portfolio operations
  getPortfolio(childId: string): Promise<Portfolio | undefined>;
  updatePortfolio(childId: string, updates: Partial<Portfolio>): Promise<Portfolio>;
  
  // Recommendation operations
  getRecommendations(childId: string): Promise<Recommendation[]>;
  createRecommendation(childId: string, payload: any, nextActivities: any[]): Promise<Recommendation>;
  
  // Standards mapping operations
  getStandardsMapping(countryCode: string, ageBand?: string, subject?: string): Promise<StandardsMap[]>;
  createStandardsMapping(mapping: InsertStandardsMap): Promise<StandardsMap>;

  // Legacy operations (for backward compatibility)
  getLearningModules(subject?: string, gradeLevel?: string): Promise<CurriculumModule[]>;
  getLearningModule(id: string): Promise<CurriculumModule | undefined>;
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

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Child operations (new primary table)
  async getChildren(guardianId: string): Promise<Child[]> {
    return db.select().from(children).where(eq(children.guardianId, guardianId));
  }

  async createChild(guardianId: string, child: InsertChild): Promise<Child> {
    const [created] = await db
      .insert(children)
      .values({ ...child, guardianId })
      .returning();
    return created;
  }

  async updateChild(childId: string, updates: Partial<InsertChild>): Promise<Child | undefined> {
    const [updated] = await db
      .update(children)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(children.id, childId))
      .returning();
    return updated;
  }

  async getChild(childId: string): Promise<Child | undefined> {
    const [child] = await db.select().from(children).where(eq(children.id, childId));
    return child;
  }

  // Legacy Child Profile operations (for backward compatibility)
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

  // Curriculum Module operations
  async getCurriculumModules(ageBand?: string, subject?: string): Promise<CurriculumModule[]> {
    if (ageBand && subject) {
      return db.select().from(curriculumModules).where(and(
        eq(curriculumModules.ageBand, ageBand as any),
        eq(curriculumModules.subject, subject)
      ));
    } else if (ageBand) {
      return db.select().from(curriculumModules).where(eq(curriculumModules.ageBand, ageBand as any));
    } else if (subject) {
      return db.select().from(curriculumModules).where(eq(curriculumModules.subject, subject));
    }
    return db.select().from(curriculumModules);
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
  async getActivities(moduleId?: string, kind?: string, ageBand?: string): Promise<Activity[]> {
    const conditions = [];
    if (moduleId) conditions.push(eq(activities.moduleId, moduleId));
    if (kind) conditions.push(eq(activities.kind, kind as any));
    if (ageBand) conditions.push(eq(activities.ageBand, ageBand as any));
    
    if (conditions.length > 0) {
      return db.select().from(activities).where(and(...conditions));
    }
    
    return db.select().from(activities);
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
  
  // Progress operations
  async getActivityProgress(childId: string, activityId?: string): Promise<ActivityProgress[]> {
    const query = db.select().from(activityProgress).where(eq(activityProgress.childId, childId));
    
    if (activityId) {
      return query.where(and(eq(activityProgress.childId, childId), eq(activityProgress.activityId, activityId)));
    }
    
    return query;
  }

  async updateActivityProgress(childId: string, activityId: string, updates: Partial<ActivityProgress>): Promise<ActivityProgress> {
    const [existing] = await db
      .select()
      .from(activityProgress)
      .where(and(eq(activityProgress.childId, childId), eq(activityProgress.activityId, activityId)));

    if (existing) {
      const [updated] = await db
        .update(activityProgress)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(activityProgress.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(activityProgress)
        .values({ childId, activityId, ...updates })
        .returning();
      return created;
    }
  }
  
  // Assessment operations
  async getAssessments(ageBand?: string, domain?: string): Promise<Assessment[]> {
    const conditions = [];
    if (ageBand) conditions.push(eq(assessments.ageBand, ageBand as any));
    if (domain) conditions.push(eq(assessments.domain, domain));
    
    if (conditions.length > 0) {
      return db.select().from(assessments).where(and(...conditions));
    }
    
    return db.select().from(assessments);
  }

  async getAssessment(id: string): Promise<Assessment | undefined> {
    const [assessment] = await db.select().from(assessments).where(eq(assessments.id, id));
    return assessment;
  }

  async createAssessment(assessment: InsertAssessment): Promise<Assessment> {
    const [created] = await db
      .insert(assessments)
      .values(assessment)
      .returning();
    return created;
  }

  async createAssessmentAttempt(childId: string, assessmentId: string, scores: any, result: any): Promise<AssessmentAttempt> {
    const [attempt] = await db
      .insert(assessmentAttempts)
      .values({
        childId,
        assessmentId,
        itemScores: scores,
        result,
        totalScore: scores.totalScore || 0,
        timeSpentS: scores.timeSpent || 0
      })
      .returning();
    return attempt;
  }

  async getAssessmentAttempts(childId: string): Promise<AssessmentAttempt[]> {
    return db.select().from(assessmentAttempts).where(eq(assessmentAttempts.childId, childId));
  }
  
  // Achievement operations
  async getAchievements(ageBand?: string): Promise<Achievement[]> {
    if (ageBand) {
      return db.select().from(achievements).where(eq(achievements.ageBand, ageBand as any));
    }
    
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
  
  // Portfolio operations
  async getPortfolio(childId: string): Promise<Portfolio | undefined> {
    const [portfolio] = await db.select().from(portfolios).where(eq(portfolios.childId, childId));
    return portfolio;
  }

  async updatePortfolio(childId: string, updates: Partial<Portfolio>): Promise<Portfolio> {
    const [existing] = await db.select().from(portfolios).where(eq(portfolios.childId, childId));
    
    if (existing) {
      const [updated] = await db
        .update(portfolios)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(portfolios.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(portfolios)
        .values({ childId, ...updates })
        .returning();
      return created;
    }
  }
  
  // Recommendation operations
  async getRecommendations(childId: string): Promise<Recommendation[]> {
    return db.select().from(recommendations)
      .where(eq(recommendations.childId, childId))
      .orderBy(desc(recommendations.createdAt));
  }

  async createRecommendation(childId: string, payload: any, nextActivities: any[]): Promise<Recommendation> {
    const [recommendation] = await db
      .insert(recommendations)
      .values({
        childId,
        enginePayload: payload,
        nextActivities,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
      })
      .returning();
    return recommendation;
  }
  
  // Standards mapping operations
  async getStandardsMapping(countryCode: string, ageBand?: string, subject?: string): Promise<StandardsMap[]> {
    const conditions = [eq(standardsMaps.countryCode, countryCode as any)];
    if (ageBand) conditions.push(eq(standardsMaps.ageBand, ageBand as any));
    if (subject) conditions.push(eq(standardsMaps.subject, subject));
    
    return db.select().from(standardsMaps).where(and(...conditions));
  }

  async createStandardsMapping(mapping: InsertStandardsMap): Promise<StandardsMap> {
    const [created] = await db
      .insert(standardsMaps)
      .values(mapping)
      .returning();
    return created;
  }

  // Legacy operations (for backward compatibility)
  async getLearningModules(subject?: string, gradeLevel?: string): Promise<CurriculumModule[]> {
    return this.getCurriculumModules(gradeLevel, subject);
  }

  async getLearningModule(id: string): Promise<CurriculumModule | undefined> {
    return this.getCurriculumModule(id);
  }
}

export const storage = new DatabaseStorage();