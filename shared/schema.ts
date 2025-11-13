import { pgTable, uuid, text, integer, boolean, timestamp, date, jsonb, serial, varchar, decimal, index, primaryKey } from 'drizzle-orm/pg-core';
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';
import { sql } from 'drizzle-orm';

// Subject enum for validation
export const SubjectEnum = z.enum([
  "math", 
  "reading", 
  "science", 
  "social_studies", 
  "art", 
  "music", 
  "physical_education", 
  "language_arts",
  "geography",
  "history",
  "technology"
]);

// Pricing plan types
export type PricingPlan = {
  id: string;
  name: string;
  price: number;
  features: string[];
};

export type SubscriptionDiscount = {
  id: string;
  code: string;
  percentage: number;
  validUntil: Date;
};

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

// Contact Messages table
export const contactMessages = pgTable("contact_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  ipAddress: text("ip_address"),
  country: text("country"),
  countryCode: text("country_code"),
  flag: text("flag"),
  createdAt: timestamp("created_at").defaultNow(),
  status: text("status"),
  companyOrganization: text("company_organization"),
  roleTitle: text("role_title"),
  inquiryType: text("inquiry_type").notNull(),
  contactPreference: text("contact_preference").notNull(),
  timeline: text("timeline").notNull()
});

// Support Tickets table
export const supportTickets = pgTable("support_tickets", {
  id: uuid("id").defaultRandom().primaryKey(),
  ticketNumber: text("ticket_number").notNull(),
  userName: text("user_name").notNull(),
  userEmail: text("user_email").notNull(),
  subject: text("subject").notNull(),
  category: text("category").notNull(),
  priority: text("priority").notNull(),
  description: text("description").notNull(),
  subscriptionTier: text("subscription_tier"),
  childName: text("child_name"),
  childAge: integer("child_age"),
  contactPreference: text("contact_preference").notNull(),
  country: text("country"),
  countryCode: text("country_code"),
  flag: text("flag"),
  ipAddress: text("ip_address"),
  ticketId: text("ticket_id").notNull(),
  status: text("status").default("open"),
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
  earnedAt: timestamp("earned_at").defaultNow(),
  evidence: jsonb("evidence"), // Photos, recordings, etc.
  parentNotes: text("parent_notes"),
  childReflection: text("child_reflection"),
  location: jsonb("location"), // Where achievement was earned
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow()
});

// Progress tracking table
export const progress = pgTable("progress", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  subject: text("subject").notNull(),
  skillLevel: integer("skill_level").default(1), // 1-10 scale
  completedActivities: integer("completed_activities").default(0),
  totalTimeMinutes: integer("total_time_minutes").default(0),
  lastActiveDate: timestamp("last_active_date"),
  streakDays: integer("streak_days").default(0),
  averageEngagement: decimal("average_engagement"), // 1.0-5.0 scale
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// User Subscriptions table
export const userSubscriptions = pgTable("user_subscriptions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  planId: varchar("plan_id"), // explorer, global_citizen, family - plan identifier
  tier: varchar("tier").notNull().default("explorer"), // explorer, global-citizen
  status: varchar("status").notNull().default("active"), // active, cancelled, past_due
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").default(false),
  trialEnd: timestamp("trial_end"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Additional tables for comprehensive schema
export const activities = pgTable("activities", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  age: integer("age").notNull(),
  subject: text("subject").notNull(),
  createdAt: timestamp("created_at").defaultNow()
});

export const offlineContentPacks = pgTable("offline_content_packs", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  ageGroup: varchar("age_group").notNull(),
  downloadSize: integer("download_size"), // in MB
  createdAt: timestamp("created_at").defaultNow()
});

export const childOfflinePacks = pgTable("child_offline_packs", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  packId: uuid("pack_id").references(() => offlineContentPacks.id),
  downloadedAt: timestamp("downloaded_at").defaultNow(),
  isAvailable: boolean("is_available").default(true)
});

export const destinationActivities = pgTable("destination_activities", {
  id: uuid("id").defaultRandom().primaryKey(),
  activityId: uuid("activity_id").references(() => activities.id),
  destination: text("destination").notNull(),
  localAdaptations: jsonb("local_adaptations")
});

export const screenFreeActivities = pgTable("screen_free_activities", {
  id: uuid("id").defaultRandom().primaryKey(),
  activityId: uuid("activity_id").references(() => activities.id),
  materials: jsonb("materials"),
  instructions: text("instructions")
});

export const evidenceCollection = pgTable("evidence_collection", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  activityId: uuid("activity_id"),
  evidenceType: varchar("evidence_type").notNull(), // photo, video, audio, drawing
  evidenceUrl: text("evidence_url"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow()
});

// Additional comprehensive tables
export const curriculumModules = pgTable("curriculum_modules", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  ageBand: varchar("age_band").notNull(),
  subject: text("subject").notNull(),
  createdAt: timestamp("created_at").defaultNow()
});

export const curriculum_weeks = pgTable("curriculum_weeks", {
  id: uuid("id").defaultRandom().primaryKey(),
  moduleId: uuid("module_id").references(() => curriculumModules.id),
  weekNumber: integer("week_number").notNull(),
  title: text("title").notNull(),
  learningObjectives: jsonb("learning_objectives")
});

export const daily_activities = pgTable("daily_activities", {
  id: uuid("id").defaultRandom().primaryKey(),
  weekId: uuid("week_id").references(() => curriculum_weeks.id),
  dayNumber: integer("day_number").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  materials: jsonb("materials")
});

export const child_progress = pgTable("child_progress", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  activityId: uuid("activity_id"),
  progress: decimal("progress").notNull(), // 0.0 to 1.0
  completedAt: timestamp("completed_at")
});

export const child_statistics = pgTable("child_statistics", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  subject: text("subject").notNull(),
  skillLevel: integer("skill_level").default(1),
  totalActivities: integer("total_activities").default(0),
  averageScore: decimal("average_score")
});

export const concepts = pgTable("concepts", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  subject: text("subject").notNull(),
  description: text("description"),
  ageGroup: varchar("age_group").notNull()
});

export const activityConcepts = pgTable("activity_concepts", {
  id: uuid("id").defaultRandom().primaryKey(),
  activityId: uuid("activity_id").references(() => activities.id),
  conceptId: uuid("concept_id").references(() => concepts.id),
  masteryLevel: integer("mastery_level") // 1-5
});

export const childMastery = pgTable("child_mastery", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  conceptId: uuid("concept_id").references(() => concepts.id),
  masteryLevel: integer("mastery_level").default(1), // 1-5
  lastAssessed: timestamp("last_assessed")
});

export const performanceLog = pgTable("performance_log", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  activityId: uuid("activity_id"),
  score: decimal("score"),
  timeSpent: integer("time_spent"), // minutes
  completedAt: timestamp("completed_at").defaultNow()
});

export const recommendations = pgTable("recommendations", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  activityId: uuid("activity_id"),
  reason: text("reason"),
  priority: integer("priority").default(1), // 1-5
  createdAt: timestamp("created_at").defaultNow()
});

export const standards_frameworks = pgTable("standards_frameworks", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: varchar("code").notNull(), // AU, UK, US
  name: text("name").notNull(),
  description: text("description")
});

export const standards = pgTable("standards", {
  id: uuid("id").defaultRandom().primaryKey(),
  frameworkId: uuid("framework_id").references(() => standards_frameworks.id),
  code: varchar("code").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  gradeLevel: varchar("grade_level")
});

export const activity_standards = pgTable("activity_standards", {
  id: uuid("id").defaultRandom().primaryKey(),
  activityId: uuid("activity_id").references(() => activities.id),
  standardId: uuid("standard_id").references(() => standards.id)
});

export const age_grade_mappings = pgTable("age_grade_mappings", {
  id: uuid("id").defaultRandom().primaryKey(),
  age: integer("age").notNull(),
  gradeLevel: varchar("grade_level").notNull(),
  framework: varchar("framework").notNull() // AU, UK, US
});

export const usageQuotas = pgTable("usage_quotas", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  tier: varchar("tier").notNull(),
  quotaLimit: integer("quota_limit").notNull(),
  currentUsage: integer("current_usage").default(0),
  resetDate: timestamp("reset_date")
});

export const learningUploads = pgTable("learning_uploads", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  filename: text("filename").notNull(),
  url: text("url").notNull(),
  processingStatus: varchar("processing_status").default("pending"), // pending, processing, completed, failed
  destination: text("destination"), // Location/destination context
  activityNumber: integer("activity_number"), // Activity sequence number
  activityTitle: text("activity_title"), // Title of the activity
  description: text("description"), // Description of the learning activity
  parentNotes: text("parent_notes"), // Notes from parent about the submission
  uploadedAt: timestamp("uploaded_at").defaultNow()
});

export const aiLearningAnalysis = pgTable("ai_learning_analysis", {
  id: uuid("id").defaultRandom().primaryKey(),
  uploadId: uuid("upload_id").references(() => learningUploads.id),
  analysis: jsonb("analysis"),
  confidence: decimal("confidence"),
  analyzedAt: timestamp("analyzed_at").defaultNow()
});

export const portfolioEntries = pgTable("portfolio_entries", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: varchar("child_id").references(() => children.id),
  title: text("title").notNull(),
  description: text("description"),
  evidenceUrl: text("evidence_url"),
  createdAt: timestamp("created_at").defaultNow()
});

// Assessments table
export const assessments = pgTable("assessments", {
  id: varchar("id").primaryKey(),
  title: varchar("title").notNull(),
  description: text("description"),
  subject: varchar("subject").notNull(),
  ageBand: varchar("age_band").notNull(),
  questions: jsonb("questions"),
  passingScore: integer("passing_score").default(70),
  timeLimit: integer("time_limit"), // in minutes
  instructions: text("instructions"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const assessmentAttempts = pgTable("assessment_attempts", {
  id: uuid("id").defaultRandom().primaryKey(),
  assessmentId: varchar("assessment_id").references(() => assessments.id),
  childId: varchar("child_id").references(() => children.id),
  responses: jsonb("responses"), // Array of question responses
  score: integer("score"),
  passed: boolean("passed"),
  timeSpent: integer("time_spent"), // in minutes
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  feedback: jsonb("feedback"),
  metadata: jsonb("metadata")
});

// Type exports for the contact form and other schemas
export type Child = typeof children.$inferSelect;
export type InsertChild = typeof children.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type ContactMessage = typeof contactMessages.$inferSelect;
export type InsertContactMessage = typeof contactMessages.$inferInsert;
export type SupportTicket = typeof supportTickets.$inferSelect;
export type InsertSupportTicket = typeof supportTickets.$inferInsert;
export type WorldschoolingActivity = typeof worldschoolingActivities.$inferSelect;
export type InsertWorldschoolingActivity = typeof worldschoolingActivities.$inferInsert;
export type Progress = typeof progress.$inferSelect;
export type Achievement = typeof achievements.$inferSelect;
export type ChildAchievement = typeof childAchievements.$inferSelect;
export type InsertChildAchievement = typeof childAchievements.$inferInsert;
export type OfflineContentPack = typeof offlineContentPacks.$inferSelect;
export type ScreenFreeActivity = typeof screenFreeActivities.$inferSelect;
export type Evidence = typeof evidenceCollection.$inferSelect;
export type CurriculumWeek = typeof curriculum_weeks.$inferSelect;
export type InsertCurriculumWeek = typeof curriculum_weeks.$inferInsert;
export type DailyActivity = typeof daily_activities.$inferSelect;
export type InsertDailyActivity = typeof daily_activities.$inferInsert;
export type ChildProgress = typeof child_progress.$inferSelect;
export type InsertChildProgress = typeof child_progress.$inferInsert;
export type Subject = "math" | "reading" | "science" | "social_studies" | "art" | "music" | "physical_education" | "language_arts" | "geography" | "history" | "technology";
export type Concept = typeof concepts.$inferSelect;
export type InsertConcept = typeof concepts.$inferInsert;
export type ActivityConcept = typeof activityConcepts.$inferSelect;
export type InsertActivityConcept = typeof activityConcepts.$inferInsert;
export type ChildMastery = typeof childMastery.$inferSelect;
export type InsertChildMastery = typeof childMastery.$inferInsert;
export type PerformanceLog = typeof performanceLog.$inferSelect;
export type InsertPerformanceLog = typeof performanceLog.$inferInsert;
export type Recommendation = typeof recommendations.$inferSelect;
export type InsertRecommendation = typeof recommendations.$inferInsert;
export type StandardsFramework = typeof standards_frameworks.$inferSelect;
export type Standard = typeof standards.$inferSelect;
export type ActivityStandard = typeof activity_standards.$inferSelect;
export type InsertActivityStandard = typeof activity_standards.$inferInsert;
export type AgeGradeMapping = typeof age_grade_mappings.$inferSelect;

// Schema exports for form validation
export const insertContactMessageSchema = createInsertSchema(contactMessages).omit({
  id: true,
  createdAt: true,
  ipAddress: true,
  country: true,
  countryCode: true,
  flag: true,
  status: true
});

export const insertSupportTicketSchema = createInsertSchema(supportTickets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  ipAddress: true,
  country: true,
  countryCode: true,
  flag: true,
  status: true
});

export const insertChildSchema = createInsertSchema(children).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertLearningUploadSchema = createInsertSchema(learningUploads).omit({
  id: true,
  uploadedAt: true
});

// ============================================================================
// ENHANCED CURRICULUM SYSTEM (8 Subjects + Daily Inspiration)
// ============================================================================

// Enhanced curriculum content table with all 8 subjects
export const curriculumContent = pgTable("curriculum_content", {
  id: serial("id").primaryKey(),
  // Lesson identification
  ageGroup: varchar("age_group", { length: 10 }).notNull(), // "4-5", "5-6", etc.
  academicWeek: integer("academic_week").notNull(), // 1-40
  lessonDay: integer("lesson_day").notNull(), // 1-5 (Monday-Friday)

  // Lesson metadata
  theme: varchar("theme", { length: 200 }).notNull(),
  locationContext: varchar("location_context", { length: 100 }),
  curriculumStandard: varchar("curriculum_standard", { length: 10 }).default('AU'),
  totalDurationMinutes: integer("total_duration_minutes").notNull().default(180),

  // Core academic subjects (5 subjects)
  mathematicsContent: jsonb("mathematics_content").notNull(),
  literacyContent: jsonb("literacy_content").notNull(),
  scienceContent: jsonb("science_content").notNull(),
  socialStudiesContent: jsonb("social_studies_content").notNull(),
  creativeArtsContent: jsonb("creative_arts_content").notNull(),

  // Elective life skills subjects (3 subjects)
  climateChangeContent: jsonb("climate_change_content").notNull(),
  nutritionHealthContent: jsonb("nutrition_health_content").notNull(),
  financialLiteracyContent: jsonb("financial_literacy_content").notNull(),

  // Learning support
  dailyAssessment: jsonb("daily_assessment").notNull(),
  aiTutorPrompts: jsonb("ai_tutor_prompts").notNull(),
  voiceInstructions: jsonb("voice_instructions").notNull(),
  parentNotes: text("parent_notes").notNull(),
  extensionActivities: jsonb("extension_activities"),
  worldschoolingConnections: jsonb("worldschooling_connections"),

  // Resource requirements
  requiredMaterials: jsonb("required_materials"),
  preparationTime: integer("preparation_time").default(10),
  safetyConsiderations: text("safety_considerations"),

  // Quality and version control
  contentQualityScore: integer("content_quality_score").default(85),
  educationalAlignmentVerified: boolean("educational_alignment_verified").default(false),
  culturalSensitivityReviewed: boolean("cultural_sensitivity_reviewed").default(false),

  // Metadata
  createdBy: varchar("created_by", { length: 100 }).default('Enhanced_AI_Generator_v2.0'),
  version: integer("version").default(1),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Daily inspiration content
export const dailyInspiration = pgTable("daily_inspiration", {
  id: serial("id").primaryKey(),
  // Date and demographic
  contentDate: date("content_date").notNull(),
  ageGroup: varchar("age_group", { length: 10 }).notNull(),

  // Affirmation content
  affirmationText: text("affirmation_text").notNull(),
  affirmationVoiceInstruction: text("affirmation_voice_instruction"),
  affirmationActivity: text("affirmation_activity"),
  affirmationReflectionPrompt: text("affirmation_reflection_prompt"),

  // Quote content
  quoteText: text("quote_text").notNull(),
  quoteExplanation: text("quote_explanation").notNull(),
  quoteDiscussionPrompt: text("quote_discussion_prompt"),
  quoteAuthor: varchar("quote_author", { length: 100 }),
  quoteSource: varchar("quote_source", { length: 200 }),

  // Cultural and location integration
  culturalConnection: text("cultural_connection"),
  locationContext: varchar("location_context", { length: 100 }),

  // Metadata
  createdAt: timestamp("created_at").defaultNow()
});

// Elective subjects management
export const electiveSubjects = pgTable("elective_subjects", {
  id: serial("id").primaryKey(),
  // Subject identification
  subjectCode: varchar("subject_code", { length: 50 }).notNull().unique(),
  subjectName: varchar("subject_name", { length: 100 }).notNull(),
  subjectDescription: text("subject_description"),
  subjectIcon: varchar("subject_icon", { length: 50 }),
  subjectColor: varchar("subject_color", { length: 20 }),

  // Curriculum integration
  isCoreElective: boolean("is_core_elective").default(false),
  ageGroups: jsonb("age_groups").notNull(), // Array of age groups
  prerequisites: jsonb("prerequisites"),
  learningOutcomes: jsonb("learning_outcomes"),
  assessmentCriteria: jsonb("assessment_criteria"),

  // Content structure
  weeklyProgression: jsonb("weekly_progression"),
  dailyDurationMinutes: jsonb("daily_duration_minutes"),
  requiredMaterials: jsonb("required_materials"),

  // Subscription and access
  requiresPremium: boolean("requires_premium").default(true),
  launchDate: date("launch_date"),

  // Status
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Offline learning packs (30-day downloadable content)
export const offlineLearningPacks = pgTable("offline_learning_packs", {
  id: serial("id").primaryKey(),
  // Pack identification
  packName: varchar("pack_name", { length: 200 }).notNull(),
  ageGroup: varchar("age_group", { length: 10 }).notNull(),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  durationDays: integer("duration_days").notNull().default(30),

  // Content specification
  curriculumStandard: varchar("curriculum_standard", { length: 10 }).default('AU'),
  locationContext: varchar("location_context", { length: 100 }),
  includesElectives: boolean("includes_electives").default(true),
  includesInspiration: boolean("includes_inspiration").default(true),

  // Pack contents
  lessonIds: jsonb("lesson_ids").notNull(), // Array of curriculum_content IDs
  totalActivities: integer("total_activities").notNull(),
  totalSubjects: integer("total_subjects").default(8),

  // File generation
  pdfGenerated: boolean("pdf_generated").default(false),
  pdfFilePath: text("pdf_file_path"),
  htmlGenerated: boolean("html_generated").default(false),
  htmlFilePath: text("html_file_path"),
  mobileGenerated: boolean("mobile_generated").default(false),
  mobileFilePath: text("mobile_file_path"),

  // Download tracking
  downloadCount: integer("download_count").default(0),
  lastDownloaded: timestamp("last_downloaded"),

  // Status
  generationStatus: varchar("generation_status", { length: 50 }).default('pending'),
  generationStartedAt: timestamp("generation_started_at"),
  generationCompletedAt: timestamp("generation_completed_at"),

  // Metadata
  createdForChildId: varchar("created_for_child_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Enhanced child progress tracking (all 8 subjects)
export const enhancedChildProgress = pgTable("enhanced_child_progress", {
  id: serial("id").primaryKey(),
  // Child and lesson identification
  childId: varchar("child_id").references(() => children.id).notNull(),
  curriculumContentId: integer("curriculum_content_id").references(() => curriculumContent.id).notNull(),

  // Progress tracking
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  timeSpentMinutes: integer("time_spent_minutes").default(0),

  // Subject-specific progress (all 8 subjects)
  mathematicsCompleted: boolean("mathematics_completed").default(false),
  mathematicsScore: integer("mathematics_score"),
  literacyCompleted: boolean("literacy_completed").default(false),
  literacyScore: integer("literacy_score"),
  scienceCompleted: boolean("science_completed").default(false),
  scienceScore: integer("science_score"),
  socialStudiesCompleted: boolean("social_studies_completed").default(false),
  socialStudiesScore: integer("social_studies_score"),
  creativeArtsCompleted: boolean("creative_arts_completed").default(false),
  creativeArtsScore: integer("creative_arts_score"),
  climateChangeCompleted: boolean("climate_change_completed").default(false),
  climateChangeScore: integer("climate_change_score"),
  nutritionCompleted: boolean("nutrition_completed").default(false),
  nutritionScore: integer("nutrition_score"),
  financialLiteracyCompleted: boolean("financial_literacy_completed").default(false),
  financialLiteracyScore: integer("financial_literacy_score"),

  // Inspiration engagement
  affirmationEngaged: boolean("affirmation_engaged").default(false),
  quoteDiscussed: boolean("quote_discussed").default(false),

  // Overall lesson completion
  overallCompletionPercentage: integer("overall_completion_percentage").default(0),
  starsEarned: integer("stars_earned").default(0),

  // AI interaction tracking
  aiTutorInteractions: integer("ai_tutor_interactions").default(0),
  voiceInteractions: integer("voice_interactions").default(0),
  helpRequests: integer("help_requests").default(0),

  // Learning analytics
  strugglingSubjects: jsonb("struggling_subjects"),
  masteredSubjects: jsonb("mastered_subjects"),
  engagementLevel: varchar("engagement_level", { length: 20 }).default('medium'),

  // Parent feedback
  parentNotes: text("parent_notes"),
  parentRating: integer("parent_rating"),

  // Metadata
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Lessons table for structured lesson management
export const lessons = pgTable("lessons", {
  id: varchar("id").primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  subject: varchar("subject", { length: 50 }).notNull(),
  ageGroup: varchar("age_group", { length: 10 }).notNull(),
  gradeLevel: varchar("grade_level", { length: 20 }),
  curriculumStandard: varchar("curriculum_standard", { length: 10 }),
  learningObjectives: jsonb("learning_objectives").notNull(),
  content: jsonb("content").notNull(),
  estimatedDuration: integer("estimated_duration").notNull(),
  difficulty: varchar("difficulty", { length: 20 }),
  materials: jsonb("materials"),
  prerequisites: jsonb("prerequisites"),
  voiceEnabled: boolean("voice_enabled").default(true),
  aiTutorEnabled: boolean("ai_tutor_enabled").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Learning context for personalized AI interactions
export const learningContext = pgTable("learning_context", {
  id: serial("id").primaryKey(),
  childId: varchar("child_id").references(() => children.id).notNull(),
  currentLocation: jsonb("current_location"),
  recentDestinations: jsonb("recent_destinations"),
  culturalInterests: jsonb("cultural_interests"),
  languageBackground: jsonb("language_background"),
  learningPreferences: jsonb("learning_preferences"),
  knownConcepts: jsonb("known_concepts"),
  strugglingConcepts: jsonb("struggling_concepts"),
  preferredLearningStyle: varchar("preferred_learning_style", { length: 50 }),
  attentionSpan: integer("attention_span"),
  optimalSessionLength: integer("optimal_session_length"),
  bestTimeOfDay: varchar("best_time_of_day", { length: 20 }),
  motivationalFactors: jsonb("motivational_factors"),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Lesson sessions for tracking individual learning sessions
export const lessonSessions = pgTable("lesson_sessions", {
  id: varchar("id").primaryKey(),
  childId: varchar("child_id").references(() => children.id).notNull(),
  lessonId: varchar("lesson_id").references(() => lessons.id).notNull(),
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  sessionState: jsonb("session_state").notNull(),
  totalTimeSpent: integer("total_time_spent").default(0),
  pauseCount: integer("pause_count").default(0),
  score: integer("score"),
  feedback: jsonb("feedback"),
  completionPercentage: integer("completion_percentage").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// AI interactions tracking for lesson sessions
export const aiInteractions = pgTable("ai_interactions", {
  id: serial("id").primaryKey(),
  childId: varchar("child_id").references(() => children.id).notNull(),
  lessonId: varchar("lesson_id").references(() => lessons.id),
  sessionId: varchar("session_id").references(() => lessonSessions.id),
  interactionType: varchar("interaction_type", { length: 50 }).notNull(),
  userMessage: text("user_message"),
  aiResponse: text("ai_response"),
  context: jsonb("context"),
  effectiveness: varchar("effectiveness", { length: 20 }),
  helpfulnessRating: integer("helpfulness_rating"),
  timestamp: timestamp("timestamp").defaultNow(),
  createdAt: timestamp("created_at").defaultNow()
});

// Activity progress tracking (detailed per-activity tracking)
export const activityProgress = pgTable("activity_progress", {
  id: serial("id").primaryKey(),
  childId: varchar("child_id").references(() => children.id).notNull(),
  activityId: varchar("activity_id").notNull(),
  lessonId: varchar("lesson_id").references(() => lessons.id),
  sessionId: varchar("session_id").references(() => lessonSessions.id),
  status: varchar("status", { length: 20 }).notNull().default('not_started'),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  timeSpent: integer("time_spent").default(0),
  attempts: integer("attempts").default(0),
  score: integer("score"),
  correctAnswers: integer("correct_answers"),
  incorrectAnswers: integer("incorrect_answers"),
  hintsUsed: integer("hints_used").default(0),
  aiAssistanceRequested: integer("ai_assistance_requested").default(0),
  evidenceData: jsonb("evidence_data"),
  feedback: jsonb("feedback"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Type exports for enhanced curriculum tables
export type CurriculumContent = typeof curriculumContent.$inferSelect;
export type InsertCurriculumContent = typeof curriculumContent.$inferInsert;
export type DailyInspiration = typeof dailyInspiration.$inferSelect;
export type InsertDailyInspiration = typeof dailyInspiration.$inferInsert;
export type ElectiveSubject = typeof electiveSubjects.$inferSelect;
export type InsertElectiveSubject = typeof electiveSubjects.$inferInsert;
export type OfflineLearningPack = typeof offlineLearningPacks.$inferSelect;
export type InsertOfflineLearningPack = typeof offlineLearningPacks.$inferInsert;
export type EnhancedChildProgress = typeof enhancedChildProgress.$inferSelect;
export type InsertEnhancedChildProgress = typeof enhancedChildProgress.$inferInsert;

// Type exports for lesson system
export type Lesson = typeof lessons.$inferSelect;
export type InsertLesson = typeof lessons.$inferInsert;
export type LearningContext = typeof learningContext.$inferSelect;
export type InsertLearningContext = typeof learningContext.$inferInsert;
export type LessonSession = typeof lessonSessions.$inferSelect;
export type InsertLessonSession = typeof lessonSessions.$inferInsert;
export type AIInteraction = typeof aiInteractions.$inferSelect;
export type InsertAIInteraction = typeof aiInteractions.$inferInsert;
export type ActivityProgress = typeof activityProgress.$inferSelect;
export type InsertActivityProgress = typeof activityProgress.$inferInsert;