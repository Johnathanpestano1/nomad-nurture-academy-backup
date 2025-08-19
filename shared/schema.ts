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

// Child profiles linked to parent accounts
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

// Learning modules and curriculum
export const learningModules = pgTable("learning_modules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description"),
  subject: varchar("subject").notNull(), // Math, Literacy, Science, Social Studies
  gradeLevel: varchar("grade_level").notNull(),
  difficulty: integer("difficulty").default(1),
  estimatedMinutes: integer("estimated_minutes"),
  content: jsonb("content"),
  isOfflineAvailable: boolean("is_offline_available").default(false),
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

// Community forums and discussions
export const forumCategories = pgTable("forum_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  emoji: varchar("emoji"),
  memberCount: integer("member_count").default(0),
  postCount: integer("post_count").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const forumPosts = pgTable("forum_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  categoryId: varchar("category_id").notNull().references(() => forumCategories.id),
  authorId: varchar("author_id").notNull().references(() => users.id),
  title: varchar("title").notNull(),
  content: text("content").notNull(),
  isSticky: boolean("is_sticky").default(false),
  replyCount: integer("reply_count").default(0),
  lastReplyAt: timestamp("last_reply_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Local events and meetups
export const localEvents = pgTable("local_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizerId: varchar("organizer_id").notNull().references(() => users.id),
  title: varchar("title").notNull(),
  description: text("description"),
  location: varchar("location").notNull(),
  eventDate: timestamp("event_date").notNull(),
  maxAttendees: integer("max_attendees"),
  currentAttendees: integer("current_attendees").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Travel destinations and cultural content
export const destinations = pgTable("destinations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  country: varchar("country").notNull(),
  description: text("description"),
  culturalContent: jsonb("cultural_content"),
  learningModuleCount: integer("learning_module_count").default(0),
  imageUrl: varchar("image_url"),
  isPopular: boolean("is_popular").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// User current locations for community features
export const userLocations = pgTable("user_locations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  destinationId: varchar("destination_id").references(() => destinations.id),
  city: varchar("city"),
  country: varchar("country"),
  arrivalDate: timestamp("arrival_date"),
  departureDate: timestamp("departure_date"),
  isCurrentLocation: boolean("is_current_location").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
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

export const forumCategoriesRelations = relations(forumCategories, ({ many }) => ({
  posts: many(forumPosts),
}));

export const forumPostsRelations = relations(forumPosts, ({ one }) => ({
  category: one(forumCategories, {
    fields: [forumPosts.categoryId],
    references: [forumCategories.id],
  }),
  author: one(users, {
    fields: [forumPosts.authorId],
    references: [users.id],
  }),
}));

export const localEventsRelations = relations(localEvents, ({ one }) => ({
  organizer: one(users, {
    fields: [localEvents.organizerId],
    references: [users.id],
  }),
}));

export const destinationsRelations = relations(destinations, ({ many }) => ({
  userLocations: many(userLocations),
}));

export const userLocationsRelations = relations(userLocations, ({ one }) => ({
  user: one(users, {
    fields: [userLocations.userId],
    references: [users.id],
  }),
  destination: one(destinations, {
    fields: [userLocations.destinationId],
    references: [destinations.id],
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
  difficulty: true,
  estimatedMinutes: true,
  content: true,
  isOfflineAvailable: true,
});

export const insertForumPostSchema = createInsertSchema(forumPosts).pick({
  categoryId: true,
  title: true,
  content: true,
});

export const insertLocalEventSchema = createInsertSchema(localEvents).pick({
  title: true,
  description: true,
  location: true,
  eventDate: true,
  maxAttendees: true,
});

export const insertUserLocationSchema = createInsertSchema(userLocations).pick({
  city: true,
  country: true,
  arrivalDate: true,
  departureDate: true,
  isCurrentLocation: true,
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
export type ForumCategory = typeof forumCategories.$inferSelect;
export type ForumPost = typeof forumPosts.$inferSelect;
export type InsertForumPost = z.infer<typeof insertForumPostSchema>;
export type LocalEvent = typeof localEvents.$inferSelect;
export type InsertLocalEvent = z.infer<typeof insertLocalEventSchema>;
export type Destination = typeof destinations.$inferSelect;
export type UserLocation = typeof userLocations.$inferSelect;
export type InsertUserLocation = z.infer<typeof insertUserLocationSchema>;
