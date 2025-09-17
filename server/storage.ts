import {
  users,
  children,
  worldschoolingActivities,
  activityCompletions,
  achievements,
  childAchievements,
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
  standards_frameworks,
  standards,
  activity_standards,
  age_grade_mappings,
  usageQuotas,
  type Child,
  type InsertChild,
  type WorldschoolingActivity,
  type InsertWorldschoolingActivity,
  type Progress,
  type Achievement,
  type ChildAchievement,
  type InsertChildAchievement,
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
  type InsertRecommendation,
  type StandardsFramework,
  type Standard,
  type ActivityStandard,
  type InsertActivityStandard,
  type AgeGradeMapping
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
  getChildren(parentId: string, includeArchived?: boolean): Promise<Child[]>;
  createChild(parentId: string, child: any): Promise<Child>;
  updateChild(id: string, child: Partial<Child>): Promise<Child | undefined>;
  deleteChild(childId: string): Promise<void>;
  
  // AI and Parent Controls operations
  createParentControls(data: any): Promise<any>;
  getParentControls(parentId: string, childId?: string): Promise<any>;
  updateParentControls(childId: string, controls: any): Promise<any>;
  updateChildAIPreferences(childId: string, preferences: any): Promise<Child | undefined>;
  getAIUsageStats(childId: string, month?: string): Promise<any>;
  getChildConversations(childId: string, limit?: number): Promise<any[]>;
  trackAIUsage(data: any): Promise<void>;

  // Subscription operations
  getUserSubscription(userId: string): Promise<any>;
  getAiUsage(childId: string, options: { start: Date; end: Date }): Promise<any[]>;
  
  // Activity operations
  getActivitiesByAge(age: number): Promise<WorldschoolingActivity[]>;
  getActivitiesByDestination(destination: string): Promise<WorldschoolingActivity[]>;
  getActivityById(id: string): Promise<WorldschoolingActivity | undefined>;
  createActivity(activity: InsertWorldschoolingActivity): Promise<WorldschoolingActivity>;
  
  // Progress tracking
  recordActivityCompletion(completion: any): Promise<any>;
  getChildProgress(childId: string): Promise<Progress | undefined>;
  updateProgress(childId: string, progressData: any): Promise<Progress>;
  
  // Child Achievements
  getChildAchievements(childId: string): Promise<ChildAchievement[]>;
  awardAchievement(childId: string, achievementId: string): Promise<ChildAchievement>;
  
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

  // AI Conversation Usage Quota operations
  getUsageQuota(userId: string, date: string, period?: 'daily' | 'monthly'): Promise<any>;
  createUsageQuota(quota: any): Promise<any>;
  incrementConversationUsage(userId: string): Promise<void>;
  getDailyConversationCount(userId: string, date?: string): Promise<number>;
  
  // ===== CURRICULUM STANDARDS OPERATIONS =====
  // Standards frameworks management
  listFrameworks(activeOnly?: boolean): Promise<{
    id: string;
    code: string;
    name: string;
    country: string;
    url?: string;
    version?: string;
    description?: string;
    isActive: boolean;
  }[]>;
  
  getFrameworkById(id: string): Promise<{
    id: string;
    code: string;
    name: string;
    country: string;
    url?: string;
    version?: string;
    description?: string;
    isActive: boolean;
  } | undefined>;
  
  // Standards querying and filtering
  listStandards(filter: {
    frameworkCode?: string;
    subject?: string;
    gradeBand?: string;
    ageRange?: string;
    query?: string;
    limit?: number;
    offset?: number;
  }): Promise<{
    standards: {
      id: string;
      code: string;
      title: string;
      description: string;
      subject: string;
      gradeBand: string;
      ageRange: string;
      tags: string[];
      framework: {
        code: string;
        name: string;
        country: string;
      };
    }[];
    total: number;
  }>;
  
  getStandardById(id: string): Promise<{
    id: string;
    code: string;
    title: string;
    description: string;
    subject: string;
    gradeBand: string;
    ageRange: string;
    tags: string[];
    parentCode?: string;
    level: number;
    isCore: boolean;
    framework: {
      code: string;
      name: string;
      country: string;
    };
  } | undefined>;
  
  // Activity-standards mappings
  getActivityStandards(activityId: string, frameworkCode?: string): Promise<{
    id: string;
    confidence: number;
    method: string;
    mappedBy?: string;
    mappedAt: Date;
    isVerified: boolean;
    notes?: string;
    standard: {
      id: string;
      code: string;
      title: string;
      description: string;
      subject: string;
      gradeBand: string;
      ageRange: string;
      framework: {
        code: string;
        name: string;
      };
    };
  }[]>;
  
  createActivityStandardMapping(mapping: {
    activityId: string;
    standardId: string;
    confidence: number;
    method: string;
    mappedBy: string;
    notes?: string;
  }): Promise<void>;
  
  updateActivityStandardMapping(id: string, updates: {
    confidence?: number;
    isVerified?: boolean;
    verifiedBy?: string;
    notes?: string;
  }): Promise<void>;
  
  removeActivityStandardMapping(id: string): Promise<void>;
  
  // Bulk operations for auto-mapping
  bulkCreateActivityStandardMappings(mappings: {
    activityId: string;
    standardId: string;
    confidence: number;
    method: string;
    mappedBy: string;
    notes?: string;
  }[]): Promise<void>;
  
  clearAutoMappings(frameworkCode: string): Promise<void>;
  
  // Compliance reporting
  getComplianceReport(options: {
    childId: string;
    frameworkCode: string;
    subjects?: string[];
    startDate?: Date;
    endDate?: Date;
  }): Promise<{
    child: {
      id: string;
      name: string;
      age: number;
      preferredCurriculum?: string;
    };
    framework: {
      code: string;
      name: string;
      country: string;
    };
    reportPeriod: {
      start: Date;
      end: Date;
    };
    coverage: {
      subject: string;
      totalStandards: number;
      coveredStandards: number;
      coveragePercentage: number;
      gradeBands: {
        gradeBand: string;
        totalStandards: number;
        coveredStandards: number;
        coveragePercentage: number;
      }[];
    }[];
    coveredStandards: {
      standard: {
        code: string;
        title: string;
        subject: string;
        gradeBand: string;
        description: string;
      };
      activities: {
        id: string;
        title: string;
        completedAt: Date;
        evidence?: any;
        location?: string;
      }[];
    }[];
    uncoveredStandards: {
      standard: {
        code: string;
        title: string;
        subject: string;
        gradeBand: string;
        description: string;
        isCore: boolean;
      };
      priority: 'high' | 'medium' | 'low';
    }[];
    summary: {
      totalActivitiesCompleted: number;
      totalStandardsCovered: number;
      totalStandardsForAge: number;
      overallCoveragePercentage: number;
      subjectBreakdown: Record<string, number>;
    };
  }>;
  
  // Age-grade mappings
  getAgeGradeMappings(frameworkCode: string, age?: number): Promise<{
    age: number;
    gradeBand: string;
    yearLevel?: string;
    isTypical: boolean;
  }[]>;
  
  // Analytics for standards compliance
  getStandardsCoverageAnalytics(options: {
    frameworkCode: string;
    ageRange?: { min: number; max: number };
    subjects?: string[];
  }): Promise<{
    totalStandards: number;
    mappedStandards: number;
    mappingCoverage: number;
    subjectBreakdown: {
      subject: string;
      totalStandards: number;
      mappedStandards: number;
      coverage: number;
    }[];
    confidenceDistribution: {
      range: string;
      count: number;
      percentage: number;
    }[];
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

  async getChildren(parentId: string, includeArchived?: boolean): Promise<Child[]> {
    if (includeArchived) {
      return await db.select().from(children).where(eq(children.parentId, parentId));
    } else {
      return await db.select().from(children).where(
        and(
          eq(children.parentId, parentId),
          eq(children.archived, false)
        )
      );
    }
  }

  async createChild(parentId: string, child: any): Promise<Child> {
    console.log('Creating child with data:', child);
    const childData = {
      ...child,
      parentId,
    };
    
    const [newChild] = await db.insert(children).values(childData).returning();
    return newChild;
  }
  
  async deleteChild(childId: string): Promise<void> {
    await db.delete(children).where(eq(children.id, childId));
  }

  // AI and Parent Controls operations
  async createParentControls(data: any): Promise<any> {
    // For now, return a simple success object since parental controls
    // may be stored in a separate table or as part of user preferences
    console.log('Creating parent controls:', data);
    return { success: true, ...data };
  }

  async getParentControls(parentId: string, childId?: string): Promise<any> {
    // Return default parent controls structure
    return {
      contentFiltering: {
        enabled: true,
        strictLevel: 'medium',
        blockedKeywords: [],
        approvedTopics: [],
        blockedTopics: []
      },
      timeLimits: {
        dailyMinutes: 120,
        sessionMaxMinutes: 30,
        allowedHours: []
      },
      interactionControls: {
        allowVoiceInteractions: true,
        allowImageGeneration: false,
        allowCodeExecution: false,
        emergencyStopEnabled: true,
        notifyOnSensitiveTopics: true
      },
      approvedSubjects: ['math', 'reading', 'science', 'geography']
    };
  }

  async updateParentControls(childId: string, controls: any): Promise<any> {
    console.log('Updating parent controls for child:', childId, controls);
    // For now, return the updated controls
    // In a full implementation, this would update a parental_controls table
    return { success: true, childId, ...controls };
  }

  async updateChildAIPreferences(childId: string, preferences: any): Promise<Child | undefined> {
    const [child] = await db
      .update(children)
      .set({ 
        aiPreferences: preferences,
        updatedAt: new Date() 
      })
      .where(eq(children.id, childId))
      .returning();
    return child;
  }

  async getAIUsageStats(childId: string, month?: string): Promise<any> {
    // Return mock AI usage stats for now
    // In a full implementation, this would query an ai_usage_logs table
    console.log('Getting AI usage stats for child:', childId, 'month:', month);
    return {
      totalInteractions: 0,
      totalMinutes: 0,
      averageSessionLength: 0,
      favoriteTopics: [],
      recentSessions: []
    };
  }

  async getChildConversations(childId: string, limit?: number): Promise<any[]> {
    // Return empty conversations for now
    // In a full implementation, this would query a conversations table
    console.log('Getting conversations for child:', childId, 'limit:', limit);
    return [];
  }

  async trackAIUsage(data: any): Promise<void> {
    console.log('Tracking AI usage:', data);
    // For now, just log the usage
    // In a full implementation, this would insert into an ai_usage_logs table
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

  // Child Achievements
  async getChildAchievements(childId: string): Promise<ChildAchievement[]> {
    return await db
      .select({
        id: childAchievements.id,
        childId: childAchievements.childId,
        achievementId: childAchievements.achievementId,
        earnedAt: childAchievements.earnedAt,
        // Join achievement details
        achievement: {
          id: achievements.id,
          name: achievements.name,
          title: achievements.title,
          description: achievements.description,
          iconUrl: achievements.iconUrl,
          badgeUrl: achievements.badgeUrl
        }
      })
      .from(childAchievements)
      .leftJoin(achievements, eq(childAchievements.achievementId, achievements.id))
      .where(eq(childAchievements.childId, childId))
      .orderBy(desc(childAchievements.earnedAt));
  }

  async awardAchievement(childId: string, achievementId: string): Promise<ChildAchievement> {
    const [newChildAchievement] = await db
      .insert(childAchievements)
      .values({ childId, achievementId })
      .returning();
    return newChildAchievement;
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
    const baseQuery = db.select().from(concepts);
    
    let finalQuery;
    if (subject && age) {
      finalQuery = baseQuery.where(and(
        eq(concepts.subject, subject),
        lte(concepts.ageMin, age),
        gte(concepts.ageMax, age)
      ));
    } else if (subject) {
      finalQuery = baseQuery.where(eq(concepts.subject, subject));
    } else if (age) {
      finalQuery = baseQuery.where(and(
        lte(concepts.ageMin, age),
        gte(concepts.ageMax, age)
      ));
    } else {
      finalQuery = baseQuery;
    }
    
    return await finalQuery.orderBy(asc(concepts.subject), asc(concepts.difficultyBand));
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
    const baseQuery = db.select().from(childMastery);
    
    let finalQuery;
    if (conceptId) {
      finalQuery = baseQuery.where(and(
        eq(childMastery.childId, childId),
        eq(childMastery.conceptId, conceptId)
      ));
    } else {
      finalQuery = baseQuery.where(eq(childMastery.childId, childId));
    }
    
    return await finalQuery.orderBy(desc(childMastery.updatedAt));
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
      score: '0.1000', // BKT initial probability
      stability: '0.1000',
      streak: 0,
      totalExposures: 0,
      correctExposures: 0,
      averageTimeSpent: 0,
      lastDifficulty: 1,
      forgettingRate: '0.3000',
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
    const baseQuery = db.select().from(recommendations);
    
    let finalQuery;
    if (active) {
      finalQuery = baseQuery.where(and(
        eq(recommendations.childId, childId),
        eq(recommendations.isActive, true),
        sql`${recommendations.expiresAt} > NOW()`
      ));
    } else {
      finalQuery = baseQuery.where(eq(recommendations.childId, childId));
    }
    
    return await finalQuery.orderBy(desc(recommendations.priority), desc(recommendations.generatedAt));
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
        conceptId: mastery.conceptId || '',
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

  // ===== CURRICULUM STANDARDS OPERATIONS IMPLEMENTATION =====
  
  // Standards frameworks management
  async listFrameworks(activeOnly: boolean = true): Promise<{
    id: string;
    code: string;
    name: string;
    country: string;
    url?: string;
    version?: string;
    description?: string;
    isActive: boolean;
  }[]> {
    const baseQuery = db.select({
      id: standards_frameworks.id,
      code: standards_frameworks.code,
      name: standards_frameworks.name,
      country: standards_frameworks.country,
      url: standards_frameworks.url,
      version: standards_frameworks.version,
      description: standards_frameworks.description,
      isActive: standards_frameworks.isActive
    }).from(standards_frameworks);

    const finalQuery = activeOnly 
      ? baseQuery.where(eq(standards_frameworks.isActive, true))
      : baseQuery;

    const results = await finalQuery.orderBy(standards_frameworks.code);
    
    return results.map(framework => ({
      id: framework.id,
      code: framework.code,
      name: framework.name,
      country: framework.country,
      url: framework.url || undefined,
      version: framework.version || undefined,
      description: framework.description || undefined,
      isActive: framework.isActive || false
    }));
  }

  async getFrameworkById(id: string): Promise<{
    id: string;
    code: string;
    name: string;
    country: string;
    url?: string;
    version?: string;
    description?: string;
    isActive: boolean;
  } | undefined> {
    const [framework] = await db
      .select({
        id: standards_frameworks.id,
        code: standards_frameworks.code,
        name: standards_frameworks.name,
        country: standards_frameworks.country,
        url: standards_frameworks.url,
        version: standards_frameworks.version,
        description: standards_frameworks.description,
        isActive: standards_frameworks.isActive
      })
      .from(standards_frameworks)
      .where(eq(standards_frameworks.id, id))
      .limit(1);

    if (!framework) return undefined;
    
    return {
      id: framework.id,
      code: framework.code,
      name: framework.name,
      country: framework.country,
      url: framework.url || undefined,
      version: framework.version || undefined,
      description: framework.description || undefined,
      isActive: framework.isActive || false
    };
  }

  // Standards querying and filtering
  async listStandards(filter: {
    frameworkCode?: string;
    subject?: string;
    gradeBand?: string;
    ageRange?: string;
    query?: string;
    limit?: number;
    offset?: number;
  }): Promise<{
    standards: {
      id: string;
      code: string;
      title: string;
      description: string;
      subject: string;
      gradeBand: string;
      ageRange: string;
      tags: string[];
      framework: {
        code: string;
        name: string;
        country: string;
      };
    }[];
    total: number;
  }> {
    const limit = filter.limit || 50;
    const offset = filter.offset || 0;

    // Build the base query with joins
    let baseQuery = db
      .select({
        id: standards.id,
        code: standards.code,
        title: standards.title,
        description: standards.description,
        subject: standards.subject,
        gradeBand: standards.gradeBand,
        ageRange: standards.ageRange,
        tags: standards.tags,
        frameworkCode: standards_frameworks.code,
        frameworkName: standards_frameworks.name,
        frameworkCountry: standards_frameworks.country
      })
      .from(standards)
      .innerJoin(standards_frameworks, eq(standards.frameworkId, standards_frameworks.id));

    // Apply filters
    const conditions = [];
    
    if (filter.frameworkCode) {
      conditions.push(eq(standards_frameworks.code, filter.frameworkCode));
    }
    if (filter.subject) {
      conditions.push(eq(standards.subject, filter.subject));
    }
    if (filter.gradeBand) {
      conditions.push(eq(standards.gradeBand, filter.gradeBand));
    }
    if (filter.ageRange) {
      conditions.push(eq(standards.ageRange, filter.ageRange));
    }
    if (filter.query) {
      const queryLower = `%${filter.query.toLowerCase()}%`;
      conditions.push(
        sql`(LOWER(${standards.title}) LIKE ${queryLower} OR 
             LOWER(${standards.description}) LIKE ${queryLower} OR 
             LOWER(${standards.code}) LIKE ${queryLower})`
      );
    }

    const finalBaseQuery = conditions.length > 0 
      ? baseQuery.where(and(...conditions))
      : baseQuery;

    // Get total count
    const countQuery = db
      .select({ count: sql<number>`count(*)` })
      .from(standards)
      .innerJoin(standards_frameworks, eq(standards.frameworkId, standards_frameworks.id));

    const finalCountQuery = conditions.length > 0
      ? countQuery.where(and(...conditions))
      : countQuery;

    const [{ count: total }] = await finalCountQuery;

    // Get paginated results
    const results = await finalBaseQuery
      .orderBy(standards_frameworks.code, standards.subject, standards.gradeBand, standards.code)
      .limit(limit)
      .offset(offset);

    return {
      standards: results.map(row => ({
        id: row.id,
        code: row.code,
        title: row.title,
        description: row.description,
        subject: row.subject,
        gradeBand: row.gradeBand,
        ageRange: row.ageRange,
        tags: Array.isArray(row.tags) ? row.tags : [],
        framework: {
          code: row.frameworkCode,
          name: row.frameworkName,
          country: row.frameworkCountry
        }
      })),
      total
    };
  }

  async getStandardById(id: string): Promise<{
    id: string;
    code: string;
    title: string;
    description: string;
    subject: string;
    gradeBand: string;
    ageRange: string;
    tags: string[];
    parentCode?: string;
    level: number;
    isCore: boolean;
    framework: {
      code: string;
      name: string;
      country: string;
    };
  } | undefined> {
    const [result] = await db
      .select({
        id: standards.id,
        code: standards.code,
        title: standards.title,
        description: standards.description,
        subject: standards.subject,
        gradeBand: standards.gradeBand,
        ageRange: standards.ageRange,
        tags: standards.tags,
        parentCode: standards.parentCode,
        level: standards.level,
        isCore: standards.isCore,
        frameworkCode: standards_frameworks.code,
        frameworkName: standards_frameworks.name,
        frameworkCountry: standards_frameworks.country
      })
      .from(standards)
      .innerJoin(standards_frameworks, eq(standards.frameworkId, standards_frameworks.id))
      .where(eq(standards.id, id))
      .limit(1);

    if (!result) {
      return undefined;
    }

    return {
      id: result.id,
      code: result.code,
      title: result.title,
      description: result.description,
      subject: result.subject,
      gradeBand: result.gradeBand,
      ageRange: result.ageRange,
      tags: Array.isArray(result.tags) ? result.tags : [],
      parentCode: result.parentCode || undefined,
      level: result.level || 0,
      isCore: result.isCore || false,
      framework: {
        code: result.frameworkCode,
        name: result.frameworkName,
        country: result.frameworkCountry
      }
    };
  }

  // Activity-standards mappings
  async getActivityStandards(activityId: string, frameworkCode?: string): Promise<{
    id: string;
    confidence: number;
    method: string;
    mappedBy?: string;
    mappedAt: Date;
    isVerified: boolean;
    notes?: string;
    standard: {
      id: string;
      code: string;
      title: string;
      description: string;
      subject: string;
      gradeBand: string;
      ageRange: string;
      framework: {
        code: string;
        name: string;
      };
    };
  }[]> {
    let query = db
      .select({
        id: activity_standards.id,
        confidence: activity_standards.confidence,
        method: activity_standards.method,
        mappedBy: activity_standards.mappedBy,
        mappedAt: activity_standards.mappedAt,
        isVerified: activity_standards.isVerified,
        notes: activity_standards.notes,
        standardId: standards.id,
        standardCode: standards.code,
        standardTitle: standards.title,
        standardDescription: standards.description,
        standardSubject: standards.subject,
        standardGradeBand: standards.gradeBand,
        standardAgeRange: standards.ageRange,
        frameworkCode: standards_frameworks.code,
        frameworkName: standards_frameworks.name
      })
      .from(activity_standards)
      .innerJoin(standards, eq(activity_standards.standardId, standards.id))
      .innerJoin(standards_frameworks, eq(standards.frameworkId, standards_frameworks.id))
      .where(eq(activity_standards.activityId, activityId));

    const finalQuery = frameworkCode 
      ? db.select({
          id: activity_standards.id,
          confidence: activity_standards.confidence,
          method: activity_standards.method,
          mappedBy: activity_standards.mappedBy,
          mappedAt: activity_standards.mappedAt,
          isVerified: activity_standards.isVerified,
          notes: activity_standards.notes,
          standardId: standards.id,
          standardCode: standards.code,
          standardTitle: standards.title,
          standardDescription: standards.description,
          standardSubject: standards.subject,
          standardGradeBand: standards.gradeBand,
          standardAgeRange: standards.ageRange,
          frameworkCode: standards_frameworks.code,
          frameworkName: standards_frameworks.name
        })
        .from(activity_standards)
        .innerJoin(standards, eq(activity_standards.standardId, standards.id))
        .innerJoin(standards_frameworks, eq(standards.frameworkId, standards_frameworks.id))
        .where(and(
          eq(activity_standards.activityId, activityId),
          eq(standards_frameworks.code, frameworkCode)
        ))
      : query;

    const results = await finalQuery.orderBy(desc(activity_standards.confidence), standards_frameworks.code);

    return results.map(row => ({
      id: row.id,
      confidence: parseFloat(row.confidence?.toString() || '0'),
      method: row.method,
      mappedBy: row.mappedBy || undefined,
      mappedAt: row.mappedAt || new Date(),
      isVerified: row.isVerified || false,
      notes: row.notes || undefined,
      standard: {
        id: row.standardId,
        code: row.standardCode,
        title: row.standardTitle,
        description: row.standardDescription,
        subject: row.standardSubject,
        gradeBand: row.standardGradeBand,
        ageRange: row.standardAgeRange,
        framework: {
          code: row.frameworkCode,
          name: row.frameworkName
        }
      }
    }));
  }

  async createActivityStandardMapping(mapping: {
    activityId: string;
    standardId: string;
    confidence: number;
    method: string;
    mappedBy: string;
    notes?: string;
  }): Promise<void> {
    await db.insert(activity_standards).values({
      activityId: mapping.activityId,
      standardId: mapping.standardId,
      confidence: mapping.confidence.toString(),
      method: mapping.method,
      mappedBy: mapping.mappedBy,
      mappedAt: new Date(),
      isVerified: mapping.method === 'manual',
      notes: mapping.notes
    });
  }

  async updateActivityStandardMapping(id: string, updates: {
    confidence?: number;
    isVerified?: boolean;
    verifiedBy?: string;
    notes?: string;
  }): Promise<void> {
    const updateData: any = { updatedAt: new Date() };
    
    if (updates.confidence !== undefined) {
      updateData.confidence = updates.confidence.toString();
    }
    if (updates.isVerified !== undefined) {
      updateData.isVerified = updates.isVerified;
      if (updates.isVerified && updates.verifiedBy) {
        updateData.verifiedBy = updates.verifiedBy;
        updateData.verifiedAt = new Date();
      }
    }
    if (updates.notes !== undefined) {
      updateData.notes = updates.notes;
    }

    await db
      .update(activity_standards)
      .set(updateData)
      .where(eq(activity_standards.id, id));
  }

  async removeActivityStandardMapping(id: string): Promise<void> {
    await db.delete(activity_standards).where(eq(activity_standards.id, id));
  }

  // Bulk operations for auto-mapping
  async bulkCreateActivityStandardMappings(mappings: {
    activityId: string;
    standardId: string;
    confidence: number;
    method: string;
    mappedBy: string;
    notes?: string;
  }[]): Promise<void> {
    if (mappings.length === 0) return;

    const insertData = mappings.map(mapping => ({
      activityId: mapping.activityId,
      standardId: mapping.standardId,
      confidence: mapping.confidence.toString(),
      method: mapping.method,
      mappedBy: mapping.mappedBy,
      mappedAt: new Date(),
      isVerified: mapping.method === 'manual',
      notes: mapping.notes
    }));

    // Process in batches for large operations
    const batchSize = 100;
    for (let i = 0; i < insertData.length; i += batchSize) {
      const batch = insertData.slice(i, i + batchSize);
      await db.insert(activity_standards).values(batch);
    }
  }

  async clearAutoMappings(frameworkCode: string): Promise<void> {
    await db
      .delete(activity_standards)
      .where(
        and(
          eq(activity_standards.method, 'auto'),
          sql`${activity_standards.standardId} IN (
            SELECT ${standards.id} 
            FROM ${standards} 
            JOIN ${standards_frameworks} ON ${standards.frameworkId} = ${standards_frameworks.id}
            WHERE ${standards_frameworks.code} = ${frameworkCode}
          )`
        )
      );
  }

  // Age-grade mappings
  async getAgeGradeMappings(frameworkCode: string, age?: number): Promise<{
    age: number;
    gradeBand: string;
    yearLevel?: string;
    isTypical: boolean;
  }[]> {
    let query = db
      .select({
        age: age_grade_mappings.age,
        gradeBand: age_grade_mappings.gradeBand,
        yearLevel: age_grade_mappings.yearLevel,
        isTypical: age_grade_mappings.isTypical
      })
      .from(age_grade_mappings)
      .innerJoin(standards_frameworks, eq(age_grade_mappings.frameworkId, standards_frameworks.id))
      .where(eq(standards_frameworks.code, frameworkCode));

    const finalQuery = age !== undefined
      ? db.select({
          age: age_grade_mappings.age,
          gradeBand: age_grade_mappings.gradeBand,
          yearLevel: age_grade_mappings.yearLevel,
          isTypical: age_grade_mappings.isTypical
        })
        .from(age_grade_mappings)
        .innerJoin(standards_frameworks, eq(age_grade_mappings.frameworkId, standards_frameworks.id))
        .where(and(
          eq(standards_frameworks.code, frameworkCode),
          eq(age_grade_mappings.age, age)
        ))
      : query;

    const results = await finalQuery.orderBy(age_grade_mappings.age);
    
    return results.map(row => ({
      age: row.age,
      gradeBand: row.gradeBand,
      yearLevel: row.yearLevel || undefined,
      isTypical: row.isTypical || false
    }));
  }

  // Compliance reporting (simplified implementation - can be expanded)
  async getComplianceReport(options: {
    childId: string;
    frameworkCode: string;
    subjects?: string[];
    startDate?: Date;
    endDate?: Date;
  }): Promise<any> {
    // This is a complex method - providing a basic implementation
    // In production, this would need much more sophisticated analytics
    
    const child = await this.getChild(options.childId);
    if (!child) {
      throw new Error('Child not found');
    }

    const framework = await db
      .select()
      .from(standards_frameworks)
      .where(eq(standards_frameworks.code, options.frameworkCode))
      .limit(1);

    if (!framework.length) {
      throw new Error('Framework not found');
    }

    // Basic implementation - would need more sophisticated queries in production
    return {
      child: {
        id: child.id,
        name: child.name,
        age: child.age,
        preferredCurriculum: child.preferredCurriculum
      },
      framework: {
        code: framework[0].code,
        name: framework[0].name,
        country: framework[0].country
      },
      reportPeriod: {
        start: options.startDate || new Date(Date.now() - 365 * 24 * 60 * 60 * 1000),
        end: options.endDate || new Date()
      },
      coverage: [],
      coveredStandards: [],
      uncoveredStandards: [],
      summary: {
        totalActivitiesCompleted: 0,
        totalStandardsCovered: 0,
        totalStandardsForAge: 0,
        overallCoveragePercentage: 0,
        subjectBreakdown: {}
      }
    };
  }

  // Analytics for standards compliance
  async getStandardsCoverageAnalytics(options: {
    frameworkCode: string;
    ageRange?: { min: number; max: number };
    subjects?: string[];
  }): Promise<{
    totalStandards: number;
    mappedStandards: number;
    mappingCoverage: number;
    subjectBreakdown: {
      subject: string;
      totalStandards: number;
      mappedStandards: number;
      coverage: number;
    }[];
    confidenceDistribution: {
      range: string;
      count: number;
      percentage: number;
    }[];
  }> {
    // Get total standards for framework
    let standardsQuery = db
      .select({ count: sql<number>`count(*)`, subject: standards.subject })
      .from(standards)
      .innerJoin(standards_frameworks, eq(standards.frameworkId, standards_frameworks.id))
      .where(eq(standards_frameworks.code, options.frameworkCode))
      .groupBy(standards.subject);

    const finalStandardsQuery = options.subjects && options.subjects.length > 0
      ? db.select({ count: sql<number>`count(*)`, subject: standards.subject })
        .from(standards)
        .innerJoin(standards_frameworks, eq(standards.frameworkId, standards_frameworks.id))
        .where(and(
          eq(standards_frameworks.code, options.frameworkCode),
          sql`${standards.subject} = ANY(${options.subjects})`
        ))
        .groupBy(standards.subject)
      : standardsQuery;

    const totalsBySubject = await finalStandardsQuery;
    const totalStandards = totalsBySubject.reduce((sum, row) => sum + row.count, 0);

    // Get mapped standards count
    const mappedQuery = db
      .select({ 
        count: sql<number>`count(DISTINCT ${standards.id})`,
        subject: standards.subject 
      })
      .from(standards)
      .innerJoin(standards_frameworks, eq(standards.frameworkId, standards_frameworks.id))
      .innerJoin(activity_standards, eq(standards.id, activity_standards.standardId))
      .where(eq(standards_frameworks.code, options.frameworkCode))
      .groupBy(standards.subject);

    const mappedBySubject = await mappedQuery;
    const totalMapped = mappedBySubject.reduce((sum, row) => sum + row.count, 0);

    // Calculate subject breakdown
    const subjectBreakdown = totalsBySubject.map(total => {
      const mapped = mappedBySubject.find(m => m.subject === total.subject);
      const mappedCount = mapped?.count || 0;
      return {
        subject: total.subject,
        totalStandards: total.count,
        mappedStandards: mappedCount,
        coverage: total.count > 0 ? (mappedCount / total.count) * 100 : 0
      };
    });

    return {
      totalStandards,
      mappedStandards: totalMapped,
      mappingCoverage: totalStandards > 0 ? (totalMapped / totalStandards) * 100 : 0,
      subjectBreakdown,
      confidenceDistribution: [
        { range: '0.9-1.0', count: 0, percentage: 0 },
        { range: '0.8-0.9', count: 0, percentage: 0 },
        { range: '0.7-0.8', count: 0, percentage: 0 },
        { range: '0.6-0.7', count: 0, percentage: 0 },
        { range: '0.0-0.6', count: 0, percentage: 0 }
      ]
    };
  }

  // AI Conversation Usage Quota operations
  async getUsageQuota(userId: string, date: string, period: 'daily' | 'monthly' = 'monthly'): Promise<any> {
    const results = await db
      .select()
      .from(usageQuotas)
      .where(and(
        eq(usageQuotas.userId, userId),
        eq(usageQuotas.date, date),
        eq(usageQuotas.period, period)
      ))
      .limit(1);

    return results[0] || null;
  }

  async createUsageQuota(quota: any): Promise<any> {
    const insertData = {
      id: quota.id,
      userId: quota.userId,
      planId: quota.planId,
      period: quota.period || 'monthly',
      date: quota.date || quota.month,
      conversationsUsed: quota.conversationsUsed || 0,
      conversationsLimit: quota.conversationsLimit,
      resetDate: quota.resetDate,
    };

    const [result] = await db.insert(usageQuotas).values(insertData).returning();
    return result;
  }

  async incrementConversationUsage(userId: string): Promise<void> {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const currentMonth = today.substring(0, 7); // YYYY-MM

    // Update daily quota
    const dailyQuotaId = `quota_${userId}_${today}`;
    await db
      .insert(usageQuotas)
      .values({
        id: dailyQuotaId,
        userId,
        planId: 'explorer', // Default to free tier, should be updated based on actual subscription
        period: 'daily',
        date: today,
        conversationsUsed: 1,
        conversationsLimit: 5, // Free tier daily limit
        resetDate: new Date(Date.now() + 24 * 60 * 60 * 1000) // Tomorrow
      })
      .onConflictDoUpdate({
        target: usageQuotas.id,
        set: {
          conversationsUsed: sql`${usageQuotas.conversationsUsed} + 1`,
          updatedAt: new Date()
        }
      });

    // Update monthly quota
    const monthlyQuotaId = `quota_${userId}_${currentMonth}`;
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1, 1);
    nextMonth.setHours(0, 0, 0, 0);

    await db
      .insert(usageQuotas)
      .values({
        id: monthlyQuotaId,
        userId,
        planId: 'explorer', // Default to free tier
        period: 'monthly',
        date: currentMonth,
        conversationsUsed: 1,
        conversationsLimit: 30, // Free tier monthly limit
        resetDate: nextMonth
      })
      .onConflictDoUpdate({
        target: usageQuotas.id,
        set: {
          conversationsUsed: sql`${usageQuotas.conversationsUsed} + 1`,
          updatedAt: new Date()
        }
      });
  }

  async getDailyConversationCount(userId: string, date?: string): Promise<number> {
    const targetDate = date || new Date().toISOString().split('T')[0];
    const quota = await this.getUsageQuota(userId, targetDate, 'daily');
    return quota?.conversationsUsed || 0;
  }

  // 🚀 LAUNCH-READY SUBSCRIPTION SYSTEM - Storage Implementation
  async getUserSubscription(userId: string): Promise<any> {
    try {
      const [subscription] = await db
        .select()
        .from(userSubscriptions)
        .where(eq(userSubscriptions.userId, userId))
        .limit(1);

      if (!subscription) {
        // Return default Explorer plan for users without active subscription
        return {
          plan: {
            id: 'explorer',
            name: 'Explorer',
            tier: 'explorer',
            childrenCount: 1,
            monthlyPrice: 0
          },
          status: 'active',
          currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), // 1 year from now
          trialEndsAt: null,
          usage: {
            aiConversations: {
              used: await this.getWeeklyAiUsageCount(userId),
              limit: 3,
              resetDate: this.getNextWeekResetDate()
            },
            offlineDownloads: { used: 0, limit: 5 },
            children: { active: await this.getChildrenCount(userId), limit: 1 }
          },
          features: {
            aiTutorConversations: true,
            unlimitedAI: false,
            offlineContent: false,
            advancedAnalytics: false,
            prioritySupport: false,
            voiceInteractions: false,
            customCurriculum: false
          }
        };
      }

      // For Global Citizens with active subscription
      const tier = subscription.planId === 'global-citizen' ? 'global-citizen' : 'explorer';
      const isGlobalCitizen = tier === 'global-citizen';
      
      return {
        plan: {
          id: subscription.planId,
          name: isGlobalCitizen ? 'Global Citizen' : 'Explorer',
          tier,
          childrenCount: isGlobalCitizen ? 6 : 1,
          monthlyPrice: isGlobalCitizen ? 37.50 : 0
        },
        status: subscription.status || 'active',
        currentPeriodEnd: subscription.currentPeriodEnd || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        trialEndsAt: subscription.trialEnd,
        usage: {
          aiConversations: {
            used: await this.getWeeklyAiUsageCount(userId),
            limit: isGlobalCitizen ? null : 3, // null means unlimited
            resetDate: this.getNextWeekResetDate()
          },
          offlineDownloads: { 
            used: await this.getOfflineDownloadsCount(userId), 
            limit: isGlobalCitizen ? 50 : 5 
          },
          children: { 
            active: await this.getChildrenCount(userId), 
            limit: isGlobalCitizen ? 6 : 1 
          }
        },
        features: {
          aiTutorConversations: true,
          unlimitedAI: isGlobalCitizen,
          offlineContent: isGlobalCitizen,
          advancedAnalytics: isGlobalCitizen,
          prioritySupport: isGlobalCitizen,
          voiceInteractions: isGlobalCitizen,
          customCurriculum: isGlobalCitizen
        }
      };
    } catch (error) {
      console.error('Error fetching user subscription:', error);
      throw error;
    }
  }

  async getAiUsage(childId: string, options: { start: Date; end: Date }): Promise<any[]> {
    try {
      const results = await db
        .select()
        .from(aiConversations)
        .where(and(
          eq(aiConversations.childId, childId),
          gte(aiConversations.createdAt, options.start),
          lte(aiConversations.createdAt, options.end)
        ))
        .orderBy(desc(aiConversations.createdAt));

      return results.map(conv => ({
        id: conv.id,
        childId: conv.childId,
        sessionType: 'tutoring',
        duration: conv.duration || 0,
        messagesCount: conv.messageCount || 0,
        createdAt: conv.createdAt,
        subject: conv.subject || 'general'
      }));
    } catch (error) {
      console.error('Error fetching AI usage:', error);
      return [];
    }
  }

  // Helper methods for subscription system
  private async getWeeklyAiUsageCount(userId: string): Promise<number> {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    // Get all children for this user first
    const childrenResults = await db
      .select({ id: children.id })
      .from(children)
      .where(eq(children.parentId, userId));

    if (childrenResults.length === 0) return 0;

    const childIds = childrenResults.map(c => c.id);
    
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(aiConversations)
      .where(and(
        sql`${aiConversations.childId} IN (${sql.raw(childIds.map(id => `'${id}'`).join(','))})`,
        gte(aiConversations.createdAt, weekAgo)
      ));

    return result[0]?.count || 0;
  }

  private async getChildrenCount(userId: string): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(children)
      .where(and(
        eq(children.parentId, userId),
        isNull(children.archivedAt)
      ));

    return result[0]?.count || 0;
  }

  private async getOfflineDownloadsCount(userId: string): Promise<number> {
    // This would track offline content downloads per user
    // For now, return 0 as offline tracking isn't fully implemented
    return 0;
  }

  private getNextWeekResetDate(): string {
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + (7 - nextWeek.getDay())); // Next Sunday
    nextWeek.setHours(0, 0, 0, 0);
    return nextWeek.toISOString();
  }
}

export const storage = new DatabaseStorage();