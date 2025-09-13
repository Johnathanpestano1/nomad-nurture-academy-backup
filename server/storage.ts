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
  concepts,
  activityConcepts,
  childMastery,
  performanceLog,
  recommendations,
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
  type Subject,
  type Concept,
  type InsertConcept,
  type ActivityConcept,
  type InsertActivityConcept,
  type ChildMastery,
  type InsertChildMastery,
  type PerformanceLog,
  type InsertPerformanceLog,
  type Recommendation,
  type InsertRecommendation
} from "@shared/schema";
import { db } from "./db";
import { eq, sql, and, desc, asc, gte, lte } from "drizzle-orm";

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
  
  // ===== MASTERY ENGINE OPERATIONS =====
  // Concept management
  getConcepts(subject?: string, age?: number): Promise<Concept[]>;
  getConceptById(id: string): Promise<Concept | undefined>;
  createConcept(concept: InsertConcept): Promise<Concept>;
  
  // Activity-concept mappings
  getActivityConceptMappings(activityId: string): Promise<ActivityConcept[]>;
  createActivityConceptMapping(mapping: InsertActivityConcept): Promise<ActivityConcept>;
  
  // Child mastery tracking
  getChildMastery(childId: string, conceptId?: string): Promise<ChildMastery[]>;
  updateChildMastery(childId: string, conceptId: string, updates: Partial<ChildMastery>): Promise<ChildMastery>;
  initializeChildMastery(childId: string, conceptId: string): Promise<ChildMastery>;
  
  // Performance logging
  logPerformance(performanceData: InsertPerformanceLog): Promise<PerformanceLog>;
  getPerformanceHistory(childId: string, limit?: number): Promise<PerformanceLog[]>;
  
  // Recommendations
  getRecommendations(childId: string, active?: boolean): Promise<Recommendation[]>;
  createRecommendation(recommendation: InsertRecommendation): Promise<Recommendation>;
  updateRecommendation(id: string, updates: Partial<Recommendation>): Promise<Recommendation>;
  deactivateRecommendations(childId: string): Promise<void>;
  
  // Mastery analytics
  getMasteryState(childId: string): Promise<{
    conceptId: string;
    conceptName: string;
    subject: string;
    currentScore: number;
    stability: number;
    masteryLevel: 'learning' | 'practicing' | 'mastered' | 'overdue';
    lastPracticedAt: Date | null;
    dueAt: Date | null;
  }[]>;
  
  getMasteryInsights(childId: string): Promise<{
    strongSubjects: string[];
    weakSubjects: string[];
    overdueConcepts: number;
    masteredConcepts: number;
    totalConcepts: number;
    avgMasteryScore: number;
  }>;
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

  // ===== MASTERY ENGINE IMPLEMENTATIONS =====
  
  // Concept management
  async getConcepts(subject?: string, age?: number): Promise<Concept[]> {
    let query = db.select().from(concepts);
    
    if (subject && age) {
      query = query.where(and(
        eq(concepts.subject, subject),
        lte(concepts.ageMin, age),
        gte(concepts.ageMax, age)
      ));
    } else if (subject) {
      query = query.where(eq(concepts.subject, subject));
    } else if (age) {
      query = query.where(and(
        lte(concepts.ageMin, age),
        gte(concepts.ageMax, age)
      ));
    }
    
    return await query.orderBy(asc(concepts.subject), asc(concepts.difficultyBand));
  }

  async getConceptById(id: string): Promise<Concept | undefined> {
    const [concept] = await db.select().from(concepts).where(eq(concepts.id, id));
    return concept;
  }

  async createConcept(concept: InsertConcept): Promise<Concept> {
    const [newConcept] = await db.insert(concepts).values(concept).returning();
    return newConcept;
  }

  // Activity-concept mappings
  async getActivityConceptMappings(activityId: string): Promise<ActivityConcept[]> {
    return await db
      .select()
      .from(activityConcepts)
      .where(eq(activityConcepts.activityId, activityId))
      .orderBy(desc(activityConcepts.weight));
  }

  async createActivityConceptMapping(mapping: InsertActivityConcept): Promise<ActivityConcept> {
    const [newMapping] = await db.insert(activityConcepts).values(mapping).returning();
    return newMapping;
  }

  // Child mastery tracking
  async getChildMastery(childId: string, conceptId?: string): Promise<ChildMastery[]> {
    let query = db.select().from(childMastery).where(eq(childMastery.childId, childId));
    
    if (conceptId) {
      query = query.where(and(
        eq(childMastery.childId, childId),
        eq(childMastery.conceptId, conceptId)
      ));
    }
    
    return await query.orderBy(desc(childMastery.updatedAt));
  }

  async updateChildMastery(childId: string, conceptId: string, updates: Partial<ChildMastery>): Promise<ChildMastery> {
    const [updated] = await db
      .update(childMastery)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(
        eq(childMastery.childId, childId),
        eq(childMastery.conceptId, conceptId)
      ))
      .returning();
    
    if (!updated) {
      throw new Error(`No mastery record found for child ${childId}, concept ${conceptId}`);
    }
    
    return updated;
  }

  async initializeChildMastery(childId: string, conceptId: string): Promise<ChildMastery> {
    const initialMastery: InsertChildMastery = {
      childId,
      conceptId,
      score: 0.1, // BKT initial probability
      stability: 0.1,
      streak: 0,
      totalExposures: 0,
      correctExposures: 0,
      averageTimeSpent: 0,
      lastDifficulty: 1,
      forgettingRate: 0.3,
      optimalInterval: 1
    };
    
    const [newMastery] = await db.insert(childMastery).values(initialMastery).returning();
    return newMastery;
  }

  // Performance logging
  async logPerformance(performanceData: InsertPerformanceLog): Promise<PerformanceLog> {
    const [logged] = await db.insert(performanceLog).values(performanceData).returning();
    return logged;
  }

  async getPerformanceHistory(childId: string, limit: number = 100): Promise<PerformanceLog[]> {
    return await db
      .select()
      .from(performanceLog)
      .where(eq(performanceLog.childId, childId))
      .orderBy(desc(performanceLog.completedAt))
      .limit(limit);
  }

  // Recommendations
  async getRecommendations(childId: string, active: boolean = true): Promise<Recommendation[]> {
    let query = db.select().from(recommendations).where(eq(recommendations.childId, childId));
    
    if (active) {
      query = query.where(and(
        eq(recommendations.childId, childId),
        eq(recommendations.isActive, true),
        sql`${recommendations.expiresAt} > NOW()`
      ));
    }
    
    return await query.orderBy(desc(recommendations.priority), desc(recommendations.generatedAt));
  }

  async createRecommendation(recommendation: InsertRecommendation): Promise<Recommendation> {
    const [newRecommendation] = await db.insert(recommendations).values(recommendation).returning();
    return newRecommendation;
  }

  async updateRecommendation(id: string, updates: Partial<Recommendation>): Promise<Recommendation> {
    const [updated] = await db
      .update(recommendations)
      .set(updates)
      .where(eq(recommendations.id, id))
      .returning();
    
    if (!updated) {
      throw new Error(`No recommendation found with id ${id}`);
    }
    
    return updated;
  }

  async deactivateRecommendations(childId: string): Promise<void> {
    await db
      .update(recommendations)
      .set({ isActive: false })
      .where(eq(recommendations.childId, childId));
  }

  // Mastery analytics
  async getMasteryState(childId: string): Promise<{
    conceptId: string;
    conceptName: string;
    subject: string;
    currentScore: number;
    stability: number;
    masteryLevel: 'learning' | 'practicing' | 'mastered' | 'overdue';
    lastPracticedAt: Date | null;
    dueAt: Date | null;
  }[]> {
    const masteryData = await db
      .select({
        conceptId: childMastery.conceptId,
        conceptName: concepts.name,
        subject: concepts.subject,
        score: childMastery.score,
        stability: childMastery.stability,
        lastPracticedAt: childMastery.lastPracticedAt,
        dueAt: childMastery.dueAt
      })
      .from(childMastery)
      .innerJoin(concepts, eq(childMastery.conceptId, concepts.id))
      .where(eq(childMastery.childId, childId));
    
    const now = new Date();
    
    return masteryData.map(mastery => {
      const score = parseFloat(mastery.score.toString());
      const stability = parseFloat(mastery.stability.toString());
      
      // Apply simple forgetting curve (simplified for storage layer)
      const daysSince = mastery.lastPracticedAt 
        ? (Date.now() - mastery.lastPracticedAt.getTime()) / (1000 * 60 * 60 * 24)
        : 0;
      const currentScore = Math.max(0.05, score * Math.exp(-0.3 * daysSince));
      
      // Determine mastery level
      let masteryLevel: 'learning' | 'practicing' | 'mastered' | 'overdue';
      if (mastery.dueAt && mastery.dueAt < now) {
        masteryLevel = 'overdue';
      } else if (currentScore >= 0.85 && stability >= 0.7) {
        masteryLevel = 'mastered';
      } else if (currentScore >= 0.6) {
        masteryLevel = 'practicing';
      } else {
        masteryLevel = 'learning';
      }
      
      return {
        conceptId: mastery.conceptId,
        conceptName: mastery.conceptName,
        subject: mastery.subject,
        currentScore: currentScore,
        stability: stability,
        masteryLevel: masteryLevel,
        lastPracticedAt: mastery.lastPracticedAt,
        dueAt: mastery.dueAt
      };
    });
  }

  async getMasteryInsights(childId: string): Promise<{
    strongSubjects: string[];
    weakSubjects: string[];
    overdueConcepts: number;
    masteredConcepts: number;
    totalConcepts: number;
    avgMasteryScore: number;
  }> {
    const masteryState = await this.getMasteryState(childId);
    
    if (masteryState.length === 0) {
      return {
        strongSubjects: [],
        weakSubjects: [],
        overdueConcepts: 0,
        masteredConcepts: 0,
        totalConcepts: 0,
        avgMasteryScore: 0
      };
    }
    
    // Group by subject
    const subjectMastery = new Map<string, number[]>();
    for (const concept of masteryState) {
      if (!subjectMastery.has(concept.subject)) {
        subjectMastery.set(concept.subject, []);
      }
      subjectMastery.get(concept.subject)!.push(concept.currentScore);
    }
    
    // Calculate subject averages
    const subjectAverages = Array.from(subjectMastery.entries()).map(([subject, scores]) => ({
      subject,
      avgScore: scores.reduce((a, b) => a + b, 0) / scores.length
    }));
    
    // Sort by score
    subjectAverages.sort((a, b) => b.avgScore - a.avgScore);
    
    const strongSubjects = subjectAverages
      .filter(s => s.avgScore >= 0.75)
      .map(s => s.subject);
    
    const weakSubjects = subjectAverages
      .filter(s => s.avgScore < 0.5)
      .map(s => s.subject);
    
    const overdueConcepts = masteryState.filter(c => c.masteryLevel === 'overdue').length;
    const masteredConcepts = masteryState.filter(c => c.masteryLevel === 'mastered').length;
    const totalConcepts = masteryState.length;
    const avgMasteryScore = masteryState.reduce((sum, c) => sum + c.currentScore, 0) / totalConcepts;
    
    return {
      strongSubjects,
      weakSubjects,
      overdueConcepts,
      masteredConcepts,
      totalConcepts,
      avgMasteryScore
    };
  }
}

export const storage = new DatabaseStorage();