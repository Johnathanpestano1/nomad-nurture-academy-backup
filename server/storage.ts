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
  type Evidence,
  type CurriculumWeek,
  type InsertCurriculumWeek,
  type DailyActivity,
  type InsertDailyActivity,
  type ChildProgress,
  type InsertChildProgress,
  type Subject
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
  
  // Curriculum system operations
  batchUpsertWeeks(weeks: InsertCurriculumWeek[]): Promise<CurriculumWeek[]>;
  batchUpsertDaily(activities: InsertDailyActivity[]): Promise<DailyActivity[]>;
  getWeeks(options: { age: number; subject: Subject }): Promise<CurriculumWeek[]>;
  getDailyActivities(weekId: string): Promise<DailyActivity[]>;
  getChildProgressByWeek(childId: string, weekId: string): Promise<ChildProgress[]>;
  upsertChildProgress(progress: InsertChildProgress): Promise<ChildProgress>;
  getCurriculumProgress(childId: string, age: number, subject: Subject): Promise<{
    totalWeeks: number;
    completedWeeks: number;
    totalActivities: number;
    completedActivities: number;
    progressPercentage: number;
  }>;
  
  // Elective modules
  listElectiveModules(age: number): Promise<{
    key: string;
    title: string;
    icon: string;
    shortDescription: string;
    learningGoals: string[];
    weekCount: number;
    activityCount: number;
  }[]>;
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

  // Curriculum system operations
  async batchUpsertWeeks(weeks: InsertCurriculumWeek[]): Promise<CurriculumWeek[]> {
    const upsertedWeeks: CurriculumWeek[] = [];
    
    for (const week of weeks) {
      const [existingWeek] = await db
        .select()
        .from(curriculum_weeks)
        .where(and(
          eq(curriculum_weeks.age, week.age),
          eq(curriculum_weeks.subject, week.subject),
          eq(curriculum_weeks.week_number, week.week_number)
        ));

      if (existingWeek) {
        const [updatedWeek] = await db
          .update(curriculum_weeks)
          .set({ ...week, updated_at: new Date() })
          .where(eq(curriculum_weeks.id, existingWeek.id))
          .returning();
        upsertedWeeks.push(updatedWeek);
      } else {
        const [newWeek] = await db
          .insert(curriculum_weeks)
          .values(week)
          .returning();
        upsertedWeeks.push(newWeek);
      }
    }
    
    return upsertedWeeks;
  }

  async batchUpsertDaily(activities: InsertDailyActivity[]): Promise<DailyActivity[]> {
    const upsertedActivities: DailyActivity[] = [];
    
    for (const activity of activities) {
      if (!activity.week_id) {
        throw new Error('Activity must have a week_id');
      }
      
      const [existingActivity] = await db
        .select()
        .from(daily_activities)
        .where(and(
          eq(daily_activities.week_id, activity.week_id),
          eq(daily_activities.day_number, activity.day_number)
        ));

      if (existingActivity) {
        const [updatedActivity] = await db
          .update(daily_activities)
          .set(activity)
          .where(eq(daily_activities.id, existingActivity.id))
          .returning();
        upsertedActivities.push(updatedActivity);
      } else {
        const [newActivity] = await db
          .insert(daily_activities)
          .values(activity)
          .returning();
        upsertedActivities.push(newActivity);
      }
    }
    
    return upsertedActivities;
  }

  async getWeeks(options: { age: number; subject: Subject }): Promise<CurriculumWeek[]> {
    return await db
      .select()
      .from(curriculum_weeks)
      .where(and(
        eq(curriculum_weeks.age, options.age),
        eq(curriculum_weeks.subject, options.subject)
      ))
      .orderBy(asc(curriculum_weeks.week_number));
  }

  async getDailyActivities(weekId: string): Promise<DailyActivity[]> {
    return await db
      .select()
      .from(daily_activities)
      .where(eq(daily_activities.week_id, weekId))
      .orderBy(asc(daily_activities.day_number));
  }

  async getChildProgressByWeek(childId: string, weekId: string): Promise<ChildProgress[]> {
    const results = await db
      .select({ progress: child_progress })
      .from(child_progress)
      .innerJoin(daily_activities, eq(child_progress.activity_id, daily_activities.id))
      .where(and(
        eq(child_progress.child_id, childId),
        eq(daily_activities.week_id, weekId)
      ));
    
    return results.map(result => result.progress);
  }

  async upsertChildProgress(progress: InsertChildProgress): Promise<ChildProgress> {
    if (!progress.child_id || !progress.activity_id) {
      throw new Error('Child progress must have both child_id and activity_id');
    }
    
    const [existingProgress] = await db
      .select()
      .from(child_progress)
      .where(and(
        eq(child_progress.child_id, progress.child_id),
        eq(child_progress.activity_id, progress.activity_id)
      ));

    if (existingProgress) {
      const [updatedProgress] = await db
        .update(child_progress)
        .set({ ...progress, updated_at: new Date() })
        .where(eq(child_progress.id, existingProgress.id))
        .returning();
      return updatedProgress;
    } else {
      const [newProgress] = await db
        .insert(child_progress)
        .values(progress)
        .returning();
      return newProgress;
    }
  }

  async getCurriculumProgress(childId: string, age: number, subject: Subject): Promise<{
    totalWeeks: number;
    completedWeeks: number;
    totalActivities: number;
    completedActivities: number;
    progressPercentage: number;
  }> {
    // Get total weeks and activities for this age/subject
    const weeks = await this.getWeeks({ age, subject });
    const totalWeeks = weeks.length;
    
    let totalActivities = 0;
    let completedActivities = 0;
    let completedWeeks = 0;

    for (const week of weeks) {
      const activities = await this.getDailyActivities(week.id);
      totalActivities += activities.length;

      const progress = await this.getChildProgressByWeek(childId, week.id);
      const completedInThisWeek = progress.filter(p => p.completion_status === 'completed').length;
      
      completedActivities += completedInThisWeek;
      
      // Week is considered completed if at least 80% of activities are done
      if (completedInThisWeek / activities.length >= 0.8) {
        completedWeeks++;
      }
    }

    const progressPercentage = totalActivities > 0 ? Math.round((completedActivities / totalActivities) * 100) : 0;

    return {
      totalWeeks,
      completedWeeks,
      totalActivities,
      completedActivities,
      progressPercentage
    };
  }

  async listElectiveModules(age: number): Promise<{
    key: string;
    title: string;
    icon: string;
    shortDescription: string;
    learningGoals: string[];
    weekCount: number;
    activityCount: number;
  }[]> {
    const electives = [
      {
        key: 'ElectiveClimate',
        title: 'Climate Change & Environment',
        icon: '🌍',
        shortDescription: 'Explore climate science, environmental protection, and sustainable living through hands-on activities and global perspectives.',
        learningGoals: [
          'Understand basic climate science concepts',
          'Develop environmental awareness and responsibility',
          'Learn about renewable energy and sustainability',
          'Explore climate adaptation strategies',
          'Practice environmental conservation skills'
        ]
      },
      {
        key: 'ElectiveNutrition',
        title: 'Nutrition & Food Science',
        icon: '🥗',
        shortDescription: 'Discover the science of nutrition, food systems, and healthy eating through cultural exploration and practical cooking.',
        learningGoals: [
          'Learn basic nutrition principles and food groups',
          'Understand how food affects health and energy',
          'Explore cultural food traditions and practices',
          'Develop cooking skills and food safety knowledge',
          'Practice reading nutrition labels and making healthy choices'
        ]
      },
      {
        key: 'ElectiveFinance',
        title: 'Financial Literacy & Economics',
        icon: '💰',
        shortDescription: 'Build financial literacy skills including money management, economics basics, and entrepreneurship concepts.',
        learningGoals: [
          'Understand basic money concepts and currency',
          'Learn saving, spending, and budgeting skills',
          'Explore different economic systems and trade',
          'Develop entrepreneurship and business thinking',
          'Practice making financial decisions and comparisons'
        ]
      }
    ];

    // Get week and activity counts for each elective (if curriculum exists)
    const electivesWithCounts = await Promise.all(electives.map(async (elective) => {
      try {
        const weeks = await this.getWeeks({ age, subject: elective.key as Subject });
        const weekCount = weeks.length;
        
        // Estimate activities (typically 5 per week)
        const activityCount = weekCount * 5;
        
        return {
          ...elective,
          weekCount,
          activityCount
        };
      } catch (error) {
        // If curriculum doesn't exist yet, return estimated counts
        return {
          ...elective,
          weekCount: 52,
          activityCount: 260
        };
      }
    }));

    return electivesWithCounts;
  }
}

export const storage = new DatabaseStorage();