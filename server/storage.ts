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
  aiUsage,
  lessons,
  lessonProgress,
  learningSessions,
  apiConfigurations,
  rateLimits,
  pricingPlans,
  userSubscriptions,
  aiConversations,
  aiMessages,
  emailWaitlist,
  conversionFunnel,
  partialOnboarding,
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
  type AiUsage,
  type InsertAiUsage,
  type Lesson,
  type InsertLesson,
  type LessonProgress,
  type InsertLessonProgress,
  type LearningSession,
  type InsertLearningSession,
  type ApiConfiguration,
  type InsertApiConfiguration,
  type RateLimit,
  type InsertRateLimit,
  type PricingPlan,
  type UserSubscription,
  type UsageQuota,
  type AiConversation,
  type AiMessage,
  type EmailWaitlist,
  type InsertEmailWaitlist,
  type ConversionFunnel,
  type InsertConversionFunnel,
  type PartialOnboarding,
  type InsertPartialOnboarding,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, gte, lte } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;

  // Child operations (new primary table)
  getChildren(parentId: string, includeArchived?: boolean): Promise<Child[]>;
  createChild(parentId: string, child: InsertChild): Promise<Child>;
  updateChild(childId: string, updates: Partial<InsertChild>): Promise<Child | undefined>;
  getChild(childId: string): Promise<Child | undefined>;
  deleteChild(childId: string): Promise<void>;
  updateChildAIPreferences(childId: string, preferences: any): Promise<Child | undefined>;

  // AI Usage Tracking operations (new tables)
  trackAIUsage(usage: any): Promise<any>;
  getAIUsage(childId: string, timeRange?: { start: Date; end: Date }): Promise<any[]>;
  getAIUsageStats(childId: string, month?: string): Promise<{
    totalConversations: number;
    totalTokens: number;
    modelBreakdown: { model: string; count: number; tokens: number }[];
    favoriteTopics: { topic: string; count: number }[];
    voiceUsagePercent: number;
  }>;
  
  // Parent AI Controls operations
  getParentControls(childId: string): Promise<any | undefined>;
  createParentControls(controls: any): Promise<any>;
  updateParentControls(childId: string, updates: any): Promise<any | undefined>;
  
  // AI Conversations operations (enhanced)
  saveAIConversation(conversation: any): Promise<any>;
  getChildConversations(childId: string, limit?: number): Promise<any[]>;
  flagConversation(conversationId: string, reason: string): Promise<void>;

  // Lesson operations  
  createLesson(lesson: InsertLesson): Promise<Lesson>;
  getLessons(childId: string): Promise<Lesson[]>;
  getLesson(lessonId: string): Promise<Lesson | undefined>;
  updateLesson(lessonId: string, updates: Partial<InsertLesson>): Promise<Lesson | undefined>;
  
  // Lesson Progress operations
  updateLessonProgress(childId: string, lessonId: string, updates: Partial<InsertLessonProgress>): Promise<LessonProgress>;
  getLessonProgress(childId: string, lessonId?: string): Promise<LessonProgress[]>;

  // API Configuration operations
  getApiConfigurations(provider?: string): Promise<ApiConfiguration[]>;
  createApiConfiguration(config: InsertApiConfiguration): Promise<ApiConfiguration>;
  updateApiConfiguration(id: string, updates: Partial<InsertApiConfiguration>): Promise<ApiConfiguration | undefined>;
  
  // Rate Limiting operations
  checkRateLimit(provider: string, userId: string, childId?: string): Promise<boolean>;
  updateRateLimit(provider: string, userId: string, childId: string | undefined, tokens: number): Promise<void>;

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

  // Subscription and conversation operations for dual AI
  getUserSubscription(userId: string): Promise<any>;
  getPricingPlan(planId: string): Promise<any>;
  getUsageQuota(userId: string, month: string): Promise<any>;
  createUsageQuota(quota: any): Promise<any>;
  createAiConversation(conversation: any): Promise<any>;
  updateAiConversation(conversationId: string, updates: any): Promise<any>;
  createAiMessage(message: any): Promise<any>;
  getConversationMessages(conversationId: string, limit?: number): Promise<any[]>;
  incrementConversationUsage(userId: string): Promise<void>;
  getUserConversations(userId: string, limit?: number): Promise<any[]>;
  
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

  // Email waitlist operations
  addToEmailWaitlist(data: InsertEmailWaitlist): Promise<EmailWaitlist>;
  getEmailWaitlist(email?: string): Promise<EmailWaitlist[]>;
  markEmailConverted(email: string, userId: string): Promise<void>;

  // Conversion funnel tracking
  trackConversionStep(data: InsertConversionFunnel): Promise<ConversionFunnel>;
  getConversionFunnel(sessionId?: string, email?: string): Promise<ConversionFunnel[]>;

  // Partial onboarding operations
  savePartialOnboarding(data: InsertPartialOnboarding): Promise<PartialOnboarding>;
  updatePartialOnboarding(sessionId: string, updates: Partial<InsertPartialOnboarding>): Promise<PartialOnboarding | undefined>;
  getPartialOnboarding(sessionId?: string, email?: string): Promise<PartialOnboarding | undefined>;

  // Enhanced Parent Controls operations
  getEnhancedParentControls(childId: string): Promise<any | undefined>;
  updateEnhancedParentControls(childId: string, controls: any): Promise<any>;

  // Screen Time Guardian operations
  getScreenTimeData(childId: string): Promise<any>;
  getActiveScreenTimeSessions(childId: string): Promise<any[]>;
  createScreenTimeSession(childId: string, sessionData: any): Promise<any>;
  endScreenTimeSession(sessionId: string): Promise<any>;
  grantScreenTimeExtension(sessionId: string, additionalMinutes: number): Promise<any>;

  // Offline Activities operations
  getOfflineActivities(childId: string): Promise<any[]>;

  // Learning Evidence operations
  getLearningEvidence(childId: string): Promise<any>;

  // Screen vs Real-World Balance operations
  getScreenRealWorldBalanceReport(childId: string, timeRange: string): Promise<any>;

  // Data Ownership operations
  exportChildData(childId: string, format: string): Promise<any>;

  // Emergency operations
  emergencyStopChildInteractions(childId: string): Promise<void>;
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
  async getChildren(parentId: string, includeArchived?: boolean): Promise<Child[]> {
    if (includeArchived) {
      return db.select().from(children).where(eq(children.parentId, parentId));
    }
    
    return db.select().from(children).where(
      and(
        eq(children.parentId, parentId),
        eq(children.archived, false)
      )
    );
  }

  async createChild(parentId: string, child: InsertChild): Promise<Child> {
    const [created] = await db
      .insert(children)
      .values({ ...child, parentId })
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

  async deleteChild(childId: string): Promise<void> {
    await db.delete(children).where(eq(children.id, childId));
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
    if (activityId) {
      return db.select().from(activityProgress).where(and(eq(activityProgress.childId, childId), eq(activityProgress.activityId, activityId)));
    }
    
    return db.select().from(activityProgress).where(eq(activityProgress.childId, childId));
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

  // AI Usage operations
  async trackAiUsage(usage: InsertAiUsage): Promise<AiUsage> {
    const [created] = await db
      .insert(aiUsage)
      .values(usage)
      .returning();
    return created;
  }

  async getAiUsage(childId: string, timeRange?: { start: Date; end: Date }): Promise<AiUsage[]> {
    if (timeRange) {
      return db.select().from(aiUsage)
        .where(and(
          eq(aiUsage.childId, childId),
          and(
            sql`${aiUsage.createdAt} >= ${timeRange.start}`,
            sql`${aiUsage.createdAt} <= ${timeRange.end}`
          )
        ))
        .orderBy(sql`${aiUsage.createdAt} DESC`);
    }
    return db.select().from(aiUsage)
      .where(eq(aiUsage.childId, childId))
      .orderBy(sql`${aiUsage.createdAt} DESC`);
  }

  async getAiUsageStats(childId: string): Promise<{ totalTokens: number; totalCost: number; requestCount: number }> {
    const [result] = await db
      .select({
        totalTokens: sql<number>`SUM(${aiUsage.totalTokens})::int`,
        totalCost: sql<string>`SUM(${aiUsage.cost})`,
        requestCount: sql<number>`COUNT(*)::int`,
      })
      .from(aiUsage)
      .where(eq(aiUsage.childId, childId));
    
    return {
      totalTokens: result?.totalTokens || 0,
      totalCost: parseFloat(result?.totalCost || "0"),
      requestCount: result?.requestCount || 0,
    };
  }

  // Lesson operations
  async createLesson(lesson: InsertLesson): Promise<Lesson> {
    const [created] = await db
      .insert(lessons)
      .values(lesson)
      .returning();
    return created;
  }

  async getLessons(childId: string): Promise<Lesson[]> {
    return db.select().from(lessons)
      .where(eq(lessons.childId, childId))
      .orderBy(sql`${lessons.createdAt} DESC`);
  }

  async updateLesson(lessonId: string, updates: Partial<InsertLesson>): Promise<Lesson | undefined> {
    const [updated] = await db
      .update(lessons)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(lessons.id, lessonId))
      .returning();
    return updated;
  }

  // Lesson Progress operations
  async updateLessonProgress(childId: string, lessonId: string, updates: Partial<InsertLessonProgress>): Promise<LessonProgress> {
    const [existing] = await db
      .select()
      .from(lessonProgress)
      .where(and(eq(lessonProgress.childId, childId), eq(lessonProgress.lessonId, lessonId)));

    if (existing) {
      const [updated] = await db
        .update(lessonProgress)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(lessonProgress.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(lessonProgress)
        .values({ childId, lessonId, ...updates })
        .returning();
      return created;
    }
  }

  async getLessonProgress(childId: string, lessonId?: string): Promise<LessonProgress[]> {
    if (lessonId) {
      return db.select().from(lessonProgress)
        .where(and(eq(lessonProgress.childId, childId), eq(lessonProgress.lessonId, lessonId)));
    }
    return db.select().from(lessonProgress)
      .where(eq(lessonProgress.childId, childId))
      .orderBy(sql`${lessonProgress.updatedAt} DESC`);
  }

  // API Configuration operations
  async getApiConfigurations(provider?: string): Promise<ApiConfiguration[]> {
    if (provider) {
      return db.select().from(apiConfigurations)
        .where(eq(apiConfigurations.provider, provider))
        .orderBy(apiConfigurations.priority);
    }
    return db.select().from(apiConfigurations)
      .orderBy(apiConfigurations.priority);
  }

  async createApiConfiguration(config: InsertApiConfiguration): Promise<ApiConfiguration> {
    const [created] = await db
      .insert(apiConfigurations)
      .values(config)
      .returning();
    return created;
  }

  async updateApiConfiguration(id: string, updates: Partial<InsertApiConfiguration>): Promise<ApiConfiguration | undefined> {
    const [updated] = await db
      .update(apiConfigurations)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(apiConfigurations.id, id))
      .returning();
    return updated;
  }

  // Rate Limiting operations
  async checkRateLimit(provider: string, userId: string, childId?: string): Promise<boolean> {
    const windowStart = new Date(Date.now() - 60 * 1000); // 1 minute window
    const windowEnd = new Date();
    
    const conditions = [
      eq(rateLimits.provider, provider),
      eq(rateLimits.userId, userId),
      and(
        sql`${rateLimits.windowStart} >= ${windowStart}`,
        sql`${rateLimits.windowEnd} <= ${windowEnd}`
      )
    ];
    
    if (childId) {
      conditions.push(eq(rateLimits.childId, childId));
    }
    
    const [result] = await db
      .select({
        requestCount: sql<number>`SUM(${rateLimits.requestCount})::int`,
        tokenCount: sql<number>`SUM(${rateLimits.tokenCount})::int`,
      })
      .from(rateLimits)
      .where(and(...conditions));
    
    // Get rate limits from API configuration
    const [config] = await db.select().from(apiConfigurations)
      .where(eq(apiConfigurations.provider, provider))
      .orderBy(apiConfigurations.priority)
      .limit(1);
    
    if (!config) return true; // No rate limit configured
    
    const requestCount = result?.requestCount || 0;
    const tokenCount = result?.tokenCount || 0;
    
    return requestCount < config.rateLimitRpm && tokenCount < config.rateLimitTpm;
  }

  async updateRateLimit(provider: string, userId: string, childId: string | undefined, tokens: number): Promise<void> {
    const windowStart = new Date(Date.now() - 60 * 1000); // 1 minute window  
    const windowEnd = new Date();
    
    await db
      .insert(rateLimits)
      .values({
        id: `rate_${Date.now()}_${Math.random()}`,
        provider,
        userId,
        childId,
        requestCount: 1,
        tokenCount: tokens,
        windowStart,
        windowEnd,
      });
  }

  // Legacy operations (for backward compatibility)
  async getLearningModules(subject?: string, gradeLevel?: string): Promise<CurriculumModule[]> {
    return this.getCurriculumModules(gradeLevel, subject);
  }

  async getLearningModule(id: string): Promise<CurriculumModule | undefined> {
    return this.getCurriculumModule(id);
  }

  // Subscription and conversation operations for dual AI
  async getUserSubscription(userId: string): Promise<any> {
    const [subscription] = await db
      .select()
      .from(userSubscriptions)
      .where(eq(userSubscriptions.userId, userId))
      .limit(1);
    return subscription;
  }

  async getPricingPlan(planId: string): Promise<any> {
    const [plan] = await db
      .select()
      .from(pricingPlans)
      .where(eq(pricingPlans.id, planId))
      .limit(1);
    return plan;
  }

  async getUsageQuota(userId: string, month: string): Promise<any> {
    const [quota] = await db
      .select()
      .from(usageQuotas)
      .where(and(eq(usageQuotas.userId, userId), eq(usageQuotas.month, month)))
      .limit(1);
    return quota;
  }

  async createUsageQuota(quota: any): Promise<any> {
    const [created] = await db
      .insert(usageQuotas)
      .values(quota)
      .returning();
    return created;
  }

  async createAiConversation(conversation: any): Promise<any> {
    const [created] = await db
      .insert(aiConversations)
      .values(conversation)
      .returning();
    return created;
  }

  async updateAiConversation(conversationId: string, updates: any): Promise<any> {
    const [updated] = await db
      .update(aiConversations)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(aiConversations.id, conversationId))
      .returning();
    return updated;
  }

  async createAiMessage(message: any): Promise<any> {
    const [created] = await db
      .insert(aiMessages)
      .values(message)
      .returning();
    return created;
  }

  async getConversationMessages(conversationId: string, limit = 50): Promise<any[]> {
    return db
      .select()
      .from(aiMessages)
      .where(eq(aiMessages.conversationId, conversationId))
      .orderBy(desc(aiMessages.createdAt))
      .limit(limit);
  }

  async incrementConversationUsage(userId: string): Promise<void> {
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    
    // Update or create usage quota for this month
    await db
      .insert(usageQuotas)
      .values({
        id: `quota_${userId}_${currentMonth}`,
        userId,
        planId: 'explorer', // Default plan
        month: currentMonth,
        conversationsUsed: 1,
        conversationsLimit: 200,
        resetDate: new Date(now.getFullYear(), now.getMonth() + 1, 1),
      })
      .onConflictDoUpdate({
        target: [usageQuotas.userId, usageQuotas.month],
        set: {
          conversationsUsed: sql`conversations_used + 1`,
          updatedAt: new Date(),
        },
      });
  }

  async getUserConversations(userId: string, limit = 20): Promise<any[]> {
    return db
      .select()
      .from(aiConversations)
      .where(eq(aiConversations.userId, userId))
      .orderBy(desc(aiConversations.lastMessageAt))
      .limit(limit);
  }
}

// In-memory storage for development when database is unavailable
class MemoryStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private children: Map<string, Child> = new Map();
  private childProfiles: Map<string, ChildProfile> = new Map();
  private curriculumModules: Map<string, CurriculumModule> = new Map();
  private activities: Map<string, Activity> = new Map();
  private activityProgress: Map<string, ActivityProgress> = new Map();
  private achievements: Map<string, Achievement> = new Map();
  private childAchievements: Map<string, ChildAchievement> = new Map();
  private assessments: Map<string, Assessment> = new Map();
  private assessmentAttempts: Map<string, AssessmentAttempt> = new Map();
  private portfolios: Map<string, Portfolio> = new Map();
  private recommendations: Map<string, Recommendation> = new Map();
  private standardsMaps: Map<string, StandardsMap> = new Map();
  private emailWaitlistMap: Map<string, EmailWaitlist> = new Map();
  private conversionFunnelMap: Map<string, ConversionFunnel> = new Map();
  private partialOnboardingMap: Map<string, PartialOnboarding> = new Map();

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const user: User = {
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(user.id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, ...updates, updatedAt: new Date() };
    this.users.set(id, updated);
    return updated;
  }

  // Child operations
  async getChildren(guardianId: string): Promise<Child[]> {
    return Array.from(this.children.values()).filter(child => child.parentId === guardianId);
  }

  async createChild(guardianId: string, child: InsertChild): Promise<Child> {
    const newChild: Child = {
      ...child,
      id: `child_${Date.now()}`,
      parentId: guardianId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.children.set(newChild.id, newChild);
    return newChild;
  }

  async updateChild(childId: string, updates: Partial<InsertChild>): Promise<Child | undefined> {
    const child = this.children.get(childId);
    if (!child) return undefined;
    const updated = { ...child, ...updates, updatedAt: new Date() };
    this.children.set(childId, updated);
    return updated;
  }

  async getChild(childId: string): Promise<Child | undefined> {
    return this.children.get(childId);
  }

  // Child Profile operations (legacy)
  async getChildProfiles(parentId: string): Promise<ChildProfile[]> {
    return Array.from(this.childProfiles.values()).filter(profile => profile.parentId === parentId);
  }

  async createChildProfile(parentId: string, profile: InsertChildProfile): Promise<ChildProfile> {
    const newProfile: ChildProfile = {
      ...profile,
      id: `profile_${Date.now()}`,
      parentId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.childProfiles.set(newProfile.id, newProfile);
    return newProfile;
  }

  async updateChildProfile(childId: string, updates: Partial<InsertChildProfile>): Promise<ChildProfile | undefined> {
    const profile = Array.from(this.childProfiles.values()).find(p => p.childId === childId);
    if (!profile) return undefined;
    const updated = { ...profile, ...updates, updatedAt: new Date() };
    this.childProfiles.set(profile.id, updated);
    return updated;
  }

  // Curriculum operations
  async getCurriculumModules(ageBand?: string, subject?: string): Promise<CurriculumModule[]> {
    let modules = Array.from(this.curriculumModules.values());
    if (ageBand) modules = modules.filter(m => m.ageBand === ageBand);
    if (subject) modules = modules.filter(m => m.subject === subject);
    return modules;
  }

  async getCurriculumModule(id: string): Promise<CurriculumModule | undefined> {
    return this.curriculumModules.get(id);
  }

  async createCurriculumModule(module: InsertCurriculumModule): Promise<CurriculumModule> {
    const newModule: CurriculumModule = {
      ...module,
      id: `module_${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.curriculumModules.set(newModule.id, newModule);
    return newModule;
  }

  // Activity operations
  async getActivities(moduleId?: string, kind?: string, ageBand?: string): Promise<Activity[]> {
    let activities = Array.from(this.activities.values());
    if (moduleId) activities = activities.filter(a => a.moduleId === moduleId);
    if (kind) activities = activities.filter(a => a.kind === kind);
    if (ageBand) activities = activities.filter(a => a.ageBand === ageBand);
    return activities;
  }

  async getActivity(id: string): Promise<Activity | undefined> {
    return this.activities.get(id);
  }

  async createActivity(activity: InsertActivity): Promise<Activity> {
    const newActivity: Activity = {
      ...activity,
      id: `activity_${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.activities.set(newActivity.id, newActivity);
    return newActivity;
  }

  // Progress operations
  async getActivityProgress(childId: string, activityId?: string): Promise<ActivityProgress[]> {
    let progress = Array.from(this.activityProgress.values()).filter(p => p.childId === childId);
    if (activityId) progress = progress.filter(p => p.activityId === activityId);
    return progress;
  }

  async updateActivityProgress(childId: string, activityId: string, updates: Partial<ActivityProgress>): Promise<ActivityProgress> {
    const existing = Array.from(this.activityProgress.values()).find(p => p.childId === childId && p.activityId === activityId);
    if (existing) {
      const updated = { ...existing, ...updates };
      this.activityProgress.set(existing.id, updated);
      return updated;
    } else {
      const newProgress: ActivityProgress = {
        id: `progress_${Date.now()}`,
        childId,
        activityId,
        completed: false,
        status: "in_progress",
        createdAt: new Date(),
        ...updates
      };
      this.activityProgress.set(newProgress.id, newProgress);
      return newProgress;
    }
  }

  // Assessment operations
  async getAssessments(ageBand?: string, domain?: string): Promise<Assessment[]> {
    let assessments = Array.from(this.assessments.values());
    if (ageBand) assessments = assessments.filter(a => a.ageBand === ageBand);
    if (domain) assessments = assessments.filter(a => a.domain === domain);
    return assessments;
  }

  async getAssessment(id: string): Promise<Assessment | undefined> {
    return this.assessments.get(id);
  }

  async createAssessment(assessment: InsertAssessment): Promise<Assessment> {
    const newAssessment: Assessment = {
      ...assessment,
      id: `assessment_${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.assessments.set(newAssessment.id, newAssessment);
    return newAssessment;
  }

  async createAssessmentAttempt(childId: string, assessmentId: string, scores: any, result: any): Promise<AssessmentAttempt> {
    const attempt: AssessmentAttempt = {
      id: `attempt_${Date.now()}`,
      childId,
      assessmentId,
      responses: scores,
      startedAt: new Date(),
      completedAt: new Date(),
      score: "0"
    };
    this.assessmentAttempts.set(attempt.id, attempt);
    return attempt;
  }

  async getAssessmentAttempts(childId: string): Promise<AssessmentAttempt[]> {
    return Array.from(this.assessmentAttempts.values()).filter(a => a.childId === childId);
  }

  // Achievement operations
  async getAchievements(ageBand?: string): Promise<Achievement[]> {
    let achievements = Array.from(this.achievements.values());
    if (ageBand) achievements = achievements.filter(a => a.ageBand === ageBand);
    return achievements;
  }

  async getChildAchievements(childId: string): Promise<ChildAchievement[]> {
    return Array.from(this.childAchievements.values()).filter(ca => ca.childId === childId);
  }

  async awardAchievement(childId: string, achievementId: string, location?: string): Promise<ChildAchievement> {
    const childAchievement: ChildAchievement = {
      id: `child_achievement_${Date.now()}`,
      childId,
      achievementId,
      earnedAt: new Date(),
    };
    this.childAchievements.set(childAchievement.id, childAchievement);
    return childAchievement;
  }

  // Portfolio operations
  async getPortfolio(childId: string): Promise<Portfolio | undefined> {
    return Array.from(this.portfolios.values()).find(p => p.childId === childId);
  }

  async updatePortfolio(childId: string, updates: Partial<Portfolio>): Promise<Portfolio> {
    const existing = Array.from(this.portfolios.values()).find(p => p.childId === childId);
    if (existing) {
      const updated = { ...existing, ...updates, updatedAt: new Date() };
      this.portfolios.set(existing.id, updated);
      return updated;
    } else {
      const newPortfolio: Portfolio = {
        id: `portfolio_${Date.now()}`,
        childId,
        title: "My Portfolio",
        description: "",
        items: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        ...updates
      };
      this.portfolios.set(newPortfolio.id, newPortfolio);
      return newPortfolio;
    }
  }

  // Recommendation operations
  async getRecommendations(childId: string): Promise<Recommendation[]> {
    return Array.from(this.recommendations.values()).filter(r => r.childId === childId);
  }

  async createRecommendation(childId: string, payload: any, nextActivities: any[]): Promise<Recommendation> {
    const recommendation: Recommendation = {
      id: `recommendation_${Date.now()}`,
      childId,
      activityId: `activity_${Date.now()}`,
      reason: "Recommended based on progress",
      priority: 1,
      createdAt: new Date(),
    };
    this.recommendations.set(recommendation.id, recommendation);
    return recommendation;
  }

  // Standards mapping operations
  async getStandardsMapping(countryCode: string, ageBand?: string, subject?: string): Promise<StandardsMap[]> {
    let standards = Array.from(this.standardsMaps.values()).filter(s => s.countryCode === countryCode);
    if (ageBand) standards = standards.filter(s => s.ageBand === ageBand);
    if (subject) standards = standards.filter(s => s.subject === subject);
    return standards;
  }

  async createStandardsMapping(mapping: InsertStandardsMap): Promise<StandardsMap> {
    const newMapping: StandardsMap = {
      ...mapping,
      id: `standards_${Date.now()}`,
      createdAt: new Date(),
    };
    this.standardsMaps.set(newMapping.id, newMapping);
    return newMapping;
  }

  // AI Usage operations (mock implementations for in-memory storage)
  async trackAiUsage(usage: InsertAiUsage): Promise<AiUsage> {
    const newUsage: AiUsage = {
      ...usage,
      id: usage.id || `ai_usage_${Date.now()}`,
      createdAt: new Date(),
    };
    // In-memory mock - would store in Map if needed
    return newUsage;
  }

  async getAiUsage(childId: string, timeRange?: { start: Date; end: Date }): Promise<AiUsage[]> {
    // Mock implementation returns empty array
    return [];
  }

  async getAiUsageStats(childId: string): Promise<{ totalTokens: number; totalCost: number; requestCount: number }> {
    // Mock implementation returns zero stats
    return { totalTokens: 0, totalCost: 0, requestCount: 0 };
  }

  // Lesson operations (mock implementations)
  async createLesson(lesson: InsertLesson): Promise<Lesson> {
    const newLesson: Lesson = {
      ...lesson,
      id: lesson.id || `lesson_${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    // In-memory mock - would store in Map if needed
    return newLesson;
  }

  async getLessons(childId: string): Promise<Lesson[]> {
    // Mock implementation returns empty array
    return [];
  }

  async updateLesson(lessonId: string, updates: Partial<InsertLesson>): Promise<Lesson | undefined> {
    // Mock implementation returns undefined
    return undefined;
  }

  // Lesson Progress operations (mock implementations)
  async updateLessonProgress(childId: string, lessonId: string, updates: Partial<InsertLessonProgress>): Promise<LessonProgress> {
    const newProgress: LessonProgress = {
      id: `progress_${Date.now()}`,
      childId,
      lessonId,
      status: "not_started",
      progress: 0,
      timeSpentMin: 0,
      score: null,
      completedSections: [],
      strugglingAreas: [],
      aiRecommendations: null,
      lastInteractionAt: null,
      completedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...updates,
    };
    return newProgress;
  }

  async getLessonProgress(childId: string, lessonId?: string): Promise<LessonProgress[]> {
    // Mock implementation returns empty array
    return [];
  }

  // API Configuration operations (mock implementations)
  async getApiConfigurations(provider?: string): Promise<ApiConfiguration[]> {
    // Mock implementation returns empty array
    return [];
  }

  async createApiConfiguration(config: InsertApiConfiguration): Promise<ApiConfiguration> {
    const newConfig: ApiConfiguration = {
      ...config,
      id: config.id || `api_config_${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    return newConfig;
  }

  async updateApiConfiguration(id: string, updates: Partial<InsertApiConfiguration>): Promise<ApiConfiguration | undefined> {
    // Mock implementation returns undefined
    return undefined;
  }

  // Rate Limiting operations (mock implementations)
  async checkRateLimit(provider: string, userId: string, childId?: string): Promise<boolean> {
    // Mock implementation always allows requests
    return true;
  }

  async updateRateLimit(provider: string, userId: string, childId: string | undefined, tokens: number): Promise<void> {
    // Mock implementation does nothing
    return;
  }

  // Legacy operations
  async getLearningModules(subject?: string, gradeLevel?: string): Promise<CurriculumModule[]> {
    return this.getCurriculumModules(gradeLevel, subject);
  }

  async getLearningModule(id: string): Promise<CurriculumModule | undefined> {
    return this.getCurriculumModule(id);
  }

  // Subscription and conversation operations for dual AI (mock implementations)
  async getUserSubscription(userId: string): Promise<any> {
    // Mock subscription - Global Citizen plan
    return {
      id: `sub_${userId}`,
      userId,
      planId: 'global-citizen',
      status: 'active',
      conversationsUsedThisMonth: 45,
      currentPeriodStart: new Date(2025, 0, 1),
      currentPeriodEnd: new Date(2025, 0, 31),
    };
  }

  async getPricingPlan(planId: string): Promise<any> {
    // Mock pricing plans
    const plans: any = {
      'explorer': {
        id: 'explorer',
        name: 'explorer',
        displayName: 'Explorer',
        monthlyConversations: 200,
        dailyConversations: 20,
        aiFeatures: ['chat', 'assess'],
        price: 9.99,
      },
      'global-citizen': {
        id: 'global-citizen',
        name: 'global-citizen',
        displayName: 'Global Citizen',
        monthlyConversations: null, // unlimited
        dailyConversations: null, // unlimited
        aiFeatures: ['chat', 'voice', 'assess'],
        price: 29.99,
      }
    };
    return plans[planId];
  }

  async getUsageQuota(userId: string, month: string): Promise<any> {
    // Mock usage quota
    return {
      id: `quota_${userId}_${month}`,
      userId,
      planId: 'global-citizen',
      month,
      conversationsUsed: 45,
      conversationsLimit: null, // unlimited
      resetDate: new Date(2025, 1, 1),
    };
  }

  async createUsageQuota(quota: any): Promise<any> {
    return quota;
  }

  async createAiConversation(conversation: any): Promise<any> {
    return conversation;
  }

  async updateAiConversation(conversationId: string, updates: any): Promise<any> {
    return { id: conversationId, ...updates };
  }

  async createAiMessage(message: any): Promise<any> {
    return message;
  }

  async getConversationMessages(conversationId: string, limit = 50): Promise<any[]> {
    return [];
  }

  async incrementConversationUsage(userId: string): Promise<void> {
    // Mock implementation does nothing
    return;
  }

  async getUserConversations(userId: string, limit = 20): Promise<any[]> {
    // Mock conversations
    return [
      {
        id: 'conv_1',
        type: 'chat',
        title: 'Math Help Session',
        messageCount: 12,
        lastMessageAt: new Date(),
        totalCost: 0.023,
      },
      {
        id: 'conv_2',
        type: 'voice',
        title: 'Science Questions',
        messageCount: 8,
        lastMessageAt: new Date(Date.now() - 60000),
        totalCost: 0.045,
      }
    ];
  }

  // Email waitlist operations (memory-based)
  async addToEmailWaitlist(data: InsertEmailWaitlist): Promise<EmailWaitlist> {
    const emailEntry: EmailWaitlist = {
      ...data,
      id: `email_${Date.now()}`,
      status: 'pending',
      convertedUserId: null,
      convertedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.emailWaitlistMap.set(emailEntry.id, emailEntry);
    console.log(`✓ Email added to waitlist: ${data.email}`);
    return emailEntry;
  }

  async getEmailWaitlist(email?: string): Promise<EmailWaitlist[]> {
    const entries = Array.from(this.emailWaitlistMap.values());
    if (email) {
      return entries.filter(entry => entry.email === email);
    }
    return entries.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async markEmailConverted(email: string, userId: string): Promise<void> {
    const entry = Array.from(this.emailWaitlistMap.values()).find(e => e.email === email);
    if (entry) {
      entry.status = 'converted';
      entry.convertedUserId = userId;
      entry.convertedAt = new Date();
      entry.updatedAt = new Date();
      this.emailWaitlistMap.set(entry.id, entry);
    }
  }

  // Conversion funnel tracking (memory-based)
  async trackConversionStep(data: InsertConversionFunnel): Promise<ConversionFunnel> {
    const funnelEntry: ConversionFunnel = {
      ...data,
      id: `funnel_${Date.now()}`,
      createdAt: new Date(),
    };
    this.conversionFunnelMap.set(funnelEntry.id, funnelEntry);
    return funnelEntry;
  }

  async getConversionFunnel(sessionId?: string, email?: string): Promise<ConversionFunnel[]> {
    let entries = Array.from(this.conversionFunnelMap.values());
    if (sessionId) {
      entries = entries.filter(entry => entry.sessionId === sessionId);
    }
    if (email) {
      entries = entries.filter(entry => entry.email === email);
    }
    return entries.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  // Partial onboarding operations (memory-based)
  async savePartialOnboarding(data: InsertPartialOnboarding): Promise<PartialOnboarding> {
    const partialEntry: PartialOnboarding = {
      ...data,
      id: `partial_${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.partialOnboardingMap.set(partialEntry.id, partialEntry);
    return partialEntry;
  }

  async getPartialOnboarding(sessionId?: string, email?: string): Promise<PartialOnboarding | undefined> {
    const entries = Array.from(this.partialOnboardingMap.values());
    if (sessionId && email) {
      return entries.find(entry => entry.sessionId === sessionId && entry.email === email);
    } else if (sessionId) {
      return entries.find(entry => entry.sessionId === sessionId);
    } else if (email) {
      return entries.find(entry => entry.email === email);
    }
    return undefined;
  }

  async updatePartialOnboarding(sessionId: string, updates: Partial<InsertPartialOnboarding>): Promise<PartialOnboarding | undefined> {
    const existing = await this.getPartialOnboarding(sessionId);
    if (!existing) return undefined;
    
    const updated: PartialOnboarding = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };
    this.partialOnboardingMap.set(existing.id, updated);
    return updated;
  }

  // Enhanced Parent Controls operations
  async getEnhancedParentControls(childId: string): Promise<any | undefined> {
    return {
      contentToggles: {
        dailyAffirmationsEnabled: true,
        inspirationalQuotesEnabled: true,
        screenFreeActivitiesEnabled: true,
        aiVoiceInteractionsEnabled: true,
        culturalContentEnabled: true,
        realtimeFeedbackEnabled: true,
      },
      screenTimeGuardian: {
        enabled: true,
        dailyLimitMinutes: 120,
        weeklyLimitMinutes: 840,
        sessionWarningMinutes: 15,
        gracefulTransitionEnabled: true,
        offlineTransitionAt: 90,
        weekendMultiplier: 1.2,
        allowOverride: false,
      },
      learningPhilosophy: {
        approach: 'balanced',
        structureLevel: 5,
        assessmentStyle: 'mixed',
        paceControl: 'parent-guided',
        errorHandling: 'supportive',
        celebrationStyle: 'both',
      },
      realWorldPriority: {
        priority: 5,
        outdoorActivityRatio: 0.3,
        handsOnLearningRatio: 0.4,
        screenBasedLearningRatio: 0.3,
        autoSuggestOfflineAlternatives: true,
        weatherBasedAdjustments: true,
      },
    };
  }

  async updateEnhancedParentControls(childId: string, controls: any): Promise<any> {
    return { ...controls, childId, updatedAt: new Date().toISOString() };
  }

  async getScreenTimeData(childId: string): Promise<any> {
    return {
      todayMinutes: Math.floor(Math.random() * 90),
      weekMinutes: Math.floor(Math.random() * 600),
      monthMinutes: Math.floor(Math.random() * 2400),
      dailyLimit: 120,
      weeklyLimit: 840,
      currentStreak: 3,
      longestStreak: 7,
      averageDaily: 85,
      healthyDaysThisWeek: 5,
      activeSessions: [],
      upcomingBreaks: [],
    };
  }

  async getActiveScreenTimeSessions(childId: string): Promise<any[]> {
    return [];
  }

  async createScreenTimeSession(childId: string, sessionData: any): Promise<any> {
    const sessionId = `session_${Date.now()}`;
    return {
      id: sessionId,
      childId,
      startTime: new Date(),
      totalMinutes: 0,
      isActive: true,
      ...sessionData,
    };
  }

  async endScreenTimeSession(sessionId: string): Promise<any> {
    return {
      id: sessionId,
      endTime: new Date(),
      isActive: false,
      totalMinutes: Math.floor(Math.random() * 60),
    };
  }

  async grantScreenTimeExtension(sessionId: string, additionalMinutes: number): Promise<any> {
    return {
      sessionId,
      additionalMinutes,
      grantedAt: new Date(),
      reason: 'Parent approved extension',
    };
  }

  async getOfflineActivities(childId: string): Promise<any[]> {
    return [
      {
        id: 'outdoor_1',
        title: 'Nature Scavenger Hunt',
        description: 'Find 10 different types of leaves and create patterns with them',
        estimatedMinutes: 30,
        difficulty: 'easy',
        category: 'outdoor',
        materials: ['Collection bag', 'Paper', 'Pencil'],
        ageAppropriate: true,
        weatherIndependent: false,
      },
      {
        id: 'creative_1',
        title: 'Build a Story Castle',
        description: 'Create a castle from blocks and tell a story about who lives there',
        estimatedMinutes: 45,
        difficulty: 'medium',
        category: 'creative',
        materials: ['Building blocks', 'Paper', 'Crayons'],
        ageAppropriate: true,
        weatherIndependent: true,
      },
      {
        id: 'physical_1',
        title: 'Dance Party Math',
        description: 'Create dance moves for different numbers and practice addition',
        estimatedMinutes: 20,
        difficulty: 'easy',
        category: 'physical',
        materials: ['Music player', 'Open space'],
        ageAppropriate: true,
        weatherIndependent: true,
      },
    ];
  }

  async getLearningEvidence(childId: string): Promise<any> {
    return {
      concreteSkills: [
        {
          skill: 'Addition (1-10)',
          evidenceType: 'assessment',
          masteryLevel: 'proficient',
          lastDemonstrated: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          evidenceCount: 8,
        },
        {
          skill: 'Letter Recognition',
          evidenceType: 'activity',
          masteryLevel: 'mastered',
          lastDemonstrated: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          evidenceCount: 15,
        },
      ],
      learningMoments: [
        {
          timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
          type: 'breakthrough',
          subject: 'Math',
          description: 'Independently solved multi-step word problem',
          context: 'Passport Adventure: Market Math',
        },
      ],
      progressTrends: {
        mathematicalThinking: 'improving',
        readingComprehension: 'stable',
        creativeExpression: 'excelling',
        socialLearning: 'developing',
      },
    };
  }

  async getScreenRealWorldBalanceReport(childId: string, timeRange: string): Promise<any> {
    return {
      timeRange,
      screenTime: {
        totalMinutes: 720,
        learningMinutes: 540,
        entertainmentMinutes: 180,
        averageDailyMinutes: 24,
        peakUsageDays: ['Monday', 'Wednesday'],
      },
      realWorldTime: {
        totalMinutes: 1800,
        outdoorMinutes: 600,
        handsOnMinutes: 720,
        socialMinutes: 480,
        averageDailyMinutes: 60,
      },
      balance: {
        screenToRealWorldRatio: 0.4,
        healthScore: 85,
        recommendation: 'excellent',
        suggestedAdjustments: [],
      },
    };
  }

  async exportChildData(childId: string, format: string): Promise<any> {
    const exportData = {
      childId,
      exportDate: new Date().toISOString(),
      learningProgress: {
        completedActivities: 45,
        skillsMastered: 23,
        timeSpentLearning: '45 hours',
      },
    };

    if (format === 'csv') {
      return 'Child ID,Export Date,Completed Activities\n' + 
             `${exportData.childId},${exportData.exportDate},${exportData.learningProgress.completedActivities}`;
    }

    return JSON.stringify(exportData, null, 2);
  }

  async emergencyStopChildInteractions(childId: string): Promise<void> {
    console.log(`Emergency stop activated for child ${childId} at ${new Date().toISOString()}`);
  }
}

// Switch to database storage when available
let storageInstance: IStorage;

// Temporarily use memory storage for testing Slack notifications
console.log("⚠ Using memory storage for testing");
storageInstance = new MemoryStorage();

export const storage = storageInstance;