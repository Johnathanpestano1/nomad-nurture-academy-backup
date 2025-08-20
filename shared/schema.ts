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

// Note: Community features (forums, events, locations) removed from MVP
// These will be added in later stages after core learning functionality is proven

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  children: many(users, { relationName: "ParentChild" }),
  parent: one(users, { 
    fields: [users.parentId], 
    references: [users.id],
    relationName: "ParentChild"
  }),
  childProfiles: many(childProfiles, { relationName: "ParentChildren" }),
  forumPosts: many(forumPosts),
  localEvents: many(localEvents),
  userLocations: many(userLocations),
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

// Community and location schemas removed for MVP focus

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

// Community and location types removed for MVP focus