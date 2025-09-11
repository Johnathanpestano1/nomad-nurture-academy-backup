import {
  users,
  children,
  worldschoolingActivities,
  activityCompletions,
  achievements,
  progress,
  offlineContentPacks,
  childOfflinePacks,
  destinationActivities,
  screenFreeActivities,
  evidenceCollection,
  curriculum_weeks,
  daily_activities,
  child_progress,
  child_statistics,
  type Child,
  type InsertChild,
  type WorldschoolingActivity,
  type InsertWorldschoolingActivity,
  type Progress,
  type Achievement,
  type OfflineContentPack,
  type ScreenFreeActivity,
  type Evidence
} from "@shared/schema";
import { db } from "./db";
import { eq, sql, and, desc, asc } from "drizzle-orm";

// User types (inferred from schema)
type User = typeof users.$inferSelect;
type UpsertUser = typeof users.$inferInsert;

// Interface for storage operations
export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Child operations
  getChild(id: string): Promise<Child | undefined>;
  getChildrenByParent(parentId: string): Promise<Child[]>;
  createChild(child: InsertChild): Promise<Child>;
  updateChild(id: string, child: Partial<Child>): Promise<Child | undefined>;
  
  // Activity operations
  getActivitiesByAge(age: number): Promise<WorldschoolingActivity[]>;
  getActivitiesByDestination(destination: string): Promise<WorldschoolingActivity[]>;
  getActivityById(id: string): Promise<WorldschoolingActivity | undefined>;
  createActivity(activity: InsertWorldschoolingActivity): Promise<WorldschoolingActivity>;
  
  // Progress tracking
  recordActivityCompletion(completion: any): Promise<any>;
  getChildProgress(childId: string): Promise<Progress | undefined>;
  updateProgress(childId: string, progressData: any): Promise<Progress>;
  
  // Achievements
  getChildAchievements(childId: string): Promise<Achievement[]>;
  awardAchievement(achievement: any): Promise<Achievement>;
  
  // Offline content
  getOfflinePacksForChild(childId: string, age: number): Promise<OfflineContentPack[]>;
  downloadContentPack(childId: string, packId: string): Promise<any>;
  
  // Screen-free activities
  getScreenFreeActivities(age: number, destination?: string): Promise<ScreenFreeActivity[]>;
  
  // Evidence collection
  saveEvidence(evidence: any): Promise<Evidence>;
  getChildEvidence(childId: string): Promise<Evidence[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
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

  // Child operations
  async getChild(id: string): Promise<Child | undefined> {
    const [child] = await db.select().from(children).where(eq(children.id, id));
    return child;
  }

  async getChildrenByParent(parentId: string): Promise<Child[]> {
    return await db.select().from(children).where(eq(children.parentId, parentId));
  }

  async createChild(child: InsertChild): Promise<Child> {
    console.log('Creating child with data:', child);
    const [newChild] = await db.insert(children).values(child).returning();
    return newChild;
  }

  async updateChild(id: string, childUpdate: Partial<Child>): Promise<Child | undefined> {
    const [child] = await db
      .update(children)
      .set({ ...childUpdate, updatedAt: new Date() })
      .where(eq(children.id, id))
      .returning();
    return child;
  }

  // Activity operations
  async getActivitiesByAge(age: number): Promise<WorldschoolingActivity[]> {
    return await db
      .select()
      .from(worldschoolingActivities)
      .where(eq(worldschoolingActivities.age, age));
  }

  async getActivitiesByDestination(destination: string): Promise<WorldschoolingActivity[]> {
    return await db
      .select()
      .from(worldschoolingActivities)
      .where(eq(worldschoolingActivities.destination, destination));
  }

  async getActivityById(id: string): Promise<WorldschoolingActivity | undefined> {
    const [activity] = await db
      .select()
      .from(worldschoolingActivities)
      .where(eq(worldschoolingActivities.id, id));
    return activity;
  }

  async createActivity(activity: InsertWorldschoolingActivity): Promise<WorldschoolingActivity> {
    const [newActivity] = await db
      .insert(worldschoolingActivities)
      .values(activity)
      .returning();
    return newActivity;
  }

  // Progress tracking
  async recordActivityCompletion(completion: any): Promise<any> {
    const [newCompletion] = await db
      .insert(activityCompletions)
      .values(completion)
      .returning();
    
    // Update child's progress
    await this.updateChildProgress(completion.childId);
    
    return newCompletion;
  }

  async getChildProgress(childId: string): Promise<Progress | undefined> {
    const [progressRecord] = await db
      .select()
      .from(progress)
      .where(eq(progress.childId, childId))
      .orderBy(desc(progress.date))
      .limit(1);
    return progressRecord;
  }

  async updateProgress(childId: string, progressData: any): Promise<Progress> {
    // Try to update today's progress first
    const today = new Date().toISOString().split('T')[0];
    const [updated] = await db
      .update(progress)
      .set(progressData)
      .where(and(
        eq(progress.childId, childId),
        eq(progress.date, today)
      ))
      .returning();

    if (updated) {
      return updated;
    }

    // If no record for today, create one
    const [newProgress] = await db
      .insert(progress)
      .values({
        childId,
        date: today,
        ...progressData
      })
      .returning();
    return newProgress;
  }

  private async updateChildProgress(childId: string): Promise<void> {
    // Calculate and update streak, points, etc.
    const recentCompletions = await db
      .select()
      .from(activityCompletions)
      .where(eq(activityCompletions.childId, childId))
      .orderBy(desc(activityCompletions.completedAt))
      .limit(30);

    const totalPoints = recentCompletions.reduce((sum, completion) => sum + (completion.points || 0), 0);
    
    await this.updateProgress(childId, {
      totalPoints,
      // Add more progress calculations
    });
  }

  // Achievements
  async getChildAchievements(childId: string): Promise<Achievement[]> {
    return await db
      .select()
      .from(achievements)
      .where(eq(achievements.childId, childId))
      .orderBy(desc(achievements.awardedAt));
  }

  async awardAchievement(achievement: any): Promise<Achievement> {
    const [newAchievement] = await db
      .insert(achievements)
      .values(achievement)
      .returning();
    return newAchievement;
  }

  // Offline content
  async getOfflinePacksForChild(childId: string, age: number): Promise<OfflineContentPack[]> {
    return await db
      .select()
      .from(offlineContentPacks)
      .where(eq(offlineContentPacks.ageGroup, age.toString()))
      .orderBy(asc(offlineContentPacks.downloadPriority));
  }

  async downloadContentPack(childId: string, packId: string): Promise<any> {
    const [download] = await db
      .insert(childOfflinePacks)
      .values({
        childId,
        packId,
        downloadStatus: 'downloading',
        downloadedAt: new Date()
      })
      .returning();
    return download;
  }

  // Screen-free activities
  async getScreenFreeActivities(age: number, destination?: string): Promise<ScreenFreeActivity[]> {
    if (destination) {
      return await db
        .select()
        .from(screenFreeActivities)
        .where(and(
          eq(screenFreeActivities.age, age),
          eq(screenFreeActivities.destination, destination)
        ));
    }

    return await db
      .select()
      .from(screenFreeActivities)
      .where(eq(screenFreeActivities.age, age));
  }

  // Evidence collection
  async saveEvidence(evidence: any): Promise<Evidence> {
    const [newEvidence] = await db
      .insert(evidenceCollection)
      .values(evidence)
      .returning();
    return newEvidence;
  }

  async getChildEvidence(childId: string): Promise<Evidence[]> {
    return await db
      .select()
      .from(evidenceCollection)
      .where(eq(evidenceCollection.childId, childId))
      .orderBy(desc(evidenceCollection.timestamp));
  }
}

export const storage = new DatabaseStorage();