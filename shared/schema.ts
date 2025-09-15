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