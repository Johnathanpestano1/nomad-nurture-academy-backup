import { pgTable, uuid, text, integer, boolean, timestamp, date, jsonb, serial, varchar, decimal, index, primaryKey } from 'drizzle-orm/pg-core';
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';
import { sql } from 'drizzle-orm';

// Enhanced Users table (keeping existing structure)
export const users = pgTable("users", {
  id: varchar("id").primaryKey(),
  email: varchar("email").notNull(),
  name: varchar("name").notNull(),
  role: varchar("role").notNull(),
  stripeCustomerId: varchar("stripe_customer_id"),
  familyType: varchar("family_type"),
  subscriptionStatus: varchar("subscription_status"),
  billingInfo: jsonb("billing_info"),
  currentLocation: jsonb("current_location"), // city, country, lat/lon
  travelPlans: jsonb("travel_plans"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});

// Enhanced Children table with worldschooling features
export const children = pgTable("children", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()::text`),
  parentId: varchar("parent_id").references(() => users.id),
  name: varchar("name").notNull(),
  birthDate: date("birth_date"),
  age: integer("age").notNull(), // Critical for age-appropriate content
  gender: varchar("gender"), // Gender identity for personalized content and pronouns
  gradeLevel: varchar("grade_level"),
  grade: varchar("grade"), // Legacy field compatibility
  preferredCurriculum: text("preferred_curriculum"), // 'AU'|'UK'|'US' curriculum framework
  electives: jsonb("electives").default('[]'), // Array of selected elective subjects for paid users
  learningPreferences: jsonb("learning_preferences").default('{}'), // Enhanced with attentionSpan, difficultyPreference, sessionLength, timeOfDay, screenTimeLimit, offlineActivities
  interests: jsonb("interests").default('[]'), // Array of child's interests for personalization
  learningStyle: varchar("learning_style"), // Visual, Auditory, Kinesthetic, etc.
  avatarUrl: varchar("avatar_url"), // Profile avatar image URL
  homeCountry: varchar("home_country").default('US'),
  currentLocation: jsonb("current_location").default('{"country": "US"}'), // Current location for worldschooling
  locationHistory: jsonb("location_history"), // History of visited locations
  culturalInterests: jsonb("cultural_interests"), // Cultural topics of interest
  languagePreferences: jsonb("language_preferences"), // Language learning preferences
  aiPreferences: jsonb("ai_preferences").default('{}'), // Enhanced with companion settings and voice preferences
  screenTimeLimit: integer("screen_time_limit"), // Daily screen time limit in minutes
  wellbeingSettings: jsonb("wellbeing_settings"), // Wellbeing and parental control settings
  archived: boolean("archived").default(false), // Mark child as archived
  archivedAt: timestamp("archived_at"), // When child was archived
  // NEW PERSONALIZATION FIELDS
  primaryLanguage: varchar("primary_language"), // Child's primary language
  learningGoals: text("learning_goals"), // Parent-set learning goals for the child
  weeklyGoal: text("weekly_goal"), // Weekly learning objectives
  learningNeeds: jsonb("learning_needs").default('{}'), // hasSpecialNeeds, specialNeeds[], accommodations, accessibilityRequirements
  familyContext: jsonb("family_context").default('{}'), // siblingsCount, travelFrequency, parentSupervision, languagesSpoken[]
  assessmentPreferences: jsonb("assessment_preferences").default('{}'), // progressTracking, celebrationStyle, feedbackPreference
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Enhanced Activities table with location and age-specific features
export const worldschoolingActivities = pgTable("worldschooling_activities", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  age: integer("age").notNull(), // Specific age 2-12, not bands
  subject: text("subject").notNull(),
  curriculum: text("curriculum"), // AU/UK/US
  standards: jsonb("standards"), // Mapped curriculum standards
  destination: text("destination"), // e.g. "Thailand", "Portugal"
  locationAdaptations: jsonb("location_adaptations"),
  materials: jsonb("materials"),
  stepByStep: jsonb("step_by_step"),
  isOfflineCapable: boolean("is_offline_capable").default(true),
  screenFreeAlternative: jsonb("screen_free_alternative"),
  gamification: jsonb("gamification"),
  duration: integer("duration"), // minutes
  difficulty: integer("difficulty"), // 1-5
  extensions: jsonb("extensions"),
  culturalContext: jsonb("cultural_context"),
  localResources: jsonb("local_resources"),
  week: integer("week"), // 1-52 for yearly curriculum
  createdAt: timestamp("created_at").defaultNow()
});

// Activity Completions with evidence collection
export const activityCompletions = pgTable("activity_completions", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  activityId: uuid("activity_id").references(() => worldschoolingActivities.id),
  completedAt: timestamp("completed_at").defaultNow(),
  evidence: jsonb("evidence"), // photos, recordings, creations
  parentReflection: text("parent_reflection"),
  childReflection: text("child_reflection"),
  points: integer("points").default(0),
  badges: jsonb("badges"),
  location: jsonb("location"),
  isOffline: boolean("is_offline").default(false),
  timeSpent: integer("time_spent"),
  engagementLevel: text("engagement_level"),
  culturalConnections: jsonb("cultural_connections"),
  mode: text("mode") // 'digital' or 'screen-free'
});

// Achievement Templates (what achievements are available)
export const achievements = pgTable("achievements", {
  id: varchar("id").primaryKey(),
  name: varchar("name"),
  title: varchar("title").notNull(),
  description: text("description"),
  ageBand: varchar("age_band").notNull(),
  category: varchar("category").notNull(),
  requirements: jsonb("requirements"),
  badgeDesign: jsonb("badge_design"),
  celebrationMessage: text("celebration_message"),
  metadata: jsonb("metadata"),
  iconUrl: varchar("icon_url"),
  rewardStars: integer("reward_stars").default(0),
  badgeUrl: varchar("badge_url"),
  criteria: jsonb("criteria"),
  xpReward: integer("xp_reward").default(0),
  createdAt: timestamp("created_at").defaultNow()
});

// Child Achievements (earned by specific children) 
export const childAchievements = pgTable("child_achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()::text`),
  childId: varchar("child_id").references(() => children.id),
  achievementId: varchar("achievement_id").references(() => achievements.id),
  earnedAt: timestamp("earned_at").defaultNow()
});

// Progress tracking with gamification
export const progress = pgTable("progress", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  date: date("date").defaultNow(),
  totalPoints: integer("total_points").default(0),
  badges: jsonb("badges"),
  currentStreak: integer("current_streak").default(0),
  longestStreak: integer("longest_streak").default(0),
  weekActivities: jsonb("week_activities"),
  screenFreeTime: integer("screen_free_time").default(0),
  culturalExplorations: jsonb("cultural_explorations"),
  destinationProgress: jsonb("destination_progress")
});

// Offline Content Packs for worldschooling
export const offlineContentPacks = pgTable("offline_content_packs", {
  id: uuid("id").defaultRandom().primaryKey(),
  packId: varchar("pack_id", { length: 100 }).unique().notNull(),
  packName: varchar("pack_name", { length: 200 }).notNull(),
  ageGroup: varchar("age_group", { length: 10 }).notNull(),
  subjectFocus: varchar("subject_focus", { length: 50 }),
  destination: text("destination"),
  weekRange: varchar("week_range", { length: 20 }),
  totalActivities: integer("total_activities").notNull(),
  estimatedSizeMb: integer("estimated_size_mb").notNull(),
  downloadPriority: integer("download_priority").default(3),
  requiredMaterials: jsonb("required_materials"),
  culturalThemes: jsonb("cultural_themes"),
  offlinePercentage: integer("offline_percentage").default(100),
  includedActivities: jsonb("included_activities").notNull(),
  multimediaFiles: jsonb("multimedia_files").default([]),
  dependencyPacks: jsonb("dependency_packs").default([]),
  downloadCount: integer("download_count").default(0),
  averageRating: decimal("average_rating", { precision: 3, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Track downloaded packs per child
export const childOfflinePacks = pgTable("child_offline_packs", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  packId: uuid("pack_id").references(() => offlineContentPacks.id),
  downloadStatus: text("download_status").default('available'),
  downloadedAt: timestamp("downloaded_at"),
  lastUsedAt: timestamp("last_used_at"),
  expiresAt: timestamp("expires_at"),
  activitiesCompleted: integer("activities_completed").default(0),
  timeSpentMinutes: integer("time_spent_minutes").default(0),
  offlineUsagePercent: integer("offline_usage_percent").default(0),
  localStoragePath: text("local_storage_path"),
  actualSizeMb: integer("actual_size_mb"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Location-based learning opportunities
export const destinationActivities = pgTable("destination_activities", {
  id: uuid("id").defaultRandom().primaryKey(),
  destination: text("destination").notNull(),
  activityType: text("activity_type"), // cultural, nature, historical
  title: text("title").notNull(),
  description: text("description"),
  ageGroups: jsonb("age_groups"), // Which ages this applies to
  localMaterials: jsonb("local_materials"),
  culturalSignificance: text("cultural_significance"),
  languageOpportunities: jsonb("language_opportunities"),
  costLevel: text("cost_level"), // free, low, medium, high
  duration: integer("duration"),
  bestTimeOfYear: jsonb("best_time_of_year"),
  safetyConsiderations: jsonb("safety_considerations"),
  coordinates: jsonb("coordinates"),
  createdAt: timestamp("created_at").defaultNow()
});

// Screen-free activity library
export const screenFreeActivities = pgTable("screen_free_activities", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  age: integer("age").notNull(),
  subject: text("subject"),
  materials: jsonb("materials"),
  instructions: jsonb("instructions"),
  duration: integer("duration"),
  destination: text("destination"),
  indoorOutdoor: text("indoor_outdoor"), // indoor, outdoor, both
  groupSize: text("group_size"), // individual, pair, group
  learningOutcomes: jsonb("learning_outcomes"),
  extensionActivities: jsonb("extension_activities"),
  documentation: jsonb("documentation"), // How to record/evidence
  createdAt: timestamp("created_at").defaultNow()
});

// Evidence and documentation
export const evidenceCollection = pgTable("evidence_collection", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  activityId: uuid("activity_id").references(() => worldschoolingActivities.id),
  type: text("type"), // photo, video, audio, text, creation
  filePath: text("file_path"),
  metadata: jsonb("metadata"),
  description: text("description"),
  location: jsonb("location"),
  timestamp: timestamp("timestamp").defaultNow(),
  isPrivate: boolean("is_private").default(true),
  parentApproved: boolean("parent_approved").default(false),
  culturalContext: text("cultural_context")
});

// Subject enum for consistent curriculum organization
export const SubjectEnum = z.enum(['Math', 'Reading', 'Science', 'SocialStudies', 'Arts', 'ElectiveClimate', 'ElectiveNutrition', 'ElectiveFinance']);
export type Subject = z.infer<typeof SubjectEnum>;

// Keep existing curriculum tables for compatibility with new age field
export const curriculum_weeks = pgTable("curriculum_weeks", {
  id: uuid("id").defaultRandom().primaryKey(),
  age_group: varchar("age_group", { length: 10 }).notNull(),
  age: integer("age").notNull(), // New field for specific age targeting
  week_number: integer("week_number").notNull(),
  subject: varchar("subject", { length: 50 }).notNull(),
  theme: varchar("theme", { length: 200 }).notNull(),
  learning_objectives: jsonb("learning_objectives").notNull().default('[]'),
  country_standards: jsonb("country_standards").notNull().default('{}'),
  is_offline_ready: boolean("is_offline_ready").default(true),
  content_pack_size_bytes: integer("content_pack_size_bytes").default(0),
  pack_priority: integer("pack_priority").default(1),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow()
});

export const daily_activities = pgTable("daily_activities", {
  id: uuid("id").defaultRandom().primaryKey(),
  week_id: uuid("week_id").references(() => curriculum_weeks.id, { onDelete: 'cascade' }),
  day_number: integer("day_number").notNull(),
  activity_title: varchar("activity_title", { length: 200 }).notNull(),
  activity_description: text("activity_description").notNull(),
  materials_needed: jsonb("materials_needed").notNull().default('[]'),
  step_by_step_instructions: jsonb("step_by_step_instructions").notNull().default('[]'),
  learning_objectives: jsonb("learning_objectives").notNull().default('[]'),
  assessment_criteria: text("assessment_criteria"),
  success_indicators: jsonb("success_indicators").notNull().default('[]'),
  estimated_time_minutes: integer("estimated_time_minutes").notNull().default(30),
  difficulty_level: integer("difficulty_level").default(2),
  requires_adult_supervision: boolean("requires_adult_supervision").default(false),
  offline_pack_id: varchar("offline_pack_id", { length: 100 }),
  is_offline_capable: boolean("is_offline_capable").default(true),
  multimedia_assets: jsonb("multimedia_assets").default('[]'),
  completion_points: integer("completion_points").default(10),
  bonus_challenges: jsonb("bonus_challenges").default('[]'),
  location_types: jsonb("location_types").default('[]'),
  cultural_adaptations: jsonb("cultural_adaptations").default('{}'),
  created_at: timestamp("created_at").defaultNow()
});

export const child_progress = pgTable("child_progress", {
  id: uuid("id").defaultRandom().primaryKey(),
  child_id: varchar("child_id").references(() => users.id, { onDelete: 'cascade' }),
  activity_id: uuid("activity_id").references(() => daily_activities.id, { onDelete: 'cascade' }),
  started_at: timestamp("started_at").defaultNow(),
  completed_at: timestamp("completed_at"),
  completion_status: varchar("completion_status", { length: 20 }).default('not_started'),
  child_rating: integer("child_rating"),
  parent_rating: integer("parent_rating"),
  time_spent_minutes: integer("time_spent_minutes"),
  engagement_level: varchar("engagement_level", { length: 20 }),
  completion_evidence: jsonb("completion_evidence").default('{}'),
  child_reflection: text("child_reflection"),
  parent_notes: text("parent_notes"),
  challenges_encountered: jsonb("challenges_encountered").default('[]'),
  points_earned: integer("points_earned").default(0),
  badges_unlocked: jsonb("badges_unlocked").default('[]'),
  sync_status: varchar("sync_status", { length: 20 }).default('pending'),
  last_sync_attempt: timestamp("last_sync_attempt"),
  offline_data: jsonb("offline_data"),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow()
});

export const child_statistics = pgTable("child_statistics", {
  id: uuid("id").defaultRandom().primaryKey(),
  child_id: varchar("child_id").references(() => users.id, { onDelete: 'cascade' }).unique(),
  total_activities_completed: integer("total_activities_completed").default(0),
  activities_this_week: integer("activities_this_week").default(0),
  activities_this_month: integer("activities_this_month").default(0),
  current_learning_streak: integer("current_learning_streak").default(0),
  longest_learning_streak: integer("longest_learning_streak").default(0),
  last_activity_date: date("last_activity_date"),
  streak_freeze_days_available: integer("streak_freeze_days_available").default(3),
  favorite_subject: varchar("favorite_subject", { length: 50 }),
  subject_distribution: jsonb("subject_distribution").default('{}'),
  difficulty_preference: integer("difficulty_preference").default(2),
  average_session_time_minutes: integer("average_session_time_minutes").default(30),
  preferred_time_of_day: varchar("preferred_time_of_day", { length: 20 }),
  completion_rate_percentage: integer("completion_rate_percentage").default(0),
  total_points_earned: integer("total_points_earned").default(0),
  current_level: integer("current_level").default(1),
  badges_earned: integer("badges_earned").default(0),
  achievements_unlocked: jsonb("achievements_unlocked").default('[]'),
  learning_velocity_score: decimal("learning_velocity_score", { precision: 3, scale: 2 }).default('0'),
  engagement_trend: varchar("engagement_trend", { length: 20 }).default('stable'),
  areas_of_strength: jsonb("areas_of_strength").default('[]'),
  areas_needing_support: jsonb("areas_needing_support").default('[]'),
  family_involvement_level: varchar("family_involvement_level", { length: 20 }).default('medium'),
  parent_satisfaction_rating: decimal("parent_satisfaction_rating", { precision: 3, scale: 2 }),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow()
});

// Types for TypeScript
// Child profile enums and types
export const CurriculumFrameworkEnum = z.enum(['AU', 'UK', 'US']);
export const LearningStyleEnum = z.enum(['Visual', 'Auditory', 'Kinesthetic', 'Mixed']);
export const ElectiveSubjectEnum = z.enum(['Climate', 'Nutrition', 'Finance', 'Coding', 'Art', 'Music']);

// Child schema validation
export const insertChildSchema = createInsertSchema(children, {
  age: z.number().int().min(2).max(18),
  preferredCurriculum: CurriculumFrameworkEnum.optional(),
  electives: z.array(ElectiveSubjectEnum).optional(),
  interests: z.array(z.string()).optional(),
  learningStyle: LearningStyleEnum.optional(),
  currentLocation: z.string().min(1).optional(),
  aiPreferences: z.object({
    companionName: z.string().optional(),
    voiceType: z.enum(['child', 'adult', 'neutral']).optional(),
    interactionLevel: z.enum(['minimal', 'moderate', 'high']).optional(),
    enableVoiceInteraction: z.boolean().optional()
  }).optional()
}).omit({ id: true, createdAt: true, updatedAt: true });

export const selectChildSchema = createInsertSchema(children);

// TypeScript types
export type Child = typeof children.$inferSelect;
export type InsertChild = z.infer<typeof insertChildSchema>;
export type CurriculumFramework = z.infer<typeof CurriculumFrameworkEnum>;
export type LearningStyle = z.infer<typeof LearningStyleEnum>;
export type ElectiveSubject = z.infer<typeof ElectiveSubjectEnum>;
export type WorldschoolingActivity = typeof worldschoolingActivities.$inferSelect;
export type InsertWorldschoolingActivity = typeof worldschoolingActivities.$inferInsert;
export type Progress = typeof progress.$inferSelect;
export type Achievement = typeof achievements.$inferSelect;
export type ChildAchievement = typeof childAchievements.$inferSelect;
export type InsertChildAchievement = typeof childAchievements.$inferInsert;
export type OfflineContentPack = typeof offlineContentPacks.$inferSelect;
export type ScreenFreeActivity = typeof screenFreeActivities.$inferSelect;
export type Evidence = typeof evidenceCollection.$inferSelect;
export type LearningUpload = typeof learningUploads.$inferSelect;
export type InsertLearningUpload = typeof learningUploads.$inferInsert;
export type AiLearningAnalysis = typeof aiLearningAnalysis.$inferSelect;
export type InsertAiLearningAnalysis = typeof aiLearningAnalysis.$inferInsert;
export type PortfolioEntry = typeof portfolioEntries.$inferSelect;
export type InsertPortfolioEntry = typeof portfolioEntries.$inferInsert;

// Constants for worldschooling
export const worldschoolingDestinations = [
  'Thailand', 'Portugal', 'Mexico', 'Indonesia/Bali', 'Spain',
  'Costa Rica', 'Colombia', 'Malaysia', 'Greece', 'Japan'
] as const;

export const curriculumStandards = ['AU', 'UK', 'US'] as const;
export const subjects = ['Math', 'Literacy', 'Science', 'Geography', 'Arts', 'Physical'] as const;
export const ageRange = Array.from({length: 11}, (_, i) => i + 2); // Ages 2-12

// Validation schemas
export const curriculumStandardsSchema = z.object({
  AU: z.array(z.string()).optional(),
  UK: z.array(z.string()).optional(),
  US: z.array(z.string()).optional()
});

export const locationAdaptationSchema = z.record(z.object({
  materials: z.array(z.string()),
  activityExtension: z.string().optional(),
  culturalNotes: z.string().optional(),
  localResources: z.array(z.string()).optional()
}));

export const gamificationSchema = z.object({
  type: z.enum(['celebration', 'badge', 'streak', 'quest']),
  points: z.number(),
  requirements: z.array(z.string()),
  rewards: z.array(z.string())
});

export const evidenceSchema = z.object({
  type: z.enum(['photo', 'video', 'audio', 'text', 'creation']),
  url: z.string().optional(),
  description: z.string(),
  timestamp: z.string(),
  location: z.object({
    country: z.string(),
    city: z.string(),
    coordinates: z.object({
      lat: z.number(),
      lng: z.number()
    }).optional()
  }).optional()
});


// AI Usage tracking for monitoring and limits
export const aiUsage = pgTable("ai_usage", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  sessionId: varchar("session_id", { length: 100 }),
  interactionType: varchar("interaction_type", { length: 50 }), // 'chat', 'assessment', 'tutor'
  model: varchar("model", { length: 50 }), // 'gpt-4o', 'deepseek', etc
  promptTokens: integer("prompt_tokens"),
  completionTokens: integer("completion_tokens"),
  totalTokens: integer("total_tokens"),
  cost: decimal("cost", { precision: 10, scale: 6 }), // in USD
  timestamp: timestamp("timestamp").defaultNow(),
  metadata: jsonb("metadata") // Additional context
});

// ===== MASTERY ENGINE TABLES =====
// Core learning concepts across all subjects and ages
export const concepts = pgTable("concepts", {
  id: uuid("id").defaultRandom().primaryKey(),
  subject: varchar("subject", { length: 50 }).notNull(), // Math, Reading, Science, etc.
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  ageMin: integer("age_min").notNull(), // Minimum age for this concept
  ageMax: integer("age_max").notNull(), // Maximum age for this concept
  prerequisites: jsonb("prerequisites").default([]), // Array of concept IDs that must be mastered first
  difficultyBand: integer("difficulty_band").notNull(), // 1-5 overall difficulty level
  isCore: boolean("is_core").default(true), // Core vs elective concept
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Maps activities to the concepts they teach/practice with weights
export const activityConcepts = pgTable("activity_concepts", {
  id: uuid("id").defaultRandom().primaryKey(),
  activityId: uuid("activity_id").references(() => daily_activities.id, { onDelete: 'cascade' }),
  conceptId: uuid("concept_id").references(() => concepts.id, { onDelete: 'cascade' }),
  weight: decimal("weight", { precision: 3, scale: 2 }).notNull(), // 0.0-1.0 how much this activity practices this concept
  baseDifficulty: integer("base_difficulty").notNull(), // 1-5 difficulty of this concept in this activity
  isPrimary: boolean("is_primary").default(false), // Is this the main concept for this activity?
  createdAt: timestamp("created_at").defaultNow()
});

// Tracks individual child mastery for each concept using BKT/EMA hybrid
export const childMastery = pgTable("child_mastery", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id, { onDelete: 'cascade' }),
  conceptId: uuid("concept_id").references(() => concepts.id, { onDelete: 'cascade' }),
  score: decimal("score", { precision: 5, scale: 4 }).notNull().default('0.0000'), // 0.0-1.0 mastery probability
  stability: decimal("stability", { precision: 5, scale: 4 }).notNull().default('0.0000'), // 0.0-1.0 confidence in score
  lastPracticedAt: timestamp("last_practiced_at"),
  dueAt: timestamp("due_at"), // When this concept should be reviewed (spaced repetition)
  streak: integer("streak").default(0), // Current correct streak
  totalExposures: integer("total_exposures").default(0), // Total times practiced
  correctExposures: integer("correct_exposures").default(0), // Total correct attempts
  averageTimeSpent: integer("average_time_spent").default(0), // Average time in seconds
  lastDifficulty: integer("last_difficulty").default(1), // Last difficulty level attempted
  forgettingRate: decimal("forgetting_rate", { precision: 5, scale: 4 }).default('0.3000'), // Individual forgetting curve rate
  optimalInterval: integer("optimal_interval").default(1), // Days until next review (SM-2 like)
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => [
  index("IDX_child_mastery_child_concept").on(table.childId, table.conceptId),
  index("IDX_child_mastery_child_id").on(table.childId),
  index("IDX_child_mastery_due_at").on(table.dueAt)
]);

// Detailed performance log for each activity completion
export const performanceLog = pgTable("performance_log", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id, { onDelete: 'cascade' }),
  activityId: uuid("activity_id").references(() => daily_activities.id, { onDelete: 'cascade' }),
  conceptIds: jsonb("concept_ids").notNull(), // Array of concept IDs practiced in this session
  startedAt: timestamp("started_at").notNull(),
  completedAt: timestamp("completed_at"),
  timeSpent: integer("time_spent"), // Total time in seconds
  errorRate: decimal("error_rate", { precision: 3, scale: 2 }).default('0.00'), // 0.0-1.0 percentage of errors
  hintsUsed: integer("hints_used").default(0),
  retryCount: integer("retry_count").default(0),
  engagementLevel: varchar("engagement_level", { length: 20 }).default('medium'), // low, medium, high
  mode: varchar("mode", { length: 20 }).default('digital'), // digital, screen-free
  adaptedDifficulty: integer("adapted_difficulty"), // 1-5 the difficulty level used
  completionQuality: decimal("completion_quality", { precision: 3, scale: 2 }).default('1.00'), // 0.0-1.0 quality score
  emotionalState: varchar("emotional_state", { length: 20 }), // happy, frustrated, focused, etc.
  parentRating: integer("parent_rating"), // 1-5 parent assessment
  aiAnalysisId: uuid("ai_analysis_id"), // Link to AI assessment if available
  metadata: jsonb("metadata").default('{}'), // Additional contextual data
  createdAt: timestamp("created_at").defaultNow()
}, (table) => [
  index("IDX_performance_log_child_completed").on(table.childId, table.completedAt),
  index("IDX_performance_log_child_id").on(table.childId),
  index("IDX_performance_log_activity_id").on(table.activityId)
]);

// Personalized learning recommendations for each child
export const recommendations = pgTable("recommendations", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id, { onDelete: 'cascade' }),
  recommendationType: varchar("recommendation_type", { length: 30 }).notNull(), // 'next_activity', 'review', 'challenge', 'remediation'
  items: jsonb("items").notNull(), // Array of {activityId?, weekId?, conceptId?, reason, priority, expiresAt}
  reasoning: text("reasoning"), // Human-readable explanation
  algorithmVersion: varchar("algorithm_version", { length: 20 }).default('v1.0'),
  priority: integer("priority").default(5), // 1-10 priority score
  isActive: boolean("is_active").default(true),
  generatedAt: timestamp("generated_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
  lastShownAt: timestamp("last_shown_at"),
  clickCount: integer("click_count").default(0),
  metadata: jsonb("metadata").default('{}'),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => [
  index("IDX_recommendations_child_active").on(table.childId, table.isActive),
  index("IDX_recommendations_child_expires").on(table.childId, table.expiresAt),
  index("IDX_recommendations_generated_at").on(table.generatedAt)
]);

// Sessions table for auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Additional auth-related tables if needed
export const accounts = pgTable("accounts", {
  userId: varchar("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: varchar("type").notNull(),
  provider: varchar("provider").notNull(),
  providerAccountId: varchar("providerAccountId").notNull(),
  refresh_token: text("refresh_token"),
  access_token: text("access_token"),
  expires_at: integer("expires_at"),
  token_type: varchar("token_type"),
  scope: varchar("scope"),
  id_token: text("id_token"),
  session_state: varchar("session_state"),
}, (account) => ({
  compoundKey: primaryKey({ columns: [account.provider, account.providerAccountId] })
}));

export const verificationTokens = pgTable("verificationToken", {
  identifier: varchar("identifier").notNull(),
  token: varchar("token").notNull(),
  expires: timestamp("expires").notNull(),
}, (vt) => ({
  compoundKey: primaryKey({ columns: [vt.identifier, vt.token] })
}));

// Parental consent tracking
export const parentalConsent = pgTable("parental_consent", {
  id: uuid("id").defaultRandom().primaryKey(),
  familyId: varchar("family_id").notNull(),
  childId: varchar("child_id").references(() => children.id),
  consentType: varchar("consent_type").notNull(), // 'voiceInteraction', 'dataProcessing', 'safetyMonitoring'
  granted: boolean("granted").notNull(),
  grantedAt: timestamp("granted_at"),
  expiresAt: timestamp("expires_at"),
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Notifications system
export const notifications = pgTable("notifications", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  childId: varchar("child_id").references(() => children.id),
  type: varchar("type").notNull(), // 'achievement', 'reminder', 'system'
  title: varchar("title").notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  priority: varchar("priority").default('normal'), // 'low', 'normal', 'high'
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Subscription and billing tables
export const pricingPlans = pgTable("pricing_plans", {
  id: varchar("id").primaryKey(), // 'explorer', 'global_citizen'
  name: varchar("name").notNull(),
  description: text("description"),
  priceMonthly: decimal("price_monthly", { precision: 10, scale: 2 }),
  priceYearly: decimal("price_yearly", { precision: 10, scale: 2 }),
  features: jsonb("features"), // Array of feature names
  limits: jsonb("limits"), // Token limits, request limits, etc.
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const userSubscriptions = pgTable("user_subscriptions", {
  id: varchar("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  planId: varchar("plan_id").references(() => pricingPlans.id),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  stripeCustomerId: varchar("stripe_customer_id"),
  status: varchar("status").notNull(), // 'active', 'canceled', 'past_due'
  trialEndsAt: timestamp("trial_ends_at"),
  billingPeriod: varchar("billing_period"),
  childrenCount: integer("children_count"),
  baseAmountUsd: decimal("base_amount_usd", { precision: 10, scale: 2 }).notNull(),
  siblingDiscountPercent: decimal("sibling_discount_percent", { precision: 5, scale: 2 }),
  termDiscountPercent: decimal("term_discount_percent", { precision: 5, scale: 2 }),
  finalAmountUsd: decimal("final_amount_usd", { precision: 10, scale: 2 }).notNull(),
  effectiveMonthlyRate: decimal("effective_monthly_rate", { precision: 10, scale: 2 }),
  tokensUsedToday: integer("tokens_used_today"),
  requestsUsedToday: integer("requests_used_today"),
  lastUsageReset: timestamp("last_usage_reset"),
  currentPeriodStart: timestamp("current_period_start").notNull(),
  currentPeriodEnd: timestamp("current_period_end").notNull(),
  cancelAtPeriodEnd: boolean("cancel_at_period_end"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});

export const billingTransactions = pgTable("billing_transactions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  subscriptionId: varchar("subscription_id").references(() => userSubscriptions.id),
  stripePaymentIntentId: varchar("stripe_payment_intent_id"),
  amount: decimal("amount", { precision: 10, scale: 2 }),
  currency: varchar("currency", { length: 3 }).default('USD'),
  status: varchar("status").notNull(), // 'succeeded', 'failed', 'pending'
  description: text("description"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow()
});

// Parental policies and controls
export const parentalPolicies = pgTable("parental_policies", {
  id: uuid("id").defaultRandom().primaryKey(),
  familyId: varchar("family_id").notNull(),
  childId: varchar("child_id").references(() => children.id),
  policyType: varchar("policy_type").notNull(), // 'screen_time', 'content_filter', 'ai_interaction'
  settings: jsonb("settings").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Learning Uploads for offline-to-online integration
export const learningUploads = pgTable("learning_uploads", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  destination: varchar("destination").notNull(),
  activityNumber: integer("activity_number").notNull(),
  activityTitle: varchar("activity_title"),
  uploadedFiles: jsonb("uploaded_files").notNull(), // Array of file info
  description: text("description"),
  voiceNoteUrl: varchar("voice_note_url"),
  location: jsonb("location"), // Where they did the activity
  uploadedAt: timestamp("uploaded_at").defaultNow(),
  processingStatus: varchar("processing_status").default('pending'), // pending, processing, completed, failed
  aiAnalysisId: uuid("ai_analysis_id"),
  parentNotes: text("parent_notes"),
  childReflection: text("child_reflection"),
  isAddedToPortfolio: boolean("is_added_to_portfolio").default(false),
  portfolioAddedAt: timestamp("portfolio_added_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// AI Analysis of learning uploads
export const aiLearningAnalysis = pgTable("ai_learning_analysis", {
  id: uuid("id").defaultRandom().primaryKey(),
  uploadId: uuid("upload_id").references(() => learningUploads.id),
  childId: varchar("child_id").references(() => children.id),
  analysisStatus: varchar("analysis_status").default('pending'), // pending, processing, completed, failed
  skillAssessment: jsonb("skill_assessment"), // Skills demonstrated and level
  learningQuality: integer("learning_quality"), // 1-5 rating
  culturalEngagement: integer("cultural_engagement"), // 1-5 rating
  creativityScore: integer("creativity_score"), // 1-5 rating
  effortLevel: integer("effort_level"), // 1-5 rating
  feedback: text("feedback"), // AI-generated feedback for parents
  childEncouragement: text("child_encouragement"), // Age-appropriate encouragement for child
  nextSteps: jsonb("next_steps"), // Recommended follow-up activities
  skillProgression: jsonb("skill_progression"), // What skills to work on next
  portfolioRecommendation: boolean("portfolio_recommendation").default(false),
  recommendationReason: text("recommendation_reason"),
  analysisMetadata: jsonb("analysis_metadata"), // AI model used, confidence scores, etc.
  processingTimeMs: integer("processing_time_ms"),
  tokensUsed: integer("tokens_used"),
  analysisDate: timestamp("analysis_date").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Portfolio entries combining offline and online learning
export const portfolioEntries = pgTable("portfolio_entries", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  title: varchar("title").notNull(),
  description: text("description"),
  entryType: varchar("entry_type").notNull(), // 'offline_upload', 'online_activity', 'mixed'
  uploadId: uuid("upload_id").references(() => learningUploads.id),
  activityId: uuid("activity_id").references(() => worldschoolingActivities.id),
  featuredMedia: jsonb("featured_media"), // Primary image/video to display
  allMedia: jsonb("all_media"), // All associated files
  skillsShown: jsonb("skills_shown"), // Skills demonstrated
  learningReflection: text("learning_reflection"),
  parentReflection: text("parent_reflection"),
  culturalContext: text("cultural_context"),
  location: jsonb("location"),
  dateOfLearning: date("date_of_learning"),
  aiQualityScore: integer("ai_quality_score"), // 1-100 based on AI analysis
  isPubliclyViewable: boolean("is_publicly_viewable").default(false),
  isHighlight: boolean("is_highlight").default(false),
  tags: jsonb("tags"), // Searchable tags
  addedToPortfolioAt: timestamp("added_to_portfolio_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Additional missing tables
export const childProfiles = pgTable("child_profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  name: varchar("name").notNull(),
  age: integer("age").notNull(),
  grade: varchar("grade"),
  interests: jsonb("interests"),
  learningStyle: varchar("learning_style"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const activities = pgTable("activities", {
  id: varchar("id").notNull().primaryKey(),
  module_id: varchar("module_id"),
  title: varchar("title").notNull(),
  description: text("description"),
  slug: varchar("slug"),
  kind: varchar("kind"),
  type: varchar("type"),
  content: jsonb("content"),
  age_band: varchar("age_band"),
  subject: varchar("subject"),
  difficulty: integer("difficulty"),
  duration: integer("duration"),
  duration_min: integer("duration_min"),
  learning_objectives: jsonb("learning_objectives"),
  standards_tags: jsonb("standards_tags"),
  cultural_tags: jsonb("cultural_tags"),
  offline_pack: boolean("offline_pack"),
  version: varchar("version"),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow()
});

export const activityProgress = pgTable("activity_progress", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  activityId: uuid("activity_id").references(() => activities.id),
  status: varchar("status").notNull(),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  progress: jsonb("progress"),
  createdAt: timestamp("created_at").defaultNow()
});


export const curriculumModules = pgTable("curriculum_modules", {
  id: varchar("id").notNull().primaryKey(),
  title: varchar("title").notNull(),
  summary: text("summary"),
  age_band: varchar("age_band"),
  subject: varchar("subject"),
  difficulty: integer("difficulty"),
  learning_objectives: jsonb("learning_objectives"),
  standards_tags: jsonb("standards_tags"),
  cultural_tags: jsonb("cultural_tags"),
  offline_pack: boolean("offline_pack"),
  version: varchar("version"),
  content: jsonb("content"),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow()
});

export const assessments = pgTable("assessments", {
  id: varchar("id").notNull().primaryKey(),
  title: varchar("title").notNull(),
  description: text("description"),
  type: varchar("type").notNull(),
  age_band: varchar("age_band").notNull(),
  domain: varchar("domain").notNull(),
  subject: varchar("subject"),
  curriculum: varchar("curriculum"),
  difficulty: varchar("difficulty"),
  questions: jsonb("questions"),
  items: jsonb("items"),
  adaptive_branching: jsonb("adaptive_branching"),
  scoring_rubric: jsonb("scoring_rubric"),
  result: jsonb("result"),
  recommended_path: jsonb("recommended_path"),
  max_score: integer("max_score"),
  time_limit: integer("time_limit"),
  passing_score: integer("passing_score"),
  metadata: jsonb("metadata"),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow()
});

export const assessmentAttempts = pgTable("assessment_attempts", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  assessmentId: uuid("assessment_id").references(() => assessments.id),
  responses: jsonb("responses"),
  score: decimal("score", { precision: 5, scale: 2 }),
  feedback: text("feedback"),
  completedAt: timestamp("completed_at").defaultNow()
});

export const portfolios = pgTable("portfolios", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  title: varchar("title").notNull(),
  description: text("description"),
  items: jsonb("items"),
  isPublic: boolean("is_public").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});


export const standardsMaps = pgTable("standards_maps", {
  id: uuid("id").defaultRandom().primaryKey(),
  country: varchar("country").notNull(),
  grade: varchar("grade"),
  subject: varchar("subject"),
  standardCode: varchar("standard_code"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow()
});

export const lessons = pgTable("lessons", {
  id: uuid("id").defaultRandom().primaryKey(),
  moduleId: uuid("module_id").references(() => curriculumModules.id),
  title: varchar("title").notNull(),
  content: text("content"),
  objectives: jsonb("objectives"),
  resources: jsonb("resources"),
  duration: integer("duration"),
  order: integer("order"),
  createdAt: timestamp("created_at").defaultNow()
});

export const lessonProgress = pgTable("lesson_progress", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  lessonId: uuid("lesson_id").references(() => lessons.id),
  status: varchar("status").notNull(),
  progress: decimal("progress", { precision: 3, scale: 2 }),
  timeSpent: integer("time_spent"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow()
});

export const learningSessions = pgTable("learning_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  startTime: timestamp("start_time").defaultNow(),
  endTime: timestamp("end_time"),
  activities: jsonb("activities"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow()
});

export const apiConfigurations = pgTable("api_configurations", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name").notNull().unique(),
  provider: varchar("provider").notNull(),
  modelName: varchar("model_name"),
  apiKey: text("api_key"),
  endpoint: text("endpoint"),
  settings: jsonb("settings"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const rateLimits = pgTable("rate_limits", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  resource: varchar("resource").notNull(), // 'ai_requests', 'tokens'
  requestCount: integer("request_count").default(0),
  tokenCount: integer("token_count").default(0),
  resetTime: timestamp("reset_time").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const aiConversations = pgTable("ai_conversations", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  sessionId: varchar("session_id"),
  title: varchar("title"),
  type: varchar("type"), // 'chat', 'tutor', 'assessment'
  metadata: jsonb("metadata"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const aiMessages = pgTable("ai_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  conversationId: uuid("conversation_id").references(() => aiConversations.id),
  role: varchar("role").notNull(), // 'user', 'assistant', 'system'
  content: text("content").notNull(),
  tokenCount: integer("token_count"),
  model: varchar("model"),
  timestamp: timestamp("timestamp").defaultNow(),
  metadata: jsonb("metadata")
});

export const aiInteractions = pgTable("ai_interactions", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  type: varchar("type").notNull(), // 'lesson_help', 'chat', 'assessment'
  context: jsonb("context"), // Subject, lesson, question, etc.
  prompt: text("prompt"),
  response: text("response"),
  model: varchar("model"),
  tokens: integer("tokens"),
  cost: decimal("cost", { precision: 10, scale: 6 }),
  satisfaction: integer("satisfaction"), // 1-5 rating
  helpful: boolean("helpful"),
  timestamp: timestamp("timestamp").defaultNow(),
  sessionId: varchar("session_id"),
  metadata: jsonb("metadata")
});

export const learningContext = pgTable("learning_context", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  currentLesson: varchar("current_lesson"),
  currentSubject: varchar("current_subject"),
  recentActivities: jsonb("recent_activities"),
  strugglingAreas: jsonb("struggling_areas"),
  preferredTopics: jsonb("preferred_topics"),
  learningGoals: jsonb("learning_goals"),
  lastUpdated: timestamp("last_updated").defaultNow(),
  metadata: jsonb("metadata")
});

export const lessonSessions = pgTable("lesson_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  lessonId: uuid("lesson_id").references(() => lessons.id),
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  duration: integer("duration"), // in minutes
  progress: decimal("progress", { precision: 3, scale: 2 }),
  notes: text("notes"),
  aiInteractions: integer("ai_interactions").default(0),
  struggledWith: jsonb("struggled_with"),
  enjoyedMost: text("enjoyed_most"),
  parentNotes: text("parent_notes"),
  metadata: jsonb("metadata")
});

// AI Analytics and cost tracking
export const aiCostProjections = pgTable("ai_cost_projections", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  childId: varchar("child_id").references(() => children.id),
  month: varchar("month").notNull(), // YYYY-MM format
  projectedCost: decimal("projected_cost", { precision: 10, scale: 2 }),
  actualCost: decimal("actual_cost", { precision: 10, scale: 2 }),
  tokenUsage: integer("token_usage"),
  requestCount: integer("request_count"),
  averageCostPerRequest: decimal("average_cost_per_request", { precision: 8, scale: 4 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const parentAiReports = pgTable("parent_ai_reports", {
  id: uuid("id").defaultRandom().primaryKey(),
  parentId: varchar("parent_id").references(() => users.id),
  childId: varchar("child_id").references(() => children.id),
  reportPeriod: varchar("report_period").notNull(), // weekly, monthly
  generatedAt: timestamp("generated_at").defaultNow(),
  aiInteractionsSummary: jsonb("ai_interactions_summary"),
  learningProgress: jsonb("learning_progress"),
  concerns: jsonb("concerns"),
  recommendations: jsonb("recommendations"),
  totalCost: decimal("total_cost", { precision: 10, scale: 2 }),
  isViewed: boolean("is_viewed").default(false),
  metadata: jsonb("metadata")
});

// AI Conversation Usage Quotas for daily/monthly limits
export const usageQuotas = pgTable("usage_quotas", {
  id: varchar("id").primaryKey(), // Format: "quota_{userId}_{YYYY-MM}" or "quota_{userId}_{YYYY-MM-DD}"
  userId: varchar("user_id").references(() => users.id).notNull(),
  planId: varchar("plan_id").references(() => pricingPlans.id).notNull(),
  period: varchar("period").notNull(), // "daily" or "monthly"
  date: varchar("date").notNull(), // YYYY-MM-DD for daily, YYYY-MM for monthly
  conversationsUsed: integer("conversations_used").default(0).notNull(),
  conversationsLimit: integer("conversations_limit"), // null = unlimited
  resetDate: timestamp("reset_date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  userPeriodDateIdx: index("usage_quotas_user_period_date_idx").on(table.userId, table.period, table.date)
}));

export const aiUsageAnalytics = pgTable("ai_usage_analytics", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  userId: varchar("user_id").references(() => users.id),
  date: date("date").notNull(),
  totalInteractions: integer("total_interactions").default(0),
  totalTokens: integer("total_tokens").default(0),
  totalCost: decimal("total_cost", { precision: 10, scale: 2 }).default('0.00'),
  byModel: jsonb("by_model"), // Usage broken down by AI model
  byType: jsonb("by_type"), // Usage by interaction type
  peakHours: jsonb("peak_hours"), // When they use AI most
  averageResponseTime: decimal("average_response_time", { precision: 6, scale: 3 }),
  satisfactionRating: decimal("satisfaction_rating", { precision: 3, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const educationalEffectiveness = pgTable("educational_effectiveness", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  activityId: uuid("activity_id").references(() => activities.id),
  aiInteractionId: uuid("ai_interaction_id").references(() => aiInteractions.id),
  effectivenessScore: decimal("effectiveness_score", { precision: 3, scale: 2 }),
  engagementLevel: integer("engagement_level"), // 1-5
  comprehensionLevel: integer("comprehension_level"), // 1-5
  retentionScore: decimal("retention_score", { precision: 3, scale: 2 }),
  followUpNeeded: boolean("follow_up_needed").default(false),
  parentFeedback: text("parent_feedback"),
  childFeedback: text("child_feedback"),
  measuredAt: timestamp("measured_at").defaultNow(),
  metadata: jsonb("metadata")
});

// Content approval workflows
export const approvalWorkflows = pgTable("approval_workflows", {
  id: uuid("id").defaultRandom().primaryKey(),
  contentType: varchar("content_type").notNull(), // 'activity', 'assessment', 'module'
  contentId: uuid("content_id").notNull(),
  status: varchar("status").notNull(), // 'pending', 'approved', 'rejected'
  submittedBy: varchar("submitted_by").references(() => users.id),
  reviewedBy: varchar("reviewed_by").references(() => users.id),
  submittedAt: timestamp("submitted_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
  reviewNotes: text("review_notes"),
  priority: integer("priority").default(3),
  metadata: jsonb("metadata")
});

// Content drafts and generation
export const contentDrafts = pgTable("content_drafts", {
  id: uuid("id").defaultRandom().primaryKey(),
  type: varchar("type").notNull(), // 'activity', 'lesson', 'assessment'
  title: varchar("title").notNull(),
  content: text("content"),
  ageGroup: varchar("age_group"),
  subject: varchar("subject"),
  curriculum: varchar("curriculum"),
  generatedBy: varchar("generated_by"), // 'ai', 'human'
  status: varchar("status").default('draft'), // 'draft', 'review', 'published'
  aiModel: varchar("ai_model"),
  generationPrompt: text("generation_prompt"),
  qualityScore: decimal("quality_score", { precision: 3, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const contentLocalizations = pgTable("content_localizations", {
  id: uuid("id").defaultRandom().primaryKey(),
  contentType: varchar("content_type").notNull(),
  contentId: uuid("content_id").notNull(),
  locale: varchar("locale").notNull(), // 'en', 'es', 'fr', etc.
  localizedContent: jsonb("localized_content").notNull(),
  translatedBy: varchar("translated_by"), // 'ai', 'human'
  quality: decimal("quality", { precision: 3, scale: 2 }),
  isApproved: boolean("is_approved").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const contentGenerationJobs = pgTable("content_generation_jobs", {
  id: uuid("id").defaultRandom().primaryKey(),
  type: varchar("type").notNull(), // 'bulk_activities', 'curriculum_week', 'assessments'
  parameters: jsonb("parameters").notNull(), // Generation parameters
  status: varchar("status").default('pending'), // 'pending', 'running', 'completed', 'failed'
  progress: integer("progress").default(0), // 0-100
  totalItems: integer("total_items"),
  completedItems: integer("completed_items").default(0),
  failedItems: integer("failed_items").default(0),
  resultSummary: jsonb("result_summary"),
  errorLog: text("error_log"),
  estimatedDuration: integer("estimated_duration"), // in minutes
  actualDuration: integer("actual_duration"),
  costEstimate: decimal("cost_estimate", { precision: 8, scale: 4 }),
  actualCost: decimal("actual_cost", { precision: 8, scale: 4 }),
  createdBy: varchar("created_by").references(() => users.id),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow()
});

// Content templates for CMS
export const contentTemplates = pgTable("content_templates", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name").notNull(),
  type: varchar("type").notNull(), // 'activity', 'lesson', 'assessment'
  template: jsonb("template").notNull(),
  ageGroups: jsonb("age_groups"), // Which ages this template works for
  subjects: jsonb("subjects"),
  difficulty: integer("difficulty"), // 1-5
  estimatedTime: integer("estimated_time"),
  isActive: boolean("is_active").default(true),
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Missing tables from routes.ts
export const subscriptionDiscounts = pgTable("subscription_discounts", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: varchar("code").notNull().unique(),
  name: varchar("name"),
  discountType: varchar("discount_type").notNull(), // 'percentage', 'fixed_amount'
  discountValue: decimal("discount_value", { precision: 10, scale: 2 }),
  validFrom: timestamp("valid_from"),
  validUntil: timestamp("valid_until"),
  maxUses: integer("max_uses"),
  currentUses: integer("current_uses").default(0),
  isActive: boolean("is_active").default(true),
  applicablePlans: jsonb("applicable_plans"),
  createdAt: timestamp("created_at").defaultNow()
});

export const onboardingProgress = pgTable("onboarding_progress", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  currentStep: varchar("current_step").notNull(),
  completedSteps: jsonb("completed_steps").default('[]'),
  stepData: jsonb("step_data"), // Data collected during onboarding
  isCompleted: boolean("is_completed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const sampleActivities = pgTable("sample_activities", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: varchar("title").notNull(),
  description: text("description"),
  ageGroup: varchar("age_group"),
  subject: varchar("subject"),
  difficulty: integer("difficulty"),
  content: jsonb("content"),
  isTrialEligible: boolean("is_trial_eligible").default(true),
  estimatedTime: integer("estimated_time"),
  createdAt: timestamp("created_at").defaultNow()
});

export const trialActivityAttempts = pgTable("trial_activity_attempts", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  activityId: uuid("activity_id").references(() => sampleActivities.id),
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  feedback: text("feedback"),
  rating: integer("rating"),
  metadata: jsonb("metadata")
});

// Insert schemas for form validation (fixing missing exports)
export const insertChildProfileSchema = createInsertSchema(childProfiles);
export const insertCurriculumModuleSchema = createInsertSchema(curriculumModules);
export const insertActivitySchema = createInsertSchema(activities);
export const insertAssessmentSchema = createInsertSchema(assessments);
export const insertLearningUploadSchema = createInsertSchema(learningUploads);
export const insertAiLearningAnalysisSchema = createInsertSchema(aiLearningAnalysis);
export const insertPortfolioEntrySchema = createInsertSchema(portfolioEntries);

// Mastery Engine insert schemas
export const insertConceptSchema = createInsertSchema(concepts).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});
export const insertActivityConceptSchema = createInsertSchema(activityConcepts).omit({
  id: true,
  createdAt: true
});
export const insertChildMasterySchema = createInsertSchema(childMastery).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});
export const insertPerformanceLogSchema = createInsertSchema(performanceLog).omit({
  id: true,
  createdAt: true
});
export const insertRecommendationSchema = createInsertSchema(recommendations).omit({
  id: true,
  createdAt: true
});

// Curriculum system insert schemas
export const insertCurriculumWeekSchema = createInsertSchema(curriculum_weeks).omit({
  id: true,
  created_at: true,
  updated_at: true
});
export const insertDailyActivitySchema = createInsertSchema(daily_activities).omit({
  id: true,
  created_at: true
});
export const insertChildProgressSchema = createInsertSchema(child_progress).omit({
  id: true,
  created_at: true,
  updated_at: true
});

// Type exports for use in components  
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Curriculum system type exports
export type CurriculumWeek = typeof curriculum_weeks.$inferSelect;
export type InsertCurriculumWeek = z.infer<typeof insertCurriculumWeekSchema>;
export type DailyActivity = typeof daily_activities.$inferSelect;
export type InsertDailyActivity = z.infer<typeof insertDailyActivitySchema>;
export type ChildProgress = typeof child_progress.$inferSelect;
export type InsertChildProgress = z.infer<typeof insertChildProgressSchema>;

// Mastery Engine type exports
export type Concept = typeof concepts.$inferSelect;
export type InsertConcept = z.infer<typeof insertConceptSchema>;
export type ActivityConcept = typeof activityConcepts.$inferSelect;
export type InsertActivityConcept = z.infer<typeof insertActivityConceptSchema>;
export type ChildMastery = typeof childMastery.$inferSelect;
export type InsertChildMastery = z.infer<typeof insertChildMasterySchema>;
export type PerformanceLog = typeof performanceLog.$inferSelect;
export type InsertPerformanceLog = z.infer<typeof insertPerformanceLogSchema>;
export type Recommendation = typeof recommendations.$inferSelect;
export type InsertRecommendation = z.infer<typeof insertRecommendationSchema>;

// ===== CURRICULUM STANDARDS COMPLIANCE SYSTEM =====

// Standards Frameworks table - stores different curriculum frameworks (ACARA, UK-KS, CCSS, NGSS)
export const standards_frameworks = pgTable("standards_frameworks", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: varchar("code", { length: 20 }).notNull().unique(), // 'ACARA', 'UK-KS', 'CCSS', 'NGSS'
  name: varchar("name", { length: 200 }).notNull(),
  country: varchar("country", { length: 50 }).notNull(),
  url: text("url"),
  version: varchar("version", { length: 50 }),
  description: text("description"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  codeIdx: index("standards_frameworks_code_idx").on(table.code),
  countryIdx: index("standards_frameworks_country_idx").on(table.country)
}));

// Standards table - stores individual standards within frameworks
export const standards = pgTable("standards", {
  id: uuid("id").defaultRandom().primaryKey(),
  frameworkId: uuid("framework_id").references(() => standards_frameworks.id, { onDelete: 'cascade' }).notNull(),
  code: varchar("code", { length: 100 }).notNull(), // e.g., 'ACMNA001', 'CCSS.Math.1.OA.1'
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description").notNull(),
  subject: varchar("subject", { length: 100 }).notNull(), // Math, Reading, Science, SocialStudies, etc.
  gradeBand: varchar("grade_band", { length: 50 }).notNull(), // '1-2', 'KS1', 'Grades 3-5', etc.
  ageRange: varchar("age_range", { length: 20 }).notNull(), // '5-7', '8-10', etc.
  tags: jsonb("tags").default('[]'), // Keywords for searching/matching
  parentCode: varchar("parent_code", { length: 100 }), // For hierarchical standards
  level: integer("level").default(1), // Depth in hierarchy
  isCore: boolean("is_core").default(true), // Core vs supplementary standards
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  frameworkSubjectIdx: index("standards_framework_subject_idx").on(table.frameworkId, table.subject),
  codeIdx: index("standards_code_idx").on(table.code),
  gradeBandIdx: index("standards_grade_band_idx").on(table.gradeBand),
  ageRangeIdx: index("standards_age_range_idx").on(table.ageRange),
  parentCodeIdx: index("standards_parent_code_idx").on(table.parentCode)
}));

// Activity Standards mappings - links activities to curriculum standards
export const activity_standards = pgTable("activity_standards", {
  id: uuid("id").defaultRandom().primaryKey(),
  activityId: uuid("activity_id").references(() => worldschoolingActivities.id, { onDelete: 'cascade' }).notNull(),
  standardId: uuid("standard_id").references(() => standards.id, { onDelete: 'cascade' }).notNull(),
  confidence: decimal("confidence", { precision: 3, scale: 2 }).notNull().default('1.00'), // 0.00-1.00
  method: varchar("method", { length: 50 }).notNull().default('manual'), // 'manual', 'auto', 'ai'
  mappedBy: varchar("mapped_by").references(() => users.id), // User who created the mapping
  mappedAt: timestamp("mapped_at").defaultNow(),
  isVerified: boolean("is_verified").default(false), // Human verification of auto mappings
  verifiedBy: varchar("verified_by").references(() => users.id),
  verifiedAt: timestamp("verified_at"),
  notes: text("notes"), // Optional explanation of mapping
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  activityStandardIdx: index("activity_standards_activity_standard_idx").on(table.activityId, table.standardId),
  activityIdx: index("activity_standards_activity_idx").on(table.activityId),
  standardIdx: index("activity_standards_standard_idx").on(table.standardId),
  confidenceIdx: index("activity_standards_confidence_idx").on(table.confidence),
  methodIdx: index("activity_standards_method_idx").on(table.method)
}));

// Age-to-Grade mapping for different education systems
export const age_grade_mappings = pgTable("age_grade_mappings", {
  id: uuid("id").defaultRandom().primaryKey(),
  frameworkId: uuid("framework_id").references(() => standards_frameworks.id, { onDelete: 'cascade' }).notNull(),
  age: integer("age").notNull(), // 2-12
  gradeBand: varchar("grade_band", { length: 50 }).notNull(), // Framework-specific grade notation
  yearLevel: varchar("year_level", { length: 20 }), // Alternative notation (Year 1, Grade K, etc.)
  isTypical: boolean("is_typical").default(true), // Most common mapping
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  frameworkAgeIdx: index("age_grade_mappings_framework_age_idx").on(table.frameworkId, table.age),
  ageIdx: index("age_grade_mappings_age_idx").on(table.age)
}));

// Business contact form table
export const contactMessages = pgTable("contact_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  companyOrganization: text("company_organization"), // Optional company/org name
  roleTitle: text("role_title"), // Business role/title
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  inquiryType: text("inquiry_type").notNull(), // Partnership, Media, Educational, etc.
  contactPreference: text("contact_preference").notNull().default("email"), // email, phone, video_call
  timeline: text("timeline").notNull().default("flexible"), // urgent, soon, flexible
  ipAddress: text("ip_address"),
  country: text("country"),
  countryCode: text("country_code"),
  flag: text("flag"),
  createdAt: timestamp("created_at").defaultNow(),
  status: text("status").default("new") // new, in_progress, resolved
});

// Business contact form schemas
export const insertContactMessageSchema = createInsertSchema(contactMessages).omit({
  id: true,
  createdAt: true,
  ipAddress: true,
  country: true,
  countryCode: true,
  flag: true,
  status: true
});

export type ContactMessage = typeof contactMessages.$inferSelect;
export type InsertContactMessage = z.infer<typeof insertContactMessageSchema>;

// Support tickets table for parent dashboard help requests
export const supportTickets = pgTable("support_tickets", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  childId: varchar("child_id").references(() => children.id), // Optional - if ticket relates to specific child
  ticketNumber: varchar("ticket_number").notNull().unique(), // Human-readable ticket ID like "SUPP-001234"
  subject: text("subject").notNull(),
  category: text("category").notNull(), // Technical, Billing, Content, Feature Request, Other
  priority: text("priority").notNull().default("medium"), // low, medium, high
  description: text("description").notNull(),
  contactPreference: text("contact_preference").default("email"), // email, platform_message
  status: text("status").default("new"), // new, in_progress, waiting_for_response, resolved, closed
  assignedTo: text("assigned_to"), // Customer service team member
  userEmail: text("user_email").notNull(),
  userName: text("user_name").notNull(),
  subscriptionTier: text("subscription_tier"), // For priority handling
  slackMessageTs: text("slack_message_ts"), // Slack message timestamp for threading
  ipAddress: text("ip_address"),
  country: text("country"),
  countryCode: text("country_code"),
  flag: text("flag"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
  lastResponseAt: timestamp("last_response_at")
});

// Support ticket updates/responses table for conversation history
export const supportTicketUpdates = pgTable("support_ticket_updates", {
  id: uuid("id").defaultRandom().primaryKey(),
  ticketId: uuid("ticket_id").references(() => supportTickets.id, { onDelete: 'cascade' }).notNull(),
  authorType: text("author_type").notNull(), // user, support_agent, system
  authorName: text("author_name").notNull(),
  authorEmail: text("author_email"),
  message: text("message").notNull(),
  isPublic: boolean("is_public").default(true), // Whether visible to user
  attachments: jsonb("attachments"), // File attachments if any
  createdAt: timestamp("created_at").defaultNow()
});

// Support ticket schemas
export const insertSupportTicketSchema = createInsertSchema(supportTickets).omit({
  id: true,
  ticketNumber: true,
  userId: true,    // Server populates from auth session
  userEmail: true, // Server populates from auth session  
  userName: true,  // Server populates from auth session
  createdAt: true,
  updatedAt: true,
  ipAddress: true,
  country: true,
  countryCode: true,
  flag: true,
  slackMessageTs: true,
  resolvedAt: true,
  lastResponseAt: true,
  assignedTo: true
});

export const insertSupportTicketUpdateSchema = createInsertSchema(supportTicketUpdates).omit({
  id: true,
  createdAt: true
});

export type SupportTicket = typeof supportTickets.$inferSelect;
export type InsertSupportTicket = z.infer<typeof insertSupportTicketSchema>;
export type SupportTicketUpdate = typeof supportTicketUpdates.$inferSelect;
export type InsertSupportTicketUpdate = z.infer<typeof insertSupportTicketUpdateSchema>;

// ===== CURRICULUM STANDARDS SCHEMAS & TYPES =====

// Standards Frameworks schemas
export const insertStandardsFrameworkSchema = createInsertSchema(standards_frameworks).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

// Standards schemas
export const insertStandardSchema = createInsertSchema(standards).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

// Activity Standards mapping schemas
export const insertActivityStandardSchema = createInsertSchema(activity_standards).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

// Age Grade Mapping schemas
export const insertAgeGradeMappingSchema = createInsertSchema(age_grade_mappings).omit({
  id: true,
  createdAt: true
});

// Standards system type exports
export type StandardsFramework = typeof standards_frameworks.$inferSelect;
export type InsertStandardsFramework = z.infer<typeof insertStandardsFrameworkSchema>;
export type Standard = typeof standards.$inferSelect;
export type InsertStandard = z.infer<typeof insertStandardSchema>;
export type ActivityStandard = typeof activity_standards.$inferSelect;
export type InsertActivityStandard = z.infer<typeof insertActivityStandardSchema>;
export type AgeGradeMapping = typeof age_grade_mappings.$inferSelect;
export type InsertAgeGradeMapping = z.infer<typeof insertAgeGradeMappingSchema>;

// Usage Quota schemas
export const insertUsageQuotaSchema = createInsertSchema(usageQuotas).omit({
  createdAt: true,
  updatedAt: true
});

export type UsageQuota = typeof usageQuotas.$inferSelect;
export type InsertUsageQuota = z.infer<typeof insertUsageQuotaSchema>;

// Re-export existing tables for compatibility
export { 
  curriculum_weeks as curriculumWeeks,
  daily_activities as dailyActivities,
  child_progress as childProgress,
  child_statistics as childStatistics
};