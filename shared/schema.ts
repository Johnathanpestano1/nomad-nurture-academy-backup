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
  parentId: varchar("parent_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Child profiles simplified for MVP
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

// Learning modules simplified for MVP
export const learningModules = pgTable("learning_modules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description"),
  subject: varchar("subject").notNull(), // Math, Literacy, Science, Social Studies
  gradeLevel: varchar("grade_level").notNull(),
  estimatedDuration: integer("estimated_duration"), // in minutes
  contentType: varchar("content_type", { 
    enum: ['video', 'interactive', 'reading', 'quiz', 'game'] 
  }),
  contentUrl: varchar("content_url"),
  thumbnailUrl: varchar("thumbnail_url"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Child progress tracking
export const childProgress = pgTable("child_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: varchar("child_id").notNull().references(() => childProfiles.id),
  moduleId: varchar("module_id").notNull().references(() => learningModules.id),
  status: varchar("status", { enum: ['not_started', 'in_progress', 'completed'] }).default('not_started'),
  progressPercentage: real("progress_percentage").default(0),
  completedAt: timestamp("completed_at"),
  timeSpentMinutes: integer("time_spent_minutes").default(0),
  starsEarned: integer("stars_earned").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Achievement badges and passport stamps
export const achievements = pgTable("achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  iconUrl: varchar("icon_url"),
  category: varchar("category"), // academic, cultural, travel, community
  country: varchar("country"),
  requirements: jsonb("requirements"),
  rewardStars: integer("reward_stars").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Child achievements earned
export const childAchievements = pgTable("child_achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: varchar("child_id").notNull().references(() => childProfiles.id),
  achievementId: varchar("achievement_id").notNull().references(() => achievements.id),
  earnedAt: timestamp("earned_at").defaultNow(),
  location: varchar("location"),
});

// Enhanced curriculum modules with age bands and standards alignment
export const curriculumModules = pgTable("curriculum_modules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ageBand: varchar("age_band", { enum: ['wee_2_4', 'junior_5_7', 'tween_8_12'] }).notNull(),
  subject: varchar("subject").notNull(), // nutrition, math, science, language, social_emotional
  title: varchar("title").notNull(),
  summary: text("summary"),
  standardsTags: jsonb("standards_tags").default('[]'),
  culturalTags: jsonb("cultural_tags").default('[]'),
  difficulty: integer("difficulty").default(1),
  offlinePack: boolean("offline_pack").default(true),
  version: varchar("version").default('1.0.0'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Individual activities within curriculum modules
export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  moduleId: varchar("module_id").notNull().references(() => curriculumModules.id),
  slug: varchar("slug").notNull(),
  kind: varchar("kind", { 
    enum: ['reading', 'hands_on', 'outdoor', 'creative', 'quiz', 'recipe', 'game'] 
  }).notNull(),
  durationMin: integer("duration_min").default(15),
  content: jsonb("content").notNull().default('{}'),
  media: jsonb("media").default('{}'),
  learningObjectives: jsonb("learning_objectives").default('[]'),
  nutritionFocus: boolean("nutrition_focus").default(false),
  culturalContext: varchar("cultural_context"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Adaptive assessment system
export const assessments = pgTable("assessments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: varchar("child_id").notNull().references(() => childProfiles.id),
  domain: varchar("domain").notNull(), // language, math, science, cultural, social_emotional
  ageBand: varchar("age_band", { enum: ['wee_2_4', 'junior_5_7', 'tween_8_12'] }).notNull(),
  items: jsonb("items").notNull().default('[]'),
  scoring: jsonb("scoring").default('{}'),
  result: jsonb("result").default('{}'),
  recommendedPath: jsonb("recommended_path").default('{}'),
  takenAt: timestamp("taken_at").defaultNow(),
});

// Enhanced progress tracking for curriculum activities
export const curriculumProgress = pgTable("curriculum_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: varchar("child_id").notNull().references(() => childProfiles.id),
  moduleId: varchar("module_id").notNull().references(() => curriculumModules.id),
  activityId: varchar("activity_id").references(() => activities.id),
  status: varchar("status", { 
    enum: ['not_started', 'in_progress', 'completed'] 
  }).default('not_started'),
  mastery: integer("mastery").default(0), // 0-100 scale
  timeSpentMin: integer("time_spent_min").default(0),
  engagementScore: real("engagement_score").default(0), // 0-1 scale
  culturalContext: varchar("cultural_context"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Enhanced achievements with passport stamps and badges
export const curriculumAchievements = pgTable("curriculum_achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: varchar("child_id").notNull().references(() => childProfiles.id),
  type: varchar("type", { enum: ['passport_stamp', 'badge', 'streak'] }).notNull(),
  category: varchar("category", { 
    enum: ['explorer', 'chef', 'language', 'scientist', 'artist', 'helper'] 
  }).notNull(),
  title: varchar("title").notNull(),
  meta: jsonb("meta").default('{}'), // country, level, streak count, etc.
  earnedAt: timestamp("earned_at").defaultNow(),
});

// Nutrition-specific activity tracking
export const nutritionActivities = pgTable("nutrition_activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: varchar("child_id").notNull().references(() => childProfiles.id),
  activityType: varchar("activity_type").notNull(), // rainbow_food, garden_to_plate, food_detective
  foods: jsonb("foods").default('[]'),
  nutrientFocus: jsonb("nutrient_focus").default('[]'), // b12, iron, calcium, etc.
  evidenceRefs: jsonb("evidence_refs").default('[]'), // research citation IDs
  culturalContext: varchar("cultural_context"),
  completedAt: timestamp("completed_at").defaultNow(),
});

// Cultural experiences and travel tracking
export const culturalExperiences = pgTable("cultural_experiences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: varchar("child_id").notNull().references(() => childProfiles.id),
  country: varchar("country").notNull(),
  city: varchar("city"),
  type: varchar("type").notNull(), // food, festival, landmark, nature, community
  objectives: jsonb("objectives").default('[]'),
  artifacts: jsonb("artifacts").default('{}'), // photos, recordings, notes
  reflection: text("reflection"),
  date: timestamp("date").defaultNow(),
});

// Standards mapping for AU/UK/US alignment
export const standardsMaps = pgTable("standards_maps", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  region: varchar("region", { enum: ['AU', 'UK', 'US'] }).notNull(),
  subject: varchar("subject").notNull(),
  gradeBand: varchar("grade_band").notNull(),
  standardCode: varchar("standard_code").notNull(),
  descriptor: text("descriptor"),
  mappedModuleIds: jsonb("mapped_module_ids").default('[]'),
});

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  children: many(users, { relationName: "ParentChild" }),
  parent: one(users, { 
    fields: [users.parentId], 
    references: [users.id],
    relationName: "ParentChild"
  }),
  childProfiles: many(childProfiles, { relationName: "ParentChildren" }),
}));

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
  progress: many(childProgress),
  achievements: many(childAchievements),
  curriculumProgress: many(curriculumProgress),
  curriculumAchievements: many(curriculumAchievements),
  nutritionActivities: many(nutritionActivities),
  culturalExperiences: many(culturalExperiences),
  assessments: many(assessments),
}));

export const learningModulesRelations = relations(learningModules, ({ many }) => ({
  progress: many(childProgress),
}));

export const childProgressRelations = relations(childProgress, ({ one }) => ({
  child: one(childProfiles, {
    fields: [childProgress.childId],
    references: [childProfiles.id],
  }),
  module: one(learningModules, {
    fields: [childProgress.moduleId],
    references: [learningModules.id],
  }),
}));

export const achievementsRelations = relations(achievements, ({ many }) => ({
  childAchievements: many(childAchievements),
}));

export const childAchievementsRelations = relations(childAchievements, ({ one }) => ({
  child: one(childProfiles, {
    fields: [childAchievements.childId],
    references: [childProfiles.id],
  }),
  achievement: one(achievements, {
    fields: [childAchievements.achievementId],
    references: [achievements.id],
  }),
}));

// New curriculum relations
export const curriculumModulesRelations = relations(curriculumModules, ({ many }) => ({
  activities: many(activities),
  progress: many(curriculumProgress),
}));

export const activitiesRelations = relations(activities, ({ one, many }) => ({
  module: one(curriculumModules, {
    fields: [activities.moduleId],
    references: [curriculumModules.id],
  }),
  progress: many(curriculumProgress),
}));

export const assessmentsRelations = relations(assessments, ({ one }) => ({
  child: one(childProfiles, {
    fields: [assessments.childId],
    references: [childProfiles.id],
  }),
}));

export const curriculumProgressRelations = relations(curriculumProgress, ({ one }) => ({
  child: one(childProfiles, {
    fields: [curriculumProgress.childId],
    references: [childProfiles.id],
  }),
  module: one(curriculumModules, {
    fields: [curriculumProgress.moduleId],
    references: [curriculumModules.id],
  }),
  activity: one(activities, {
    fields: [curriculumProgress.activityId],
    references: [activities.id],
  }),
}));

export const curriculumAchievementsRelations = relations(curriculumAchievements, ({ one }) => ({
  child: one(childProfiles, {
    fields: [curriculumAchievements.childId],
    references: [childProfiles.id],
  }),
}));

export const nutritionActivitiesRelations = relations(nutritionActivities, ({ one }) => ({
  child: one(childProfiles, {
    fields: [nutritionActivities.childId],
    references: [childProfiles.id],
  }),
}));

export const culturalExperiencesRelations = relations(culturalExperiences, ({ one }) => ({
  child: one(childProfiles, {
    fields: [culturalExperiences.childId],
    references: [childProfiles.id],
  }),
}));

// Insert schemas
export const insertChildProfileSchema = createInsertSchema(childProfiles).pick({
  name: true,
  age: true,
  gradeLevel: true,
  avatarUrl: true,
  learningPreferences: true,
});

export const insertLearningModuleSchema = createInsertSchema(learningModules).pick({
  title: true,
  description: true,
  subject: true,
  gradeLevel: true,
  estimatedDuration: true,
  contentType: true,
  contentUrl: true,
  thumbnailUrl: true,
});

// Insert schemas for new tables
export const insertCurriculumModuleSchema = createInsertSchema(curriculumModules).pick({
  ageBand: true,
  subject: true,
  title: true,
  summary: true,
  standardsTags: true,
  culturalTags: true,
  difficulty: true,
  offlinePack: true,
  version: true,
});

export const insertActivitySchema = createInsertSchema(activities).pick({
  moduleId: true,
  slug: true,
  kind: true,
  durationMin: true,
  content: true,
  media: true,
  learningObjectives: true,
  nutritionFocus: true,
  culturalContext: true,
});

export const insertAssessmentSchema = createInsertSchema(assessments).pick({
  childId: true,
  domain: true,
  ageBand: true,
  items: true,
  scoring: true,
  result: true,
  recommendedPath: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type ChildProfile = typeof childProfiles.$inferSelect;
export type InsertChildProfile = z.infer<typeof insertChildProfileSchema>;
export type LearningModule = typeof learningModules.$inferSelect;
export type InsertLearningModule = z.infer<typeof insertLearningModuleSchema>;
export type ChildProgress = typeof childProgress.$inferSelect;
export type Achievement = typeof achievements.$inferSelect;
export type ChildAchievement = typeof childAchievements.$inferSelect;

// New curriculum types
export type CurriculumModule = typeof curriculumModules.$inferSelect;
export type InsertCurriculumModule = z.infer<typeof insertCurriculumModuleSchema>;
export type Activity = typeof activities.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Assessment = typeof assessments.$inferSelect;
export type InsertAssessment = z.infer<typeof insertAssessmentSchema>;
export type CurriculumProgress = typeof curriculumProgress.$inferSelect;
export type CurriculumAchievement = typeof curriculumAchievements.$inferSelect;
export type NutritionActivity = typeof nutritionActivities.$inferSelect;
export type CulturalExperience = typeof culturalExperiences.$inferSelect;
export type StandardsMap = typeof standardsMaps.$inferSelect;