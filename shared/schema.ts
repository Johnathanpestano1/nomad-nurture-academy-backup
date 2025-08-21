import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  real,
  serial,
  decimal,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role", { enum: ['parent', 'child'] }).default('parent'),
  parentId: varchar("parent_id"),
  familyType: varchar("family_type"),
  travelStyle: varchar("travel_style"),
  location: varchar("location"),
  onboardingCompleted: boolean("onboarding_completed").default(false),
  stripeCustomerId: varchar("stripe_customer_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Children table (primary table for learners)
export const children = pgTable("children", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  ageBand: varchar("age_band", { enum: ['toddler_2_4', 'junior_5_7', 'tween_8_12'] }).notNull(),
  guardianId: varchar("guardian_id").notNull().references(() => users.id),
  locales: jsonb("locales").default('["en"]'),
  gender: varchar("gender"),
  learningStyle: jsonb("learning_style").default('[]'),
  interests: jsonb("interests").default('[]'),
  educationalStandards: varchar("educational_standards", { enum: ['AU', 'UK', 'US'] }).default('AU'),
  focusAreas: jsonb("focus_areas").default('[]'),
  culturalInterests: jsonb("cultural_interests").default('[]'),
  currentLocation: varchar("current_location"),
  plannedDestinations: jsonb("planned_destinations").default('[]'),
  primaryLanguage: varchar("primary_language").default('English'),
  additionalLanguages: jsonb("additional_languages").default('[]'),
  learningGoals: text("learning_goals"),
  avatarUrl: varchar("avatar_url"),
  currentLevel: integer("current_level").default(1),
  totalStars: integer("total_stars").default(0),
  streakDays: integer("streak_days").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Activities table (individual learning activities)
export const activities = pgTable("activities", {
  id: varchar("id").primaryKey(),
  ageBand: varchar("age_band", { enum: ['toddler_2_4', 'junior_5_7', 'tween_8_12'] }).notNull(),
  subject: varchar("subject").notNull(),
  slug: varchar("slug").notNull(),
  kind: varchar("kind", { 
    enum: ['hands_on', 'creative', 'reading', 'quiz', 'outdoor', 'group_project', 'virtual_experiment', 'recipe', 'game'] 
  }).notNull(),
  title: varchar("title").notNull(),
  durationMin: integer("duration_min").default(15),
  objectives: jsonb("objectives").default('[]'),
  description: text("description"),
  content: jsonb("content").notNull().default('{}'),
  standardsTags: jsonb("standards_tags").default('[]'),
  culturalTags: jsonb("cultural_tags").default('[]'),
  difficulty: integer("difficulty").default(1),
  offlinePack: boolean("offline_pack").default(true),
  version: varchar("version").default('1'),
  moduleId: varchar("module_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Assessments table
export const assessments = pgTable("assessments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ageBand: varchar("age_band", { enum: ['toddler_2_4', 'junior_5_7', 'tween_8_12'] }).notNull(),
  domain: varchar("domain").notNull(),
  title: varchar("title").notNull(),
  type: varchar("type").default('adaptive'),
  items: jsonb("items").notNull().default('[]'),
  adaptiveBranching: jsonb("adaptive_branching").default('{}'),
  scoringRubric: jsonb("scoring_rubric").default('{}'),
  questions: jsonb("questions").default('[]'),
  result: jsonb("result").default('{}'),
  recommendedPath: jsonb("recommended_path").default('{}'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Assessment attempts
export const assessmentAttempts = pgTable("assessment_attempts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: varchar("child_id").notNull().references(() => children.id),
  assessmentId: varchar("assessment_id").notNull().references(() => assessments.id),
  itemScores: jsonb("item_scores").default('{}'),
  totalScore: real("total_score").default(0),
  timeSpentS: integer("time_spent_s").default(0),
  culturalSensitivity: real("cultural_sensitivity").default(0),
  result: jsonb("result").default('{}'),
  recommendedPath: jsonb("recommended_path").default('{}'),
  createdAt: timestamp("created_at").defaultNow(),
});

// Achievements table
export const achievements = pgTable("achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ageBand: varchar("age_band", { enum: ['toddler_2_4', 'junior_5_7', 'tween_8_12'] }).notNull(),
  category: varchar("category").notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  requirements: jsonb("requirements").default('{}'),
  badgeDesign: jsonb("badge_design").default('{}'),
  celebrationMessage: text("celebration_message"),
  metadata: jsonb("metadata").default('{}'),
  iconUrl: varchar("icon_url"),
  rewardStars: integer("reward_stars").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Child achievements
export const childAchievements = pgTable("child_achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: varchar("child_id").notNull().references(() => children.id),
  achievementId: varchar("achievement_id").notNull().references(() => achievements.id),
  earnedAt: timestamp("earned_at").defaultNow(),
  evidence: jsonb("evidence").default('{}'),
  location: varchar("location"),
});

// Standards maps
export const standardsMaps = pgTable("standards_maps", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  countryCode: varchar("country_code", { enum: ['AU', 'UK', 'US'] }).notNull(),
  ageBand: varchar("age_band", { enum: ['toddler_2_4', 'junior_5_7', 'tween_8_12'] }).notNull(),
  subject: varchar("subject"),
  payload: jsonb("payload").notNull().default('{}'),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

// Portfolios
export const portfolios = pgTable("portfolios", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: varchar("child_id").notNull().references(() => children.id),
  title: varchar("title").default('Learning Portfolio'),
  sections: jsonb("sections").default('{}'),
  artifacts: jsonb("artifacts").default('[]'),
  standardsAlignment: jsonb("standards_alignment").default('{}'),
  isPublic: boolean("is_public").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Recommendations
export const recommendations = pgTable("recommendations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: varchar("child_id").notNull().references(() => children.id),
  enginePayload: jsonb("engine_payload").default('{}'),
  nextActivities: jsonb("next_activities").default('[]'),
  rationale: text("rationale"),
  ageBand: varchar("age_band", { enum: ['toddler_2_4', 'junior_5_7', 'tween_8_12'] }),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Research projects (ages 8-12)
export const researchProjects = pgTable("research_projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: varchar("child_id").notNull().references(() => children.id),
  title: varchar("title").notNull(),
  topic: varchar("topic").notNull(),
  hypothesis: text("hypothesis"),
  methodology: text("methodology"),
  findings: text("findings"),
  culturalContext: varchar("cultural_context"),
  sources: jsonb("sources").default('[]'),
  artifacts: jsonb("artifacts").default('[]'),
  peerReviewers: jsonb("peer_reviewers").default('[]'),
  status: varchar("status", { enum: ['planning', 'researching', 'writing', 'peer_review', 'completed'] }).default('planning'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Leadership activities (ages 8-12)
export const leadershipActivities = pgTable("leadership_activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: varchar("child_id").notNull().references(() => children.id),
  activityType: varchar("activity_type").notNull(), // community_project, mentoring, initiative_leading
  title: varchar("title").notNull(),
  description: text("description"),
  goals: jsonb("goals").default('[]'),
  participants: jsonb("participants").default('[]'),
  impact: text("impact"),
  reflections: text("reflections"),
  skills: jsonb("skills").default('[]'), // communication, empathy, problem_solving
  duration: varchar("duration"), // ongoing, 1_week, 1_month
  status: varchar("status", { enum: ['planning', 'active', 'completed', 'on_hold'] }).default('planning'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Critical thinking assessments (ages 8-12)
export const criticalThinkingAssessments = pgTable("critical_thinking_assessments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: varchar("child_id").notNull().references(() => children.id),
  scenario: text("scenario").notNull(),
  questions: jsonb("questions").default('[]'),
  responses: jsonb("responses").default('[]'),
  reasoning: text("reasoning"),
  evidenceEvaluation: text("evidence_evaluation"),
  culturalPerspectives: jsonb("cultural_perspectives").default('[]'),
  score: real("score").default(0),
  feedback: text("feedback"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Peer collaborations (ages 5-7, 8-12)
export const peerCollaborations = pgTable("peer_collaborations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  initiatorId: varchar("initiator_id").notNull().references(() => children.id),
  participantIds: jsonb("participant_ids").default('[]'),
  projectType: varchar("project_type").notNull(), // pen_pal, joint_research, cultural_exchange
  title: varchar("title").notNull(),
  description: text("description"),
  goals: jsonb("goals").default('[]'),
  artifacts: jsonb("artifacts").default('[]'),
  messages: jsonb("messages").default('[]'),
  moderationStatus: varchar("moderation_status", { enum: ['pending', 'approved', 'flagged'] }).default('pending'),
  parentApproval: jsonb("parent_approval").default('{}'), // tracks which parents approved
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Activity progress tracking
export const activityProgress = pgTable("activity_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: varchar("child_id").notNull().references(() => children.id),
  activityId: varchar("activity_id").notNull().references(() => activities.id),
  status: varchar("status", { enum: ['not_started', 'in_progress', 'completed'] }).default('not_started'),
  mastery: integer("mastery").default(0), // 0-100 scale
  timeSpentMin: integer("time_spent_min").default(0),
  engagementScore: real("engagement_score").default(0), // 0-1 scale
  culturalContext: varchar("cultural_context"),
  artifacts: jsonb("artifacts").default('[]'),
  reflections: text("reflections"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Curriculum modules (collections of activities)
export const curriculumModules = pgTable("curriculum_modules", {
  id: varchar("id").primaryKey(),
  ageBand: varchar("age_band", { enum: ['toddler_2_4', 'junior_5_7', 'tween_8_12'] }).notNull(),
  subject: varchar("subject").notNull(),
  title: varchar("title").notNull(),
  summary: text("summary"),
  learningObjectives: jsonb("learning_objectives").default('[]'),
  standardsTags: jsonb("standards_tags").default('[]'),
  culturalTags: jsonb("cultural_tags").default('[]'),
  difficulty: integer("difficulty").default(1),
  offlinePack: boolean("offline_pack").default(true),
  version: varchar("version").default('1'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Legacy tables (keeping for backward compatibility)
export const childProfiles = pgTable("child_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  parentId: varchar("parent_id").notNull().references(() => users.id),
  name: varchar("name").notNull(),
  age: integer("age").notNull(),
  gradeLevel: varchar("grade_level"),
  avatarUrl: varchar("avatar_url"),
  learningPreferences: jsonb("learning_preferences"),
  currentLevel: integer("current_level").default(1),
  totalStars: integer("total_stars").default(0),
  streakDays: integer("streak_days").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  childrenAsGuardian: many(children, { relationName: "GuardianChildren" }),
  childProfiles: many(childProfiles, { relationName: "ParentChildren" }),
}));

export const childrenRelations = relations(children, ({ one, many }) => ({
  guardian: one(users, {
    fields: [children.guardianId],
    references: [users.id],
    relationName: "GuardianChildren"
  }),
  assessmentAttempts: many(assessmentAttempts),
  achievements: many(childAchievements),
  portfolios: many(portfolios),
  recommendations: many(recommendations),
  activityProgress: many(activityProgress),
  researchProjects: many(researchProjects),
  leadershipActivities: many(leadershipActivities),
  criticalThinkingAssessments: many(criticalThinkingAssessments),
  peerCollaborations: many(peerCollaborations, { relationName: "InitiatedCollaborations" }),
}));

export const activitiesRelations = relations(activities, ({ one, many }) => ({
  module: one(curriculumModules, {
    fields: [activities.moduleId],
    references: [curriculumModules.id],
  }),
  progress: many(activityProgress),
}));

export const assessmentsRelations = relations(assessments, ({ many }) => ({
  attempts: many(assessmentAttempts),
}));

export const assessmentAttemptsRelations = relations(assessmentAttempts, ({ one }) => ({
  child: one(children, {
    fields: [assessmentAttempts.childId],
    references: [children.id],
  }),
  assessment: one(assessments, {
    fields: [assessmentAttempts.assessmentId],
    references: [assessments.id],
  }),
}));

export const achievementsRelations = relations(achievements, ({ many }) => ({
  childAchievements: many(childAchievements),
}));

export const childAchievementsRelations = relations(childAchievements, ({ one }) => ({
  child: one(children, {
    fields: [childAchievements.childId],
    references: [children.id],
  }),
  achievement: one(achievements, {
    fields: [childAchievements.achievementId],
    references: [achievements.id],
  }),
}));

export const portfoliosRelations = relations(portfolios, ({ one }) => ({
  child: one(children, {
    fields: [portfolios.childId],
    references: [children.id],
  }),
}));

export const recommendationsRelations = relations(recommendations, ({ one }) => ({
  child: one(children, {
    fields: [recommendations.childId],
    references: [children.id],
  }),
}));

export const curriculumModulesRelations = relations(curriculumModules, ({ many }) => ({
  activities: many(activities),
}));

export const activityProgressRelations = relations(activityProgress, ({ one }) => ({
  child: one(children, {
    fields: [activityProgress.childId],
    references: [children.id],
  }),
  activity: one(activities, {
    fields: [activityProgress.activityId],
    references: [activities.id],
  }),
}));

// Legacy relations
export const childProfilesRelations = relations(childProfiles, ({ one, many }) => ({
  user: one(users, {
    fields: [childProfiles.userId],
    references: [users.id],
  }),
  parent: one(users, {
    fields: [childProfiles.parentId],
    references: [users.id],
    relationName: "ParentChildren"
  }),
}));

// Insert schemas
export const insertChildSchema = createInsertSchema(children).pick({
  name: true,
  ageBand: true,
  guardianId: true,
  locales: true,
  gender: true,
  learningStyle: true,
  interests: true,
  educationalStandards: true,
  focusAreas: true,
  culturalInterests: true,
  currentLocation: true,
  plannedDestinations: true,
  primaryLanguage: true,
  additionalLanguages: true,
  learningGoals: true,
  avatarUrl: true,
});

export const insertActivitySchema = createInsertSchema(activities).pick({
  id: true,
  ageBand: true,
  subject: true,
  slug: true,
  kind: true,
  title: true,
  durationMin: true,
  objectives: true,
  description: true,
  content: true,
  standardsTags: true,
  culturalTags: true,
  difficulty: true,
  offlinePack: true,
  version: true,
  moduleId: true,
});

export const insertAssessmentSchema = createInsertSchema(assessments).pick({
  id: true,
  ageBand: true,
  domain: true,
  title: true,
  type: true,
  items: true,
  adaptiveBranching: true,
  scoringRubric: true,
  questions: true,
  result: true,
  recommendedPath: true,
});

export const insertAchievementSchema = createInsertSchema(achievements).pick({
  id: true,
  ageBand: true,
  category: true,
  title: true,
  description: true,
  requirements: true,
  badgeDesign: true,
  celebrationMessage: true,
  metadata: true,
  iconUrl: true,
  rewardStars: true,
});

export const insertCurriculumModuleSchema = createInsertSchema(curriculumModules).pick({
  id: true,
  ageBand: true,
  subject: true,
  title: true,
  summary: true,
  learningObjectives: true,
  standardsTags: true,
  culturalTags: true,
  difficulty: true,
  offlinePack: true,
  version: true,
});

export const insertStandardsMapSchema = createInsertSchema(standardsMaps).pick({
  countryCode: true,
  ageBand: true,
  subject: true,
  payload: true,
});

// Legacy schemas
export const insertChildProfileSchema = createInsertSchema(childProfiles).pick({
  name: true,
  age: true,
  gradeLevel: true,
  avatarUrl: true,
  learningPreferences: true,
});

// Onboarding and Trial tracking
export const onboardingProgress = pgTable("onboarding_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull(), // For anonymous users
  userId: varchar("user_id"), // Once they sign up
  currentStep: varchar("current_step", { 
    enum: ['landing', 'age_selection', 'sample_activities', 'email_capture', 'registration', 'pricing', 'completed'] 
  }).default('landing'),
  selectedAgeBand: varchar("selected_age_band", { enum: ['toddler_2_4', 'junior_5_7', 'tween_8_12'] }),
  completedActivities: jsonb("completed_activities").default('[]'),
  email: varchar("email"),
  conversionMetrics: jsonb("conversion_metrics").default('{}'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Sample activities for try-first experience
export const sampleActivities = pgTable("sample_activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ageBand: varchar("age_band", { enum: ['toddler_2_4', 'junior_5_7', 'tween_8_12'] }).notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  activityType: varchar("activity_type", { 
    enum: ['math_game', 'pattern_explorer', 'nutrition_detective', 'fact_checker', 'creative_story', 'cultural_journey'] 
  }).notNull(),
  durationMin: integer("duration_min").default(5),
  content: jsonb("content").notNull().default('{}'),
  previewImage: varchar("preview_image"),
  isActive: boolean("is_active").default(true),
  order: integer("order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Trial activity attempts
export const trialActivityAttempts = pgTable("trial_activity_attempts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull(),
  sampleActivityId: varchar("sample_activity_id").notNull().references(() => sampleActivities.id),
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  engagementScore: real("engagement_score"),
  responses: jsonb("responses").default('{}'),
  timeSpentSec: integer("time_spent_sec").default(0),
});

// Types
// Pricing Plans
export const pricingPlans = pgTable("pricing_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 50 }).notNull(),
  displayName: varchar("display_name", { length: 100 }).notNull(),
  description: text("description"),
  basePriceUsd: integer("base_price_usd").notNull(),
  includedChildren: integer("included_children").notNull().default(0),
  additionalChildPriceUsd: integer("additional_child_price_usd").default(0),
  features: jsonb("features").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Subscription Discounts
export const subscriptionDiscounts = pgTable("subscription_discounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  discountType: varchar("discount_type", { length: 20 }).notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  calculationMethod: varchar("calculation_method", { length: 20 }).notNull(),
  discountValue: decimal("discount_value", { precision: 5, scale: 2 }).notNull(),
  conditions: jsonb("conditions"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// User Subscriptions
export const userSubscriptions = pgTable("user_subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  pricingPlanId: varchar("pricing_plan_id").notNull().references(() => pricingPlans.id),
  childrenCount: integer("children_count").notNull().default(1),
  billingPeriod: varchar("billing_period", { length: 20 }).notNull(),
  baseAmountUsd: integer("base_amount_usd").notNull(),
  discountAmountUsd: integer("discount_amount_usd").default(0),
  finalAmountUsd: integer("final_amount_usd").notNull(),
  status: varchar("status", { length: 20 }).default('active'),
  trialEndsAt: timestamp("trial_ends_at"),
  currentPeriodStart: timestamp("current_period_start").notNull(),
  currentPeriodEnd: timestamp("current_period_end").notNull(),
  stripeSubscriptionId: varchar("stripe_subscription_id", { length: 255 }),
  appliedDiscounts: jsonb("applied_discounts"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Billing Transactions
export const billingTransactions = pgTable("billing_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  subscriptionId: varchar("subscription_id").references(() => userSubscriptions.id),
  amountUsd: integer("amount_usd").notNull(),
  currency: varchar("currency", { length: 3 }).default('USD'),
  status: varchar("status", { length: 20 }).notNull(),
  stripePaymentIntentId: varchar("stripe_payment_intent_id", { length: 255 }),
  invoiceUrl: text("invoice_url"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export type PricingPlan = typeof pricingPlans.$inferSelect;
export type SubscriptionDiscount = typeof subscriptionDiscounts.$inferSelect;
export type UserSubscription = typeof userSubscriptions.$inferSelect;
export type BillingTransaction = typeof billingTransactions.$inferSelect;
export type Child = typeof children.$inferSelect;
export type InsertChild = z.infer<typeof insertChildSchema>;
export type Activity = typeof activities.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Assessment = typeof assessments.$inferSelect;
export type InsertAssessment = z.infer<typeof insertAssessmentSchema>;
export type AssessmentAttempt = typeof assessmentAttempts.$inferSelect;
export type Achievement = typeof achievements.$inferSelect;
export type InsertAchievement = z.infer<typeof insertAchievementSchema>;
export type ChildAchievement = typeof childAchievements.$inferSelect;
export type StandardsMap = typeof standardsMaps.$inferSelect;
export type InsertStandardsMap = z.infer<typeof insertStandardsMapSchema>;
export type Portfolio = typeof portfolios.$inferSelect;
export type Recommendation = typeof recommendations.$inferSelect;
export type CurriculumModule = typeof curriculumModules.$inferSelect;
export type InsertCurriculumModule = z.infer<typeof insertCurriculumModuleSchema>;
export type ActivityProgress = typeof activityProgress.$inferSelect;
export type ResearchProject = typeof researchProjects.$inferSelect;
export type LeadershipActivity = typeof leadershipActivities.$inferSelect;
export type CriticalThinkingAssessment = typeof criticalThinkingAssessments.$inferSelect;
export type PeerCollaboration = typeof peerCollaborations.$inferSelect;

// Legacy types
export type ChildProfile = typeof childProfiles.$inferSelect;
export type InsertChildProfile = z.infer<typeof insertChildProfileSchema>;