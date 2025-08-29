import { pgTable, serial, varchar, text, boolean, timestamp, integer, numeric, json, unique, index, date } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table - Enhanced with subscription management
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique().notNull(),
  name: varchar("name").notNull(),
  role: varchar("role").notNull().default("parent"), // parent, child, admin
  stripeCustomerId: varchar("stripe_customer_id"),
  familyType: varchar("family_type"),
  // Enhanced subscription management
  subscriptionStatus: varchar("subscription_status").default("trial"), // trial, active, cancelled, past_due, expired
  billingInfo: json("billing_info").$type<{
    stripeCustomerId?: string;
    defaultPaymentMethod?: string;
    billingAddress?: {
      line1: string;
      line2?: string;
      city: string;
      state?: string;
      postal_code: string;
      country: string;
    };
    taxInfo?: {
      taxId?: string;
      vatNumber?: string;
    };
    invoiceEmail?: string;
    billingCycle?: "monthly" | "quarterly" | "annual";
    nextBillingDate?: string;
    subscriptionTier?: "explorer" | "global_citizen";
  }>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  emailIdx: index("users_email_idx").on(table.email),
  roleIdx: index("users_role_idx").on(table.role),
  createdAtIdx: index("users_created_at_idx").on(table.createdAt),
}));

// Email waitlist - capture leads immediately
export const emailWaitlist = pgTable("email_waitlist", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").notNull(),
  source: varchar("source").notNull(), // 'onboarding', 'landing', 'pricing'
  ageBand: varchar("age_band"), // if captured during onboarding
  utmSource: varchar("utm_source"),
  utmMedium: varchar("utm_medium"),
  utmCampaign: varchar("utm_campaign"),
  referrer: varchar("referrer"),
  userAgent: text("user_agent"),
  ipAddress: varchar("ip_address"),
  status: varchar("status").default("active").notNull(), // active, converted, unsubscribed
  convertedUserId: varchar("converted_user_id").references(() => users.id),
  convertedAt: timestamp("converted_at"),
  lastEmailSent: timestamp("last_email_sent"),
  emailsSent: integer("emails_sent").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  emailIdx: index("waitlist_email_idx").on(table.email),
  sourceIdx: index("waitlist_source_idx").on(table.source),
  statusIdx: index("waitlist_status_idx").on(table.status),
  createdAtIdx: index("waitlist_created_at_idx").on(table.createdAt),
}));

// Conversion funnel tracking
export const conversionFunnel = pgTable("conversion_funnel", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull(),
  email: varchar("email"),
  step: varchar("step").notNull(), // landing, age_selection, activities, email_capture, pricing, signup_complete
  ageBand: varchar("age_band"),
  source: varchar("source"),
  timeSpent: integer("time_spent_seconds"),
  data: json("data").$type<{
    activities_completed?: string[];
    responses?: any;
    user_agent?: string;
    utm_params?: any;
    pricing_plan_viewed?: string;
    exit_intent?: boolean;
  }>().default({}),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  sessionIdx: index("funnel_session_idx").on(table.sessionId),
  emailIdx: index("funnel_email_idx").on(table.email),
  stepIdx: index("funnel_step_idx").on(table.step),
  createdAtIdx: index("funnel_created_at_idx").on(table.createdAt),
}));

// Partial onboarding data - save incrementally
export const partialOnboarding = pgTable("partial_onboarding", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull(),
  email: varchar("email"),
  currentStep: varchar("current_step").notNull(),
  ageBand: varchar("age_band"),
  data: json("data").$type<{
    familyType?: string;
    travelStyle?: string;
    location?: string;
    parentName?: string;
    childName?: string;
    childAge?: number;
    childGender?: string;
    learningStyle?: string;
    interests?: string[];
    educationalStandards?: string;
    focusAreas?: string[];
    culturalInterests?: string[];
    primaryLanguage?: string;
    additionalLanguages?: string[];
    learningGoals?: string[];
    activities_completed?: string[];
    sample_activity_responses?: any;
    time_spent_total?: number;
  }>().default({}),
  progress: integer("progress").default(0).notNull(), // 0-100 percentage
  lastActiveAt: timestamp("last_active_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  sessionIdx: index("partial_session_idx").on(table.sessionId),
  emailIdx: index("partial_email_idx").on(table.email),
  stepIdx: index("partial_step_idx").on(table.currentStep),
  lastActiveIdx: index("partial_last_active_idx").on(table.lastActiveAt),
}));

// Children table - Enhanced with proper indexes and grade_level field
export const children = pgTable("children", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  parentId: varchar("parent_id").references(() => users.id).notNull(),
  childId: varchar("child_id").notNull(),
  name: varchar("name").notNull(),
  age: integer("age").notNull(),
  gradeLevel: varchar("grade_level"), // User requested grade_level specifically
  grade: varchar("grade"), // Keep existing for compatibility
  learningPreferences: json("learning_preferences").$type<{
    learningStyle?: string;
    preferredSubjects?: string[];
    difficultyLevel?: string;
    interactionStyle?: string;
  }>().default({}),
  interests: json("interests").$type<string[]>().default([]),
  learningStyle: varchar("learning_style"),
  avatarUrl: varchar("avatar_url"),
  homeCountry: varchar("home_country").default('US'),
  currentLocation: varchar("current_location").default('US'),
  // AI Preferences - Enhanced for comprehensive companion setup
  aiPreferences: json("ai_preferences").$type<{
    companion?: {
      name?: string; // AI companion's name
      personality?: "friendly" | "wise" | "playful" | "encouraging" | "adventurous";
      avatar?: string; // avatar identifier
      backstory?: string; // optional backstory for the companion
    };
    preferredModel?: "deepseek" | "openai" | "auto";
    conversationStyle?: "friendly" | "formal" | "playful" | "encouraging";
    voiceSettings?: {
      gender?: "male" | "female" | "neutral";
      style?: "warm" | "energetic" | "calm" | "cheerful";
      accent?: "american" | "british" | "australian" | "neutral";
      speed?: number; // 0.5 - 2.0
      pitch?: number; // 0.5 - 2.0
      voice?: string; // voice ID
      enabled?: boolean;
    };
    learningPreferences?: {
      explanationDepth?: "simple" | "detailed" | "comprehensive";
      encouragementLevel?: "minimal" | "moderate" | "high";
      challengeLevel?: "easy" | "medium" | "hard";
      interactionFrequency?: "low" | "medium" | "high";
      preferredSubjects?: string[];
      interests?: string[];
    };
    contentFilters?: {
      maxComplexity?: number; // 1-10
      avoidTopics?: string[];
      culturalConsiderations?: string[];
      approvedTopics?: string[];
    };
  }>().default({}),
  archived: boolean("archived").default(false).notNull(),
  archivedAt: timestamp("archived_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  parentIdIdx: index("children_parent_id_idx").on(table.parentId),
  ageIdx: index("children_age_idx").on(table.age),
  gradeLevelIdx: index("children_grade_level_idx").on(table.gradeLevel),
  createdAtIdx: index("children_created_at_idx").on(table.createdAt),
}));

// Lessons table - Enhanced with AI integration points
export const lessons = pgTable("lessons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  subject: varchar("subject").notNull(),
  ageGroup: varchar("age_group").notNull(), // "2-4", "5-7", "8-12", etc.
  countryCurriculum: varchar("country_curriculum").notNull(), // "US", "UK", "AU", etc.
  content: json("content").$type<{
    materials?: string[];
    instructions?: string[];
    activities?: any[];
    resources?: string[];
    sections?: Array<{
      id: string;
      title: string;
      content: string;
      type: "instruction" | "activity" | "assessment" | "discussion";
      aiHelpEnabled?: boolean;
      vocabulary?: string[];
      concepts?: string[];
    }>;
  }>().notNull(),
  objectives: json("objectives").$type<string[]>().default([]),
  difficulty: integer("difficulty").default(1), // 1-5 scale
  estimatedDuration: integer("estimated_duration"), // in minutes
  prerequisites: json("prerequisites").$type<string[]>().default([]),
  // AI Integration Fields
  aiContext: json("ai_context").$type<{
    vocabulary: string[];
    keyConcepts: string[];
    commonMisconceptions: string[];
    teachingStrategies: string[];
    realWorldApplications: string[];
    culturalContext?: string[];
  }>(),
  learningFramework: json("learning_framework").$type<{
    bloomsLevel: string[]; // remember, understand, apply, analyze, evaluate, create
    learningStyles: string[]; // visual, auditory, kinesthetic, reading/writing
    engagementStrategies: string[];
    assessmentTypes: string[];
  }>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  subjectIdx: index("lessons_subject_idx").on(table.subject),
  ageGroupIdx: index("lessons_age_group_idx").on(table.ageGroup),
  countryCurriculumIdx: index("lessons_country_curriculum_idx").on(table.countryCurriculum),
  difficultyIdx: index("lessons_difficulty_idx").on(table.difficulty),
  createdAtIdx: index("lessons_created_at_idx").on(table.createdAt),
}));

// Child profiles table
export const childProfiles = pgTable("child_profiles", {
  id: varchar("id").primaryKey(),
  childId: varchar("child_id").references(() => children.id).notNull(),
  parentId: varchar("parent_id").references(() => users.id).notNull(),
  name: varchar("name").notNull(),
  age: integer("age").notNull(),
  grade: varchar("grade"),
  interests: json("interests").$type<string[]>().default([]),
  learningStyle: varchar("learning_style"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Curriculum modules table
export const curriculumModules = pgTable("curriculum_modules", {
  id: varchar("id").primaryKey(),
  title: varchar("title").notNull(),
  summary: text("summary"),
  ageBand: varchar("age_band").notNull(),
  subject: varchar("subject").notNull(),
  difficulty: integer("difficulty").notNull(),
  learningObjectives: json("learning_objectives").$type<string[]>().default([]),
  standardsTags: json("standards_tags").$type<string[]>().default([]),
  culturalTags: json("cultural_tags").$type<string[]>().default([]),
  offlinePack: boolean("offline_pack").default(false),
  version: varchar("version"),
  content: json("content"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Activities table
export const activities = pgTable("activities", {
  id: varchar("id").primaryKey(),
  moduleId: varchar("module_id").references(() => curriculumModules.id),
  title: varchar("title").notNull(),
  description: text("description"),
  slug: varchar("slug").notNull(),
  kind: varchar("kind").notNull(), // hands_on, creative, reading, quiz, etc.
  type: varchar("type"), // game, video, quiz, etc.
  content: json("content"),
  ageBand: varchar("age_band").notNull(),
  subject: varchar("subject").notNull(),
  difficulty: integer("difficulty").notNull(),
  duration: integer("duration"), // in minutes
  durationMin: integer("duration_min"), // in minutes
  learningObjectives: json("learning_objectives").$type<string[]>().default([]),
  standardsTags: json("standards_tags").$type<string[]>().default([]),
  culturalTags: json("cultural_tags").$type<string[]>().default([]),
  offlinePack: boolean("offline_pack").default(false),
  version: varchar("version"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Progress table - Enhanced for lessons and activities with proper indexes
export const activityProgress = pgTable("activity_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: varchar("child_id").references(() => children.id).notNull(),
  activityId: varchar("activity_id").references(() => activities.id),
  lessonId: varchar("lesson_id").references(() => lessons.id), // New reference to lessons table
  completed: boolean("completed").default(false),
  completionStatus: varchar("completion_status").default("in_progress"), // not_started, in_progress, completed, paused
  status: varchar("status").default("in_progress"), // Keep for compatibility
  score: numeric("score"),
  timeSpent: integer("time_spent"), // in minutes
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  childIdIdx: index("progress_child_id_idx").on(table.childId),
  activityIdIdx: index("progress_activity_id_idx").on(table.activityId),
  lessonIdIdx: index("progress_lesson_id_idx").on(table.lessonId),
  completionStatusIdx: index("progress_completion_status_idx").on(table.completionStatus),
  completedAtIdx: index("progress_completed_at_idx").on(table.completedAt),
  createdAtIdx: index("progress_created_at_idx").on(table.createdAt),
}));

// Learning Context table - Tracks child's learning state and patterns
export const learningContext = pgTable("learning_context", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: varchar("child_id").references(() => children.id).notNull().unique(),
  currentLessonId: varchar("current_lesson_id").references(() => lessons.id),
  currentSectionIndex: integer("current_section_index").default(0),
  learningPatterns: json("learning_patterns").$type<{
    preferredTimeOfDay?: string;
    averageSessionLength?: number;
    strongSubjects?: string[];
    challengingSubjects?: string[];
    preferredDifficulty?: number;
    engagementLevel?: number; // 1-10
    focusDuration?: number; // minutes
    breakFrequency?: number; // per hour
  }>(),
  recentProgress: json("recent_progress").$type<Array<{
    lessonId: string;
    subject: string;
    completionRate: number;
    performance: number;
    timestamp: string;
    misconceptions?: string[];
    masteredConcepts?: string[];
  }>>().default([]),
  skillLevels: json("skill_levels").$type<Record<string, {
    level: number; // 1-10
    lastAssessed: string;
    trend: "improving" | "stable" | "declining";
    confidence: number; // 0-1
  }>>(),
  adaptiveSettings: json("adaptive_settings").$type<{
    difficultyAdjustment: "auto" | "manual";
    currentDifficulty: number;
    scaffoldingLevel: "high" | "medium" | "low";
    hintFrequency: "always" | "onRequest" | "adaptive";
    explanationDepth: "simple" | "detailed" | "comprehensive";
  }>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  childIdIdx: index("learning_context_child_id_idx").on(table.childId),
  currentLessonIdIdx: index("learning_context_current_lesson_id_idx").on(table.currentLessonId),
}));

// AI Interactions table - Tracks AI help requests and responses
export const aiInteractions = pgTable("ai_interactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: varchar("child_id").references(() => children.id).notNull(),
  lessonId: varchar("lesson_id").references(() => lessons.id),
  sectionId: varchar("section_id"),
  interactionType: varchar("interaction_type").notNull(), // help, hint, explanation, encouragement, assessment
  context: json("context").$type<{
    currentContent?: string;
    currentQuestion?: string;
    previousAttempts?: any[];
    learningObjective?: string;
    difficultyLevel?: number;
    vocabulary?: string[];
    concepts?: string[];
  }>(),
  request: text("request").notNull(),
  response: text("response").notNull(),
  model: varchar("model").notNull(), // deepseek, openai
  effectiveness: json("effectiveness").$type<{
    understood: boolean;
    helpfulness: number; // 1-5
    followUpNeeded: boolean;
    misconceptionsCorrected?: string[];
    conceptsReinforced?: string[];
  }>(),
  tokensUsed: integer("tokens_used"),
  responseTimeMs: integer("response_time_ms"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  childIdIdx: index("ai_interactions_child_id_idx").on(table.childId),
  lessonIdIdx: index("ai_interactions_lesson_id_idx").on(table.lessonId),
  interactionTypeIdx: index("ai_interactions_type_idx").on(table.interactionType),
  createdAtIdx: index("ai_interactions_created_at_idx").on(table.createdAt),
}));

// Lesson Sessions table - Tracks individual lesson sessions
export const lessonSessions = pgTable("lesson_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: varchar("child_id").references(() => children.id).notNull(),
  lessonId: varchar("lesson_id").references(() => lessons.id).notNull(),
  sessionState: json("session_state").$type<{
    currentSectionId?: string;
    completedSections?: string[];
    sectionScores?: Record<string, number>;
    incorrectAttempts?: Array<{
      sectionId: string;
      question: string;
      answer: string;
      timestamp: string;
    }>;
    hintsUsed?: number;
    aiHelpsRequested?: number;
  }>(),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  lastActiveAt: timestamp("last_active_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
  totalTimeSpent: integer("total_time_spent").default(0), // in seconds
  activeTimeSpent: integer("active_time_spent").default(0), // in seconds
  pauseCount: integer("pause_count").default(0),
  performanceMetrics: json("performance_metrics").$type<{
    accuracy?: number;
    speed?: number;
    consistency?: number;
    improvement?: number;
    engagement?: number;
  }>(),
}, (table) => ({
  childIdIdx: index("lesson_sessions_child_id_idx").on(table.childId),
  lessonIdIdx: index("lesson_sessions_lesson_id_idx").on(table.lessonId),
  startedAtIdx: index("lesson_sessions_started_at_idx").on(table.startedAt),
}));

// Achievements table
export const achievements = pgTable("achievements", {
  id: varchar("id").primaryKey(),
  name: varchar("name"),
  title: varchar("title").notNull(),
  description: text("description"),
  ageBand: varchar("age_band").notNull(),
  category: varchar("category").notNull(),
  requirements: json("requirements"),
  badgeDesign: json("badge_design"),
  celebrationMessage: text("celebration_message"),
  metadata: json("metadata"),
  iconUrl: varchar("icon_url"),
  rewardStars: integer("reward_stars").default(0),
  badgeUrl: varchar("badge_url"),
  criteria: json("criteria"),
  xpReward: integer("xp_reward").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Child achievements table
export const childAchievements = pgTable("child_achievements", {
  id: varchar("id").primaryKey(),
  childId: varchar("child_id").references(() => children.id).notNull(),
  achievementId: varchar("achievement_id").references(() => achievements.id).notNull(),
  earnedAt: timestamp("earned_at").defaultNow().notNull(),
}, (table) => ({
  unique: unique().on(table.childId, table.achievementId),
}));

// Assessments table - Enhanced for intelligent assessment system
export const assessments = pgTable("assessments", {
  id: varchar("id").primaryKey(),
  title: varchar("title").notNull(),
  description: text("description"),
  type: varchar("type").notNull(), // diagnostic, formative, summative, quiz, test
  ageBand: varchar("age_band").notNull(),
  domain: varchar("domain").notNull(),
  subject: varchar("subject"),
  curriculum: varchar("curriculum"), // AU, UK, US
  difficulty: varchar("difficulty"), // easy, medium, hard, adaptive
  questions: json("questions").$type<Array<{
    id: string;
    type: 'mcq' | 'shortAnswer' | 'creative' | 'trueFalse' | 'fillInTheBlanks';
    question: string;
    options?: string[];
    correctAnswer?: string | string[];
    rubric?: {
      criteria: string[];
      points: number;
      partialCredit: boolean;
    };
    hint?: string;
    explanation?: string;
    difficulty: number; // 1-10 scale
    concepts: string[];
    timeEstimate?: number; // in seconds
  }>>(),
  items: json("items"),
  adaptiveBranching: json("adaptive_branching"),
  scoringRubric: json("scoring_rubric"),
  result: json("result"),
  recommendedPath: json("recommended_path"),
  maxScore: integer("max_score"),
  timeLimit: integer("time_limit"), // in minutes
  passingScore: integer("passing_score"),
  metadata: json("metadata").$type<{
    concepts?: string[];
    learningObjectives?: string[];
    prerequisites?: string[];
    nextAssessments?: string[];
  }>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Assessment attempts table - Enhanced with AI grading
export const assessmentAttempts = pgTable("assessment_attempts", {
  id: varchar("id").primaryKey(),
  childId: varchar("child_id").references(() => children.id).notNull(),
  assessmentId: varchar("assessment_id").references(() => assessments.id).notNull(),
  responses: json("responses").$type<Array<{
    questionId: string;
    answer: string | string[];
    timeSpent: number;
    hintsUsed: number;
    attempts: number;
  }>>(),
  aiGrading: json("ai_grading").$type<Array<{
    questionId: string;
    score: number;
    maxScore: number;
    feedback: string;
    correctAnswer: string | string[];
    partialCredit?: number;
    explanation?: string;
    improvements?: string[];
  }>>(),
  score: numeric("score"),
  percentage: numeric("percentage"),
  grade: varchar("grade"), // A+, A, B+, etc.
  timeSpent: integer("time_spent"), // in seconds
  feedback: text("feedback"), // Overall AI-generated feedback
  strengths: json("strengths").$type<string[]>(),
  weaknesses: json("weaknesses").$type<string[]>(),
  recommendations: json("recommendations").$type<string[]>(),
  learningGaps: json("learning_gaps").$type<Array<{
    concept: string;
    mastery: number; // 0-100
    suggestedActivities: string[];
  }>>(),
  conceptMastery: json("concept_mastery").$type<Record<string, number>>(),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
}, (table) => ({
  childIdIdx: index("assessment_attempts_child_id_idx").on(table.childId),
  assessmentIdIdx: index("assessment_attempts_assessment_id_idx").on(table.assessmentId),
  completedAtIdx: index("assessment_attempts_completed_at_idx").on(table.completedAt),
}));

// Portfolios table
export const portfolios = pgTable("portfolios", {
  id: varchar("id").primaryKey(),
  childId: varchar("child_id").references(() => children.id).notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  items: json("items"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Recommendations table
export const recommendations = pgTable("recommendations", {
  id: varchar("id").primaryKey(),
  childId: varchar("child_id").references(() => children.id).notNull(),
  activityId: varchar("activity_id").references(() => activities.id).notNull(),
  reason: text("reason"),
  priority: integer("priority").default(1),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Standards maps table
export const standardsMaps = pgTable("standards_maps", {
  id: varchar("id").primaryKey(),
  countryCode: varchar("country_code").notNull(),
  ageBand: varchar("age_band").notNull(),
  subject: varchar("subject").notNull(),
  payload: json("payload").notNull(),
  standard: varchar("standard"),
  description: text("description"),
  grade: varchar("grade"),
  activities: json("activities").$type<string[]>().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Pricing plans table - Dual-tiered system with token/request limits
export const pricingPlans = pgTable("pricing_plans", {
  id: varchar("id").primaryKey(),
  name: varchar("name").notNull(), // 'explorer', 'global-citizen'
  displayName: varchar("display_name"),
  description: text("description"),
  pricePerChildUsd: numeric("price_per_child_usd").notNull(), // Price per child per month in USD
  currency: varchar("currency").default("USD"),
  interval: varchar("interval").notNull().default("month"), // month, quarter, semi-annual, annual
  features: json("features").$type<string[]>().default([]),
  // Token and request limits per child per day
  dailyTokenLimit: integer("daily_token_limit"), // null = unlimited
  dailyRequestLimit: integer("daily_request_limit"), // null = unlimited
  aiFeatures: json("ai_features").$type<string[]>().default([]), // ['text', 'voice']
  curriculumAccess: json("curriculum_access").$type<string[]>().default([]), // ['single', 'all'] 
  assessmentType: varchar("assessment_type"), // 'basic', 'adaptive', 'advanced'
  analyticsLevel: varchar("analytics_level"), // 'basic', 'detailed', 'advanced'
  offlineAccess: varchar("offline_access"), // 'limited', 'full'
  portfolioExports: varchar("portfolio_exports"), // 'limited', 'unlimited'
  supportLevel: varchar("support_level"), // 'community', 'email', 'priority'
  stripeProductId: varchar("stripe_product_id"),
  stripePriceId: varchar("stripe_price_id"),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Subscription discounts table
export const subscriptionDiscounts = pgTable("subscription_discounts", {
  id: varchar("id").primaryKey(),
  discountType: varchar("discount_type").notNull(), // 'sibling', 'term'
  name: varchar("name").notNull(),
  description: text("description"),
  discountValue: numeric("discount_value").notNull(), // Percentage value
  conditions: json("conditions").$type<{
    minSiblings?: number;
    maxSiblings?: number;
    billingPeriods?: string[]; // ['quarter', 'semi-annual', 'annual']
    termMonths?: number; // 3, 6, 12
  }>(),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// User subscriptions table - Enhanced for token/request tracking
export const userSubscriptions = pgTable("user_subscriptions", {
  id: varchar("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  planId: varchar("plan_id").references(() => pricingPlans.id).notNull(),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  status: varchar("status").notNull(), // active, cancelled, past_due, trialing
  trialEndsAt: timestamp("trial_ends_at"),
  billingPeriod: varchar("billing_period").notNull(), // month, quarter, semi-annual, annual
  childrenCount: integer("children_count").default(1),
  baseAmountUsd: numeric("base_amount_usd").notNull(), // Base cost before discounts
  siblingDiscountPercent: numeric("sibling_discount_percent").default("0"), // Applied sibling discount %
  termDiscountPercent: numeric("term_discount_percent").default("0"), // Applied term discount %
  finalAmountUsd: numeric("final_amount_usd").notNull(), // Final amount after all discounts
  effectiveMonthlyRate: numeric("effective_monthly_rate").notNull(), // Monthly equivalent after discounts
  // Usage tracking per family
  tokensUsedToday: integer("tokens_used_today").default(0),
  requestsUsedToday: integer("requests_used_today").default(0),
  lastUsageReset: timestamp("last_usage_reset").defaultNow(),
  currentPeriodStart: timestamp("current_period_start").notNull(),
  currentPeriodEnd: timestamp("current_period_end").notNull(),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Billing transactions table
export const billingTransactions = pgTable("billing_transactions", {
  id: varchar("id").primaryKey(),
  subscriptionId: varchar("subscription_id").references(() => userSubscriptions.id).notNull(),
  stripePaymentIntentId: varchar("stripe_payment_intent_id"),
  amount: numeric("amount").notNull(),
  currency: varchar("currency").default("USD"),
  status: varchar("status").notNull(), // succeeded, failed, pending
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Onboarding progress table
export const onboardingProgress = pgTable("onboarding_progress", {
  id: varchar("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  step: varchar("step").notNull(),
  completed: boolean("completed").default(false),
  data: json("data"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Sample activities table
export const sampleActivities = pgTable("sample_activities", {
  id: varchar("id").primaryKey(),
  title: varchar("title").notNull(),
  description: text("description"),
  ageRange: varchar("age_range").notNull(),
  type: varchar("type").notNull(),
  content: json("content"),
  difficulty: integer("difficulty").notNull(),
  duration: integer("duration"),
  featured: boolean("featured").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Trial activity attempts table
export const trialActivityAttempts = pgTable("trial_activity_attempts", {
  id: varchar("id").primaryKey(),
  sessionId: varchar("session_id").notNull(),
  activityId: varchar("activity_id").references(() => sampleActivities.id).notNull(),
  completed: boolean("completed").default(false),
  score: numeric("score"),
  timeSpent: integer("time_spent"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Parental policies table
export const parentalPolicies = pgTable("parental_policies", {
  id: varchar("id").primaryKey(),
  childId: varchar("child_id").references(() => children.id).notNull(),
  sessionLimitMin: integer("session_limit_min").default(30),
  dailyLimitMin: integer("daily_limit_min").default(120),
  ageBand: varchar("age_band").notNull(),
  sensitivity: varchar("sensitivity").default("medium"), // low, medium, high
  sharing: varchar("sharing").default("private"), // private, family, public
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Types
export type User = typeof users.$inferSelect;
export type UpsertUser = typeof users.$inferInsert;

// Parent notifications table - For AI usage limits and upgrade suggestions
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  childId: varchar("child_id").references(() => children.id),
  type: varchar("type").notNull(), // usage_limit, model_restriction, upgrade_suggestion
  title: varchar("title").notNull(),
  message: text("message").notNull(),
  metadata: json("metadata").$type<{
    tier?: string;
    currentUsage?: number;
    limit?: number;
    percentUsed?: number;
    suggestedUpgrade?: string;
    requestedModel?: string;
    reason?: string;
    benefits?: string;
    childId?: string;
  }>(),
  priority: varchar("priority").default("medium"), // low, medium, high
  status: varchar("status").default("unread"), // unread, read, archived
  createdAt: timestamp("created_at").defaultNow().notNull(),
  readAt: timestamp("read_at"),
}, (table) => ({
  userIdIdx: index("notifications_user_id_idx").on(table.userId),
  typeIdx: index("notifications_type_idx").on(table.type),
  statusIdx: index("notifications_status_idx").on(table.status),
  createdAtIdx: index("notifications_created_at_idx").on(table.createdAt),
}));

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;
export type Child = typeof children.$inferSelect;
export type InsertChild = typeof children.$inferInsert;
export type ChildProfile = typeof childProfiles.$inferSelect;
export type InsertChildProfile = typeof childProfiles.$inferInsert;
export type Activity = typeof activities.$inferSelect;
export type InsertActivity = typeof activities.$inferInsert;
export type ActivityProgress = typeof activityProgress.$inferSelect;
export type InsertActivityProgress = typeof activityProgress.$inferInsert;
export type Achievement = typeof achievements.$inferSelect;
export type InsertAchievement = typeof achievements.$inferInsert;
export type ChildAchievement = typeof childAchievements.$inferSelect;
export type InsertChildAchievement = typeof childAchievements.$inferInsert;
export type CurriculumModule = typeof curriculumModules.$inferSelect;
export type InsertCurriculumModule = typeof curriculumModules.$inferInsert;
export type Assessment = typeof assessments.$inferSelect;
export type InsertAssessment = typeof assessments.$inferInsert;
export type AssessmentAttempt = typeof assessmentAttempts.$inferSelect;
export type InsertAssessmentAttempt = typeof assessmentAttempts.$inferInsert;
export type Portfolio = typeof portfolios.$inferSelect;
export type InsertPortfolio = typeof portfolios.$inferInsert;
export type Recommendation = typeof recommendations.$inferSelect;
export type InsertRecommendation = typeof recommendations.$inferInsert;
export type StandardsMap = typeof standardsMaps.$inferSelect;
export type InsertStandardsMap = typeof standardsMaps.$inferInsert;
export type PricingPlan = typeof pricingPlans.$inferSelect;
export type InsertPricingPlan = typeof pricingPlans.$inferInsert;
export type SubscriptionDiscount = typeof subscriptionDiscounts.$inferSelect;
export type InsertSubscriptionDiscount = typeof subscriptionDiscounts.$inferInsert;
export type UserSubscription = typeof userSubscriptions.$inferSelect;
export type InsertUserSubscription = typeof userSubscriptions.$inferInsert;
export type BillingTransaction = typeof billingTransactions.$inferSelect;
export type InsertBillingTransaction = typeof billingTransactions.$inferInsert;
export type Lesson = typeof lessons.$inferSelect;
export type InsertLesson = typeof lessons.$inferInsert;
export type LearningContext = typeof learningContext.$inferSelect;
export type InsertLearningContext = typeof learningContext.$inferInsert;
export type AIInteraction = typeof aiInteractions.$inferSelect;
export type InsertAIInteraction = typeof aiInteractions.$inferInsert;
export type LessonSession = typeof lessonSessions.$inferSelect;
export type InsertLessonSession = typeof lessonSessions.$inferInsert;
export type EmailWaitlist = typeof emailWaitlist.$inferSelect;
export type InsertEmailWaitlist = typeof emailWaitlist.$inferInsert;
export type ConversionFunnel = typeof conversionFunnel.$inferSelect;
export type InsertConversionFunnel = typeof conversionFunnel.$inferInsert;
export type PartialOnboarding = typeof partialOnboarding.$inferSelect;
export type InsertPartialOnboarding = typeof partialOnboarding.$inferInsert;

// Enhanced insert schemas using drizzle-zod
export const insertChildProfileSchema = createInsertSchema(childProfiles).omit({ id: true, createdAt: true, updatedAt: true });
export const insertCurriculumModuleSchema = createInsertSchema(curriculumModules).omit({ id: true, createdAt: true, updatedAt: true });
export const insertActivitySchema = createInsertSchema(activities).omit({ id: true, createdAt: true, updatedAt: true });
export const insertAssessmentSchema = createInsertSchema(assessments).omit({ id: true, createdAt: true, updatedAt: true });
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const insertChildSchema = createInsertSchema(children).omit({ id: true, createdAt: true, updatedAt: true });
export const insertEmailWaitlistSchema = createInsertSchema(emailWaitlist).omit({ id: true, createdAt: true, updatedAt: true });
export const insertConversionFunnelSchema = createInsertSchema(conversionFunnel).omit({ id: true, createdAt: true });
export const insertPartialOnboardingSchema = createInsertSchema(partialOnboarding).omit({ id: true, createdAt: true, updatedAt: true });


// Enhanced insert types
export type InsertChildProfileType = z.infer<typeof insertChildProfileSchema>;
export type InsertCurriculumModuleType = z.infer<typeof insertCurriculumModuleSchema>;
export type InsertActivityType = z.infer<typeof insertActivitySchema>;
export type InsertAssessmentType = z.infer<typeof insertAssessmentSchema>;
export type InsertUserType = z.infer<typeof insertUserSchema>;
export type InsertChildType = z.infer<typeof insertChildSchema>;

// AI Conversations table for tracking complete conversations
export const aiConversations = pgTable("ai_conversations", {
  id: varchar("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  childId: varchar("child_id").references(() => children.id),
  type: varchar("type").notNull(), // 'chat', 'voice', 'assess'
  title: varchar("title"),
  status: varchar("status").default("active"), // active, completed, archived
  messageCount: integer("message_count").default(0),
  totalTokens: integer("total_tokens").default(0),
  totalCost: numeric("total_cost", { precision: 10, scale: 6 }).default("0.000000"),
  primaryProvider: varchar("primary_provider"), // Most used provider in this conversation
  subjectArea: varchar("subject_area"),
  context: json("context").$type<{
    learningObjectives?: string[];
    difficulty?: string;
    ageBand?: string;
    personalizations?: any;
  }>(),
  lastMessageAt: timestamp("last_message_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// AI Messages table for individual messages within conversations
export const aiMessages = pgTable("ai_messages", {
  id: varchar("id").primaryKey(),
  conversationId: varchar("conversation_id").references(() => aiConversations.id).notNull(),
  role: varchar("role").notNull(), // 'user', 'assistant', 'system'
  content: text("content").notNull(),
  provider: varchar("provider"), // Which AI provider generated this (if assistant)
  model: varchar("model"), // Which model was used
  tokens: integer("tokens").default(0),
  cost: numeric("cost", { precision: 10, scale: 6 }).default("0.000000"),
  metadata: json("metadata").$type<{
    duration?: number;
    confidence?: number;
    suggestions?: string[];
    attachments?: any[];
  }>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Daily usage tracking per child for freemium limits
export const dailyUsage = pgTable("daily_usage", {
  id: varchar("id").primaryKey(),
  childId: varchar("child_id").references(() => children.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  date: varchar("date").notNull(), // YYYY-MM-DD format
  tokensUsed: integer("tokens_used").default(0),
  requestsUsed: integer("requests_used").default(0),
  planId: varchar("plan_id").references(() => pricingPlans.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// AI Usage Tracking - Enhanced granular tracking per interaction with proper indexes
export const aiUsage = pgTable("ai_usage", {
  id: serial("id").primaryKey(),
  childId: varchar("child_id").references(() => children.id).notNull(),
  modelUsed: varchar("model_used", { length: 20 }).notNull(), // 'deepseek', 'openai', 'claude'
  interactionType: varchar("interaction_type", { length: 50 }).notNull(), // 'tutoring', 'voice', 'assessment', 'chat'
  tokensUsed: integer("tokens_used").notNull().default(0),
  costCents: integer("cost_cents").notNull().default(0), // Cost in cents for precise tracking
  conversationCount: integer("conversation_count").default(1),
  // Additional context for detailed tracking
  educationalContext: json("educational_context").$type<{
    subject?: string;
    ageBand?: string;
    difficulty?: string;
    learningObjectives?: string[];
    culturalContext?: string;
    assessmentType?: string;
    voiceSettings?: any;
    sessionDuration?: number;
    userSatisfaction?: number;
  }>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  childIdIdx: index("ai_usage_child_id_idx").on(table.childId),
  modelUsedIdx: index("ai_usage_model_used_idx").on(table.modelUsed),
  interactionTypeIdx: index("ai_usage_interaction_type_idx").on(table.interactionType),
  createdAtIdx: index("ai_usage_created_at_idx").on(table.createdAt),
  childModelDateIdx: index("ai_usage_child_model_date_idx").on(table.childId, table.modelUsed, table.createdAt),
}));

// Subscription Tiers - Child-specific subscription management with proper indexes
export const subscriptionTiers = pgTable("subscription_tiers", {
  id: serial("id").primaryKey(),
  childId: varchar("child_id").references(() => children.id).notNull(),
  tierName: varchar("tier_name", { length: 50 }).notNull(), // 'explorer' (free) or 'global_citizen' (paid)
  aiConversationLimit: integer("ai_conversation_limit"), // Daily limit: 20 requests for explorer, null for unlimited
  features: json("features").$type<string[]>().default([]), // Core features list as requested
  // Extended features for comprehensive tracking
  advancedFeatures: json("advanced_features").$type<{
    adaptiveAssessments?: boolean;
    multiCurriculumAccess?: boolean;
    portfolioExports?: boolean;
    prioritySupport?: boolean;
    offlineMode?: boolean;
    analyticsLevel?: 'basic' | 'detailed' | 'advanced';
    modelAccess?: string[]; // ['deepseek', 'openai']
    voiceEnabled?: boolean;
    dailyTokenLimit?: number;
    supportLevel?: string;
  }>().default({}),
  billingCycle: varchar("billing_cycle", { length: 20 }).notNull(), // 'monthly', 'quarterly', 'annual'
  priceCents: integer("price_cents").notNull().default(0), // Price in cents for precision
  expiresAt: timestamp("expires_at"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  childIdIdx: index("subscription_tiers_child_id_idx").on(table.childId),
  tierNameIdx: index("subscription_tiers_tier_name_idx").on(table.tierName),
  expiresAtIdx: index("subscription_tiers_expires_at_idx").on(table.expiresAt),
  isActiveIdx: index("subscription_tiers_is_active_idx").on(table.isActive),
  childTierActiveIdx: index("subscription_tiers_child_tier_active_idx").on(table.childId, table.tierName, table.isActive),
}));

// Enhanced table types - comprehensive AI tracking
export type AiConversation = typeof aiConversations.$inferSelect;
export type InsertAiConversation = typeof aiConversations.$inferInsert;
export type AiMessage = typeof aiMessages.$inferSelect;
export type InsertAiMessage = typeof aiMessages.$inferInsert;
export type DailyUsage = typeof dailyUsage.$inferSelect;
export type InsertDailyUsage = typeof dailyUsage.$inferInsert;
export type LearningPath = typeof learningPaths.$inferSelect;
export type InsertLearningPath = typeof learningPaths.$inferInsert;
export type CurriculumStructure = typeof curriculumStructure.$inferSelect;
export type InsertCurriculumStructure = typeof curriculumStructure.$inferInsert;
export type AiConversationAnalysis = typeof aiConversationAnalysis.$inferSelect;
export type InsertAiConversationAnalysis = typeof aiConversationAnalysis.$inferInsert;
export type LessonProgress = typeof lessonProgress.$inferSelect;
export type InsertLessonProgress = typeof lessonProgress.$inferInsert;
export type LearningSession = typeof learningSessions.$inferSelect;
export type InsertLearningSession = typeof learningSessions.$inferInsert;




// Learning Paths table for adaptive curriculum progression
export const learningPaths = pgTable("learning_paths", {
  id: varchar("id").primaryKey(),
  childId: varchar("child_id").references(() => children.id).notNull(),
  name: varchar("name").notNull(),
  description: text("description"),
  ageBand: varchar("age_band").notNull(), // "2-4", "5-7", "8-12"
  subject: varchar("subject").notNull(),
  pathType: varchar("path_type").default("adaptive"), // "linear", "adaptive", "branched"
  currentStep: integer("current_step").default(0),
  totalSteps: integer("total_steps").notNull(),
  difficulty: integer("difficulty").default(1), // 1-5 scale
  // Path configuration
  pathData: json("path_data").$type<{
    steps: Array<{
      id: string;
      activityId?: string;
      lessonId?: string;
      assessmentId?: string;
      requirements?: string[];
      adaptationRules?: any;
    }>;
    prerequisites?: string[];
    adaptationRules?: {
      difficultyAdjustment?: boolean;
      misconceptionDetection?: boolean;
      personalizedContent?: boolean;
    };
    learningObjectives?: string[];
  }>(),
  // Progress tracking
  completionRate: numeric("completion_rate").default("0"),
  masteryScore: numeric("mastery_score"),
  timeSpent: integer("time_spent").default(0), // in minutes
  strugglingAreas: json("struggling_areas").$type<string[]>().default([]),
  masteredConcepts: json("mastered_concepts").$type<string[]>().default([]),
  // AI personalization
  aiPersonalization: json("ai_personalization").$type<{
    learningStyle?: string;
    preferredDifficulty?: number;
    contentPreferences?: string[];
    lastAdaptation?: string;
    adaptationHistory?: Array<{
      timestamp: string;
      type: string;
      reason: string;
      changes: any;
    }>;
  }>(),
  status: varchar("status").default("active"), // "active", "completed", "paused"
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Curriculum Structure table for comprehensive age-based learning framework
export const curriculumStructure = pgTable("curriculum_structure", {
  id: varchar("id").primaryKey(),
  ageBand: varchar("age_band").notNull(), // "2-4", "5-7", "8-12"
  subject: varchar("subject").notNull(),
  moduleCode: varchar("module_code").notNull(), // "M1", "M2", etc.
  title: varchar("title").notNull(),
  description: text("description"),
  sequenceOrder: integer("sequence_order").notNull(),
  // Learning framework
  learningObjectives: json("learning_objectives").$type<string[]>().default([]),
  keySkills: json("key_skills").$type<string[]>().default([]),
  assessmentCriteria: json("assessment_criteria").$type<string[]>().default([]),
  adaptationRules: json("adaptation_rules").$type<{
    difficultyFactors?: string[];
    prerequisiteSkills?: string[];
    extensionActivities?: string[];
    supportStrategies?: string[];
  }>(),
  // Standards alignment
  standardsAlignment: json("standards_alignment").$type<{
    australia?: string[];
    uk?: string[];
    us?: string[];
    international?: string[];
  }>(),
  // AI optimization context
  aiContext: json("ai_context").$type<{
    contentGenerationPrompts?: string[];
    personalizationFactors?: string[];
    adaptiveBehaviors?: string[];
    recommendedApproaches?: {
      deepseek?: string[];
      openai?: string[];
    };
  }>(),
  estimatedDuration: integer("estimated_duration"), // in minutes
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// AI Conversation Analysis for misconception detection and learning insights
export const aiConversationAnalysis = pgTable("ai_conversation_analysis", {
  id: varchar("id").primaryKey(),
  conversationId: varchar("conversation_id").references(() => aiConversations.id).notNull(),
  childId: varchar("child_id").references(() => children.id).notNull(),
  analysisType: varchar("analysis_type").notNull(), // "misconception", "mastery", "engagement", "difficulty"
  provider: varchar("provider").notNull(), // "deepseek" or "openai"
  // Analysis results
  insights: json("insights").$type<{
    misconceptionsDetected?: Array<{
      concept: string;
      evidence: string[];
      confidence: number;
      severity: "low" | "medium" | "high";
    }>;
    masteryIndicators?: Array<{
      skill: string;
      level: number;
      evidence: string[];
    }>;
    engagementMetrics?: {
      participationLevel: number;
      questionQuality: number;
      persistenceLevel: number;
    };
    difficultyAssessment?: {
      currentLevel: number;
      recommendedAdjustment: number;
      reasoning: string;
    };
    learningStyles?: {
      detected: string[];
      confidence: number;
      recommendations: string[];
    };
  }>(),
  // Recommendations
  recommendations: json("recommendations").$type<{
    immediate?: string[];
    nextSession?: string[];
    curriculumAdjustments?: string[];
    parentNotifications?: string[];
  }>(),
  confidence: numeric("confidence"), // 0-1 scale
  actionTaken: boolean("action_taken").default(false),
  metadata: json("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Enhanced Lesson Progress tracking with AI integration
export const lessonProgress = pgTable("lesson_progress", {
  id: varchar("id").primaryKey(),
  childId: varchar("child_id").references(() => children.id).notNull(),
  lessonId: varchar("lesson_id").references(() => lessons.id).notNull(),
  pathId: varchar("path_id").references(() => learningPaths.id),
  status: varchar("status").default("not_started"), // "not_started", "in_progress", "completed", "paused"
  progress: integer("progress").default(0), // 0-100 percentage
  timeSpent: integer("time_spent").default(0), // in minutes
  completionScore: numeric("completion_score"),
  // AI interaction tracking
  aiInteractions: integer("ai_interactions").default(0),
  aiProvider: varchar("ai_provider"), // "deepseek", "openai", or "mixed"
  totalAiCost: numeric("total_ai_cost", { precision: 10, scale: 6 }).default("0.000000"),
  // Learning analysis
  strugglingAreas: json("struggling_areas").$type<string[]>().default([]),
  masteredConcepts: json("mastered_concepts").$type<string[]>().default([]),
  misconceptionsDetected: json("misconceptions_detected").$type<Array<{
    concept: string;
    evidence: string[];
    resolved: boolean;
  }>>().default([]),
  // Adaptive adjustments made during lesson
  adaptations: json("adaptations").$type<Array<{
    timestamp: string;
    type: string;
    trigger: string;
    adjustment: any;
    effectiveness?: number;
  }>>().default([]),
  // Session notes and feedback
  sessionNotes: text("session_notes"),
  aiGeneratedFeedback: text("ai_generated_feedback"),
  parentFeedback: text("parent_feedback"),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  lastInteractionAt: timestamp("last_interaction_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});



// Learning sessions for tracking AI-powered learning experiences
export const learningSessions = pgTable("learning_sessions", {
  id: varchar("id").primaryKey(),
  childId: varchar("child_id").references(() => children.id).notNull(),
  sessionType: varchar("session_type").notNull(), // lesson, practice, assessment, free_play
  title: varchar("title"),
  description: text("description"),
  totalDuration: integer("total_duration").default(0), // in minutes
  activitiesCompleted: integer("activities_completed").default(0),
  aiInteractionsCount: integer("ai_interactions_count").default(0),
  aiTokensUsed: integer("ai_tokens_used").default(0),
  aiCostIncurred: numeric("ai_cost_incurred", { precision: 10, scale: 6 }).default("0.000000"),
  subjectsExplored: json("subjects_explored").$type<string[]>().default([]),
  conceptsLearned: json("concepts_learned").$type<string[]>().default([]),
  achievements: json("achievements").$type<string[]>().default([]),
  sessionData: json("session_data").$type<{
    startTime?: string;
    endTime?: string;
    activities?: any[];
    aiConversations?: any[];
    parentNotes?: string;
  }>(),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// API Keys and Configuration table
export const apiConfigurations = pgTable("api_configurations", {
  id: varchar("id").primaryKey(),
  provider: varchar("provider").notNull(), // 'deepseek', 'openai'
  apiKey: varchar("api_key").notNull(), // Encrypted API key
  baseUrl: varchar("base_url"),
  model: varchar("model").notNull(),
  maxTokens: integer("max_tokens").default(4000),
  temperature: numeric("temperature", { precision: 3, scale: 2 }).default("0.70"),
  rateLimitRpm: integer("rate_limit_rpm").default(60), // Requests per minute
  rateLimitTpm: integer("rate_limit_tpm").default(100000), // Tokens per minute
  priority: integer("priority").default(1), // 1 = primary, 2 = fallback
  active: boolean("active").default(true),
  healthCheckUrl: varchar("health_check_url"),
  lastHealthCheck: timestamp("last_health_check"),
  healthStatus: varchar("health_status").default("unknown"), // healthy, unhealthy, unknown
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Rate limiting tracking
export const rateLimits = pgTable("rate_limits", {
  id: varchar("id").primaryKey(),
  provider: varchar("provider").notNull(),
  userId: varchar("user_id").references(() => users.id),
  childId: varchar("child_id").references(() => children.id),
  requestCount: integer("request_count").default(0),
  tokenCount: integer("token_count").default(0),
  windowStart: timestamp("window_start").notNull(),
  windowEnd: timestamp("window_end").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Additional types
export type ParentalPolicy = typeof parentalPolicies.$inferSelect;
export type InsertParentalPolicy = typeof parentalPolicies.$inferInsert;

// Remove duplicate types - handled above


// API configuration types
export type ApiConfiguration = typeof apiConfigurations.$inferSelect;
export type InsertApiConfiguration = typeof apiConfigurations.$inferInsert;
export type RateLimit = typeof rateLimits.$inferSelect;
export type InsertRateLimit = typeof rateLimits.$inferInsert;

// ===========================================
// REQUESTED SCHEMAS AND INTERFACES
// ===========================================

// Enhanced insert schemas for AI tracking and subscription management
export const insertLessonSchema = createInsertSchema(lessons).omit({ id: true, createdAt: true, updatedAt: true });
export const insertAiUsageSchema = createInsertSchema(aiUsage).omit({ id: true, createdAt: true });
export const insertSubscriptionTierSchema = createInsertSchema(subscriptionTiers).omit({ id: true, createdAt: true, updatedAt: true });
export const insertActivityProgressSchema = createInsertSchema(activityProgress).omit({ id: true, createdAt: true, updatedAt: true });

// User-requested specific schemas and interfaces

// AIUsageRecord interface and schema
export const aiUsageRecordSchema = z.object({
  childId: z.string(),
  modelUsed: z.enum(["deepseek", "openai", "claude"]),
  interactionType: z.enum(["tutoring", "voice", "assessment", "chat", "lesson", "practice"]),
  tokenCount: z.number().min(0),
  costCents: z.number().min(0),
  timestamp: z.date().optional().default(() => new Date()),
  educationalContext: z.object({
    subject: z.string().optional(),
    ageBand: z.string().optional(),
    difficulty: z.string().optional(),
    learningObjectives: z.array(z.string()).optional(),
    culturalContext: z.string().optional(),
    assessmentType: z.string().optional(),
    voiceSettings: z.any().optional(),
    sessionDuration: z.number().optional(),
    userSatisfaction: z.number().min(0).max(10).optional(),
  }).optional(),
});

export type AIUsageRecord = z.infer<typeof aiUsageRecordSchema>;

// SubscriptionTier interface and schema (simplified two-tier)
export const subscriptionTierRecordSchema = z.object({
  tierName: z.enum(["explorer", "global_citizen"]),
  dailyTokenLimit: z.number().nullable(), // 10000 for explorer, null for unlimited
  dailyRequestLimit: z.number().nullable(), // 20 for explorer, null for unlimited
  features: z.array(z.string()),
  priceCents: z.number().min(0),
  billingCycle: z.enum(["monthly", "quarterly", "annual"]),
  childId: z.string(),
  advancedFeatures: z.object({
    adaptiveAssessments: z.boolean().optional(),
    multiCurriculumAccess: z.boolean().optional(),
    portfolioExports: z.boolean().optional(),
    prioritySupport: z.boolean().optional(),
    offlineMode: z.boolean().optional(),
    analyticsLevel: z.enum(["basic", "advanced"]).optional(),
    modelAccess: z.array(z.string()).optional(),
    voiceEnabled: z.boolean().optional(),
    supportLevel: z.string().optional(),
  }).optional(),
  expiresAt: z.date().optional(),
  isActive: z.boolean().default(true),
});

export type SubscriptionTierRecord = z.infer<typeof subscriptionTierRecordSchema>;

// ChildAIPreferences interface and schema
export const childAIPreferencesSchema = z.object({
  voiceGender: z.enum(["male", "female", "neutral"]).optional(),
  conversationStyle: z.enum(["friendly", "formal", "playful", "encouraging"]).optional(),
  modelPreference: z.enum(["deepseek", "openai", "auto"]).optional(),
  voiceSettings: z.object({
    speed: z.number().min(0.5).max(2.0).optional(),
    pitch: z.number().min(0.5).max(2.0).optional(),
    voice: z.string().optional(),
    enabled: z.boolean().optional(),
  }).optional(),
  learningPreferences: z.object({
    explanationDepth: z.enum(["simple", "detailed", "comprehensive"]).optional(),
    encouragementLevel: z.enum(["minimal", "moderate", "high"]).optional(),
    challengeLevel: z.enum(["easy", "medium", "hard"]).optional(),
    interactionFrequency: z.enum(["low", "medium", "high"]).optional(),
  }).optional(),
  contentFilters: z.object({
    maxComplexity: z.number().min(1).max(10).optional(),
    avoidTopics: z.array(z.string()).optional(),
    culturalConsiderations: z.array(z.string()).optional(),
  }).optional(),
});

export type ChildAIPreferences = z.infer<typeof childAIPreferencesSchema>;

// Enhanced insert types
export type InsertLessonType = z.infer<typeof insertLessonSchema>;
export type InsertAiUsageType = z.infer<typeof insertAiUsageSchema>;
export type InsertSubscriptionTierType = z.infer<typeof insertSubscriptionTierSchema>;
export type InsertActivityProgressType = z.infer<typeof insertActivityProgressSchema>;

// Seed data configuration for testing
export const seedDataConfig = {
  subscriptionTiers: [
    {
      tierName: "explorer" as const,
      dailyTokenLimit: 10000, // 10,000 tokens per day per child
      dailyRequestLimit: 20, // 20 AI requests per day per child
      features: [
        "10,000 tokens per day per child",
        "20 AI requests per day per child",
        "First lesson AI tutoring daily",
        "Single country curriculum",
        "Basic assessments & weekly summaries",
        "Community support",
        "Limited offline packs",
        "Voice AI tutoring",
        "Advanced analytics",
        "Progress exports",
        "Email support"
      ],
      priceCents: 0, // Free tier
      billingCycle: "monthly" as const,
      advancedFeatures: {
        adaptiveAssessments: false,
        multiCurriculumAccess: false, // Single curriculum only
        portfolioExports: true,
        prioritySupport: false,
        offlineMode: false, // Limited offline packs
        analyticsLevel: "advanced" as const, // Advanced analytics included
        modelAccess: ["deepseek"],
        voiceEnabled: true,
        supportLevel: "email",
      },
    },
    {
      tierName: "global_citizen" as const,
      dailyTokenLimit: null, // Unlimited (fair use policy)
      dailyRequestLimit: null, // Unlimited AI requests
      features: [
        "Unlimited AI use (fair use policy)",
        "Text + Voice AI tutoring",
        "All curricula (AU/UK/US)",
        "Adaptive assessments",
        "Advanced analytics",
        "Full offline mode",
        "Portfolio exports",
        "Email support",
        "Priority support"
      ],
      priceCents: 1280, // $12.80/month + 1 child
      billingCycle: "monthly" as const,
      advancedFeatures: {
        adaptiveAssessments: true,
        multiCurriculumAccess: true, // All curricula
        portfolioExports: true,
        prioritySupport: true,
        offlineMode: true, // Full offline mode
        analyticsLevel: "advanced" as const,
        modelAccess: ["deepseek", "openai"],
        voiceEnabled: true,
        supportLevel: "priority",
      },
    },
  ],
  childAIPreferences: {
    voiceGender: "neutral" as const,
    conversationStyle: "encouraging" as const,
    modelPreference: "auto" as const,
    voiceSettings: {
      speed: 1.0,
      pitch: 1.0,
      enabled: true,
    },
    learningPreferences: {
      explanationDepth: "detailed" as const,
      encouragementLevel: "moderate" as const,
      challengeLevel: "medium" as const,
      interactionFrequency: "medium" as const,
    },
    contentFilters: {
      maxComplexity: 5,
      avoidTopics: [],
      culturalConsiderations: [],
    },
  },
};

// AI Usage Tracking table
export const aiUsageTracking = pgTable("ai_usage_tracking", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: varchar("child_id").references(() => children.id).notNull(),
  parentId: varchar("parent_id").references(() => users.id).notNull(),
  conversationId: varchar("conversation_id"),
  model: varchar("model").notNull(), // "deepseek" | "openai"
  usageType: varchar("usage_type").notNull(), // "text" | "voice" | "image"
  tokensUsed: integer("tokens_used").default(0),
  inputTokens: integer("input_tokens").default(0),
  outputTokens: integer("output_tokens").default(0),
  topic: varchar("topic"),
  subject: varchar("subject"),
  learningObjective: text("learning_objective"),
  duration: integer("duration"), // in seconds
  feedback: json("feedback").$type<{
    helpful?: boolean;
    rating?: number;
    notes?: string;
  }>(),
  metadata: json("metadata").$type<{
    voiceUsed?: boolean;
    imageGenerated?: boolean;
    codeExecuted?: boolean;
    errorOccurred?: boolean;
    errorMessage?: string;
  }>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  childIdIdx: index("ai_usage_tracking_child_idx").on(table.childId),
  parentIdIdx: index("ai_usage_tracking_parent_idx").on(table.parentId),
  modelIdx: index("ai_usage_tracking_model_idx").on(table.model),
  createdAtIdx: index("ai_usage_tracking_created_idx").on(table.createdAt),
}));

// Parent Controls for AI Interactions
export const parentAIControls = pgTable("parent_ai_controls", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  parentId: varchar("parent_id").references(() => users.id).notNull(),
  childId: varchar("child_id").references(() => children.id).notNull(),
  // Content Filtering
  contentFiltering: json("content_filtering").$type<{
    enabled: boolean;
    strictLevel: "low" | "medium" | "high";
    blockedKeywords?: string[];
    allowedDomains?: string[];
    approvedTopics?: string[];
    blockedTopics?: string[];
    maxContentRating?: "G" | "PG" | "PG-13";
  }>().default({
    enabled: true,
    strictLevel: "medium",
    blockedKeywords: [],
    approvedTopics: [],
    blockedTopics: []
  }),
  // Time Limits
  timeLimits: json("time_limits").$type<{
    dailyMinutes?: number;
    weeklyMinutes?: number;
    sessionMaxMinutes?: number;
    allowedHours?: { start: string; end: string }[];
    blackoutPeriods?: { start: string; end: string }[];
    weekendLimits?: number;
  }>().default({
    dailyMinutes: 120,
    sessionMaxMinutes: 30,
    allowedHours: [{ start: "08:00", end: "20:00" }]
  }),
  // Interaction Controls
  interactionControls: json("interaction_controls").$type<{
    requireParentApproval?: boolean;
    allowVoiceInteractions?: boolean;
    allowImageGeneration?: boolean;
    allowCodeExecution?: boolean;
    emergencyStopEnabled?: boolean;
    notifyOnSensitiveTopics?: boolean;
    autoEndOnInactivity?: number; // minutes
  }>().default({
    requireParentApproval: false,
    allowVoiceInteractions: true,
    allowImageGeneration: true,
    allowCodeExecution: false,
    emergencyStopEnabled: true,
    notifyOnSensitiveTopics: true,
    autoEndOnInactivity: 10
  }),
  // Approved Subjects
  approvedSubjects: json("approved_subjects").$type<string[]>().default([
    "Math", "Science", "Reading", "History", "Geography", "Art", "Music"
  ]),
  // Emergency Contact
  emergencyContact: json("emergency_contact").$type<{
    enabled?: boolean;
    email?: string;
    phone?: string;
    triggerKeywords?: string[];
  }>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  parentIdIdx: index("parent_controls_parent_id_idx").on(table.parentId),
  childIdIdx: index("parent_controls_child_id_idx").on(table.childId),
  uniqueParentChild: unique().on(table.parentId, table.childId),
}));

// Export types for the new tables
export type AIUsageTracking = typeof aiUsageTracking.$inferSelect;
export type InsertAIUsageTracking = typeof aiUsageTracking.$inferInsert;
export type ParentAIControls = typeof parentAIControls.$inferSelect;
export type InsertParentAIControls = typeof parentAIControls.$inferInsert;
export type AIConversation = typeof aiConversations.$inferSelect;
export type InsertAIConversation = typeof aiConversations.$inferInsert;

// AI Usage Analytics Aggregation table - Daily rollups for reporting
export const aiUsageAnalytics = pgTable("ai_usage_analytics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: varchar("child_id").references(() => children.id).notNull(),
  date: date("date").notNull(),
  
  // Aggregated metrics by model
  deepseekTokens: integer("deepseek_tokens").default(0),
  deepseekCostCents: integer("deepseek_cost_cents").default(0),
  deepseekInteractions: integer("deepseek_interactions").default(0),
  
  openaiTokens: integer("openai_tokens").default(0),
  openaiCostCents: integer("openai_cost_cents").default(0),
  openaiInteractions: integer("openai_interactions").default(0),
  
  // Aggregated by interaction type
  tutoringInteractions: integer("tutoring_interactions").default(0),
  assessmentInteractions: integer("assessment_interactions").default(0),
  voiceInteractions: integer("voice_interactions").default(0),
  chatInteractions: integer("chat_interactions").default(0),
  
  // Educational metrics
  totalSessionMinutes: integer("total_session_minutes").default(0),
  uniqueSubjectsEngaged: json("unique_subjects_engaged").$type<string[]>().default([]),
  averageEngagementScore: numeric("average_engagement_score"),
  learningObjectivesMet: integer("learning_objectives_met").default(0),
  
  // Effectiveness metrics
  misconceptionsCorrected: integer("misconceptions_corrected").default(0),
  conceptsReinforced: integer("concepts_reinforced").default(0),
  averageHelpfulness: numeric("average_helpfulness"), // 1-5 scale
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  childDateIdx: unique().on(table.childId, table.date),
  dateIdx: index("ai_usage_analytics_date_idx").on(table.date),
  childIdIdx: index("ai_usage_analytics_child_id_idx").on(table.childId),
}));

// Cost Projections table - For budget alerts and predictions
export const aiCostProjections = pgTable("ai_cost_projections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  projectionPeriod: varchar("projection_period").notNull(), // 'daily', 'weekly', 'monthly'
  
  // Current usage patterns
  currentDailyCostCents: integer("current_daily_cost_cents").default(0),
  currentWeeklyCostCents: integer("current_weekly_cost_cents").default(0),
  currentMonthlyCostCents: integer("current_monthly_cost_cents").default(0),
  
  // Projected costs based on usage trends
  projectedDailyCostCents: integer("projected_daily_cost_cents").default(0),
  projectedWeeklyCostCents: integer("projected_weekly_cost_cents").default(0),
  projectedMonthlyCostCents: integer("projected_monthly_cost_cents").default(0),
  
  // Usage trends
  trendDirection: varchar("trend_direction"), // 'increasing', 'stable', 'decreasing'
  trendPercentage: numeric("trend_percentage"), // percentage change
  
  // Budget alerts
  budgetThresholdCents: integer("budget_threshold_cents"),
  budgetAlertSent: boolean("budget_alert_sent").default(false),
  budgetAlertSentAt: timestamp("budget_alert_sent_at"),
  
  // Model usage breakdown
  modelCostBreakdown: json("model_cost_breakdown").$type<{
    deepseek: { costCents: number; percentage: number };
    openai: { costCents: number; percentage: number };
  }>(),
  
  calculatedAt: timestamp("calculated_at").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("ai_cost_projections_user_id_idx").on(table.userId),
  calculatedAtIdx: index("ai_cost_projections_calculated_at_idx").on(table.calculatedAt),
}));

// Parent Reports table - Aggregated reports for parents
export const parentAiReports = pgTable("parent_ai_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  parentId: varchar("parent_id").references(() => users.id).notNull(),
  reportPeriod: varchar("report_period").notNull(), // 'daily', 'weekly', 'monthly'
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  
  // Summary statistics
  totalInteractions: integer("total_interactions").default(0),
  totalTokensUsed: integer("total_tokens_used").default(0),
  totalCostCents: integer("total_cost_cents").default(0),
  
  // Per-child breakdown
  childrenAnalytics: json("children_analytics").$type<Array<{
    childId: string;
    childName: string;
    interactions: number;
    tokenUsage: number;
    costCents: number;
    topSubjects: string[];
    engagementScore: number;
    learningInsights: string[];
  }>>().default([]),
  
  // Educational insights
  learningHighlights: json("learning_highlights").$type<Array<{
    childId: string;
    highlight: string;
    subject: string;
    achievement: string;
  }>>().default([]),
  
  // AI interaction summaries
  conversationSummaries: json("conversation_summaries").$type<Array<{
    childId: string;
    subject: string;
    keyTopics: string[];
    misconceptionsAddressed: string[];
    strengthsIdentified: string[];
  }>>().default([]),
  
  // Cost breakdown and projections
  costByModel: json("cost_by_model").$type<Record<string, number>>(),
  costByInteractionType: json("cost_by_interaction_type").$type<Record<string, number>>(),
  projectedNextPeriodCost: integer("projected_next_period_cost"),
  
  // Report metadata
  generatedAt: timestamp("generated_at").defaultNow().notNull(),
  viewedAt: timestamp("viewed_at"),
  exportedAt: timestamp("exported_at"),
}, (table) => ({
  parentIdIdx: index("parent_ai_reports_parent_id_idx").on(table.parentId),
  reportPeriodIdx: index("parent_ai_reports_period_idx").on(table.reportPeriod),
  startDateIdx: index("parent_ai_reports_start_date_idx").on(table.startDate),
  parentPeriodIdx: unique().on(table.parentId, table.reportPeriod, table.startDate),
}));

// Educational Effectiveness Metrics table
export const educationalEffectiveness = pgTable("educational_effectiveness", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: varchar("child_id").references(() => children.id).notNull(),
  lessonId: varchar("lesson_id").references(() => lessons.id),
  assessmentId: varchar("assessment_id").references(() => assessments.id),
  
  // Interaction metrics
  aiInteractionId: varchar("ai_interaction_id").references(() => aiInteractions.id),
  interactionType: varchar("interaction_type").notNull(),
  
  // Effectiveness measurements
  preInteractionScore: numeric("pre_interaction_score"),
  postInteractionScore: numeric("post_interaction_score"),
  improvementPercentage: numeric("improvement_percentage"),
  
  // Understanding metrics
  conceptsExplained: json("concepts_explained").$type<string[]>().default([]),
  conceptsUnderstood: json("concepts_understood").$type<string[]>().default([]),
  misconceptionsIdentified: json("misconceptions_identified").$type<string[]>().default([]),
  misconceptionsCorrected: json("misconceptions_corrected").$type<string[]>().default([]),
  
  // Engagement metrics
  engagementLevel: integer("engagement_level"), // 1-10 scale
  responseTime: integer("response_time"), // seconds
  followUpQuestions: integer("follow_up_questions").default(0),
  
  // Learning outcome
  learningObjectiveMet: boolean("learning_objective_met"),
  masteryLevel: varchar("mastery_level"), // 'novice', 'developing', 'proficient', 'advanced'
  
  // AI quality metrics
  responseRelevance: integer("response_relevance"), // 1-5 scale
  responseClarity: integer("response_clarity"), // 1-5 scale
  ageAppropriateness: integer("age_appropriateness"), // 1-5 scale
  
  measuredAt: timestamp("measured_at").defaultNow().notNull(),
}, (table) => ({
  childIdIdx: index("educational_effectiveness_child_id_idx").on(table.childId),
  lessonIdIdx: index("educational_effectiveness_lesson_id_idx").on(table.lessonId),
  measuredAtIdx: index("educational_effectiveness_measured_at_idx").on(table.measuredAt),
}));

// Export types for analytics tables
export type AIUsageAnalytics = typeof aiUsageAnalytics.$inferSelect;
export type InsertAIUsageAnalytics = typeof aiUsageAnalytics.$inferInsert;
export type AICostProjections = typeof aiCostProjections.$inferSelect;
export type InsertAICostProjections = typeof aiCostProjections.$inferInsert;
export type ParentAIReports = typeof parentAiReports.$inferSelect;
export type InsertParentAIReports = typeof parentAiReports.$inferInsert;
export type EducationalEffectiveness = typeof educationalEffectiveness.$inferSelect;
export type InsertEducationalEffectiveness = typeof educationalEffectiveness.$inferInsert;

// ========================= CMS TABLES =========================
// Content Management System for AI-powered curriculum creation

// Content Templates - Reusable templates for content generation
export const contentTemplates = pgTable("content_templates", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull(),
  type: varchar("type").notNull(), // 'lesson', 'assessment', 'activity', 'explanation'
  subject: varchar("subject"),
  ageGroup: varchar("age_group"),
  countryCurriculum: varchar("country_curriculum"),
  
  // Template structure
  structure: json("structure").$type<{
    sections: Array<{
      title: string;
      prompt: string;
      required: boolean;
      maxTokens?: number;
    }>;
    variables?: Record<string, any>;
    constraints?: string[];
  }>().notNull(),
  
  // Metadata
  isActive: boolean("is_active").default(true),
  usageCount: integer("usage_count").default(0),
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  typeIdx: index("content_templates_type_idx").on(table.type),
  subjectIdx: index("content_templates_subject_idx").on(table.subject),
}));

// Content Drafts - AI-generated content pending approval
export const contentDrafts = pgTable("content_drafts", {
  id: serial("id").primaryKey(),
  type: varchar("type").notNull(), // 'lesson', 'assessment', 'activity'
  title: varchar("title").notNull(),
  subject: varchar("subject").notNull(),
  ageGroup: varchar("age_group").notNull(),
  countryCurriculum: varchar("country_curriculum").notNull(),
  
  // Content data
  content: json("content").$type<any>().notNull(),
  metadata: json("metadata").$type<{
    templateId?: number;
    generationModel: string;
    generationPrompt?: string;
    tokensUsed: number;
    costCents: number;
    generationTime: number;
    qualityScores?: {
      accuracy?: number;
      ageAppropriate?: number;
      curriculumAlignment?: number;
      engagement?: number;
    };
    validationResults?: {
      errors: string[];
      warnings: string[];
      suggestions: string[];
    };
  }>().notNull(),
  
  // Review status
  status: varchar("status").notNull().default("draft"), // 'draft', 'review', 'approved', 'rejected', 'published'
  reviewNotes: text("review_notes"),
  reviewedBy: varchar("reviewed_by").references(() => users.id),
  reviewedAt: timestamp("reviewed_at"),
  
  // Versioning
  version: integer("version").default(1),
  parentId: integer("parent_id"), // Reference to original if this is an update
  publishedLessonId: varchar("published_lesson_id").references(() => lessons.id),
  
  // Batch operation tracking
  batchId: varchar("batch_id"), // For bulk operations
  
  createdBy: varchar("created_by").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  statusIdx: index("content_drafts_status_idx").on(table.status),
  typeIdx: index("content_drafts_type_idx").on(table.type),
  subjectIdx: index("content_drafts_subject_idx").on(table.subject),
  batchIdIdx: index("content_drafts_batch_id_idx").on(table.batchId),
}));

// Approval Workflows - Track approval process for content
export const approvalWorkflows = pgTable("approval_workflows", {
  id: serial("id").primaryKey(),
  contentDraftId: integer("content_draft_id").references(() => contentDrafts.id).notNull(),
  
  // Workflow stages
  currentStage: varchar("current_stage").notNull().default("quality_check"), // 'quality_check', 'educational_review', 'final_approval'
  stages: json("stages").$type<Array<{
    stage: string;
    status: 'pending' | 'approved' | 'rejected' | 'skipped';
    reviewer?: string;
    reviewedAt?: string;
    comments?: string;
  }>>().notNull().default([]),
  
  // Quality checks
  qualityChecks: json("quality_checks").$type<{
    factAccuracy: { passed: boolean; notes?: string };
    ageAppropriate: { passed: boolean; notes?: string };
    curriculumAlignment: { passed: boolean; notes?: string };
    grammarSpelling: { passed: boolean; notes?: string };
    culturalSensitivity: { passed: boolean; notes?: string };
    educationalValue: { passed: boolean; notes?: string };
  }>(),
  
  // Priority and deadlines
  priority: varchar("priority").default("normal"), // 'low', 'normal', 'high', 'urgent'
  deadline: timestamp("deadline"),
  
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  contentDraftIdIdx: index("approval_workflows_content_draft_id_idx").on(table.contentDraftId),
  currentStageIdx: index("approval_workflows_current_stage_idx").on(table.currentStage),
  priorityIdx: index("approval_workflows_priority_idx").on(table.priority),
}));

// Content Generation Jobs - Track bulk generation operations
export const contentGenerationJobs = pgTable("content_generation_jobs", {
  id: serial("id").primaryKey(),
  batchId: varchar("batch_id").notNull().unique(),
  type: varchar("type").notNull(), // 'bulk_lessons', 'curriculum_module', 'assessment_bank'
  
  // Job configuration
  config: json("config").$type<{
    subjects?: string[];
    ageGroups?: string[];
    countries?: string[];
    count?: number;
    templateId?: number;
    localization?: boolean;
  }>().notNull(),
  
  // Progress tracking
  status: varchar("status").notNull().default("queued"), // 'queued', 'processing', 'completed', 'failed', 'cancelled'
  totalItems: integer("total_items").notNull(),
  processedItems: integer("processed_items").default(0),
  successfulItems: integer("successful_items").default(0),
  failedItems: integer("failed_items").default(0),
  
  // Cost tracking
  totalTokensUsed: integer("total_tokens_used").default(0),
  totalCostCents: integer("total_cost_cents").default(0),
  
  // Results
  results: json("results").$type<{
    generatedDraftIds?: number[];
    errors?: Array<{ item: any; error: string }>;
    summary?: string;
  }>(),
  
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  createdBy: varchar("created_by").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  batchIdIdx: index("content_generation_jobs_batch_id_idx").on(table.batchId),
  statusIdx: index("content_generation_jobs_status_idx").on(table.status),
  createdByIdx: index("content_generation_jobs_created_by_idx").on(table.createdBy),
}));

// Content Localization - Track content adaptations for different countries
export const contentLocalizations = pgTable("content_localizations", {
  id: serial("id").primaryKey(),
  sourceDraftId: integer("source_draft_id").references(() => contentDrafts.id).notNull(),
  targetCountry: varchar("target_country").notNull(),
  
  // Localized content
  localizedContent: json("localized_content").$type<any>().notNull(),
  localizationChanges: json("localization_changes").$type<{
    curriculumAdaptations?: string[];
    culturalAdaptations?: string[];
    languageVariations?: string[];
    unitConversions?: string[];
    exampleReplacements?: string[];
  }>(),
  
  status: varchar("status").notNull().default("draft"), // 'draft', 'review', 'approved', 'published'
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  sourceDraftIdIdx: index("content_localizations_source_draft_id_idx").on(table.sourceDraftId),
  targetCountryIdx: index("content_localizations_target_country_idx").on(table.targetCountry),
  statusIdx: index("content_localizations_status_idx").on(table.status),
}));

// Export CMS types
export type ContentTemplate = typeof contentTemplates.$inferSelect;
export type InsertContentTemplate = typeof contentTemplates.$inferInsert;
export type ContentDraft = typeof contentDrafts.$inferSelect;
export type InsertContentDraft = typeof contentDrafts.$inferInsert;
export type ApprovalWorkflow = typeof approvalWorkflows.$inferSelect;
export type InsertApprovalWorkflow = typeof approvalWorkflows.$inferInsert;
export type ContentGenerationJob = typeof contentGenerationJobs.$inferSelect;
export type InsertContentGenerationJob = typeof contentGenerationJobs.$inferInsert;
export type ContentLocalization = typeof contentLocalizations.$inferSelect;
export type InsertContentLocalization = typeof contentLocalizations.$inferInsert;

