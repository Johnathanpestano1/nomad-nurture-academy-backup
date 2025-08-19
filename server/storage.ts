import {
  users,
  childProfiles,
  learningModules,
  childProgress,
  achievements,
  childAchievements,
  forumCategories,
  forumPosts,
  localEvents,
  destinations,
  userLocations,
  type User,
  type UpsertUser,
  type ChildProfile,
  type InsertChildProfile,
  type LearningModule,
  type InsertLearningModule,
  type ChildProgress,
  type Achievement,
  type ChildAchievement,
  type ForumCategory,
  type ForumPost,
  type InsertForumPost,
  type LocalEvent,
  type InsertLocalEvent,
  type Destination,
  type UserLocation,
  type InsertUserLocation,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Child Profile operations
  getChildProfiles(parentId: string): Promise<ChildProfile[]>;
  createChildProfile(parentId: string, profile: InsertChildProfile): Promise<ChildProfile>;
  updateChildProfile(childId: string, updates: Partial<InsertChildProfile>): Promise<ChildProfile | undefined>;

  // Learning Module operations
  getLearningModules(subject?: string, gradeLevel?: string): Promise<LearningModule[]>;
  getLearningModule(id: string): Promise<LearningModule | undefined>;
  createLearningModule(module: InsertLearningModule): Promise<LearningModule>;

  // Progress operations
  getChildProgress(childId: string): Promise<ChildProgress[]>;
  updateProgress(childId: string, moduleId: string, updates: Partial<ChildProgress>): Promise<ChildProgress>;

  // Achievement operations
  getAchievements(): Promise<Achievement[]>;
  getChildAchievements(childId: string): Promise<ChildAchievement[]>;
  awardAchievement(childId: string, achievementId: string, location?: string): Promise<ChildAchievement>;

  // Forum operations
  getForumCategories(): Promise<ForumCategory[]>;
  getForumPosts(categoryId: string): Promise<ForumPost[]>;
  createForumPost(authorId: string, post: InsertForumPost): Promise<ForumPost>;

  // Event operations
  getLocalEvents(location?: string): Promise<LocalEvent[]>;
  createLocalEvent(organizerId: string, event: InsertLocalEvent): Promise<LocalEvent>;

  // Destination operations
  getDestinations(): Promise<Destination[]>;
  getPopularDestinations(): Promise<Destination[]>;

  // Location operations
  getUserLocation(userId: string): Promise<UserLocation | undefined>;
  updateUserLocation(userId: string, location: InsertUserLocation): Promise<UserLocation>;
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

  // Child Profile operations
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

  // Learning Module operations
  async getLearningModules(subject?: string, gradeLevel?: string): Promise<LearningModule[]> {
    const query = db.select().from(learningModules);
    
    const conditions = [];
    if (subject) conditions.push(eq(learningModules.subject, subject));
    if (gradeLevel) conditions.push(eq(learningModules.gradeLevel, gradeLevel));
    
    if (conditions.length > 0) {
      return query.where(and(...conditions));
    }
    
    return query;
  }

  async getLearningModule(id: string): Promise<LearningModule | undefined> {
    const [module] = await db.select().from(learningModules).where(eq(learningModules.id, id));
    return module;
  }

  async createLearningModule(module: InsertLearningModule): Promise<LearningModule> {
    const [created] = await db
      .insert(learningModules)
      .values(module)
      .returning();
    return created;
  }

  // Progress operations
  async getChildProgress(childId: string): Promise<ChildProgress[]> {
    return db.select().from(childProgress).where(eq(childProgress.childId, childId));
  }

  async updateProgress(childId: string, moduleId: string, updates: Partial<ChildProgress>): Promise<ChildProgress> {
    const [existing] = await db
      .select()
      .from(childProgress)
      .where(and(eq(childProgress.childId, childId), eq(childProgress.moduleId, moduleId)));

    if (existing) {
      const [updated] = await db
        .update(childProgress)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(childProgress.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(childProgress)
        .values({ childId, moduleId, ...updates })
        .returning();
      return created;
    }
  }

  // Achievement operations
  async getAchievements(): Promise<Achievement[]> {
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

  // Forum operations
  async getForumCategories(): Promise<ForumCategory[]> {
    return db.select().from(forumCategories).where(eq(forumCategories.isActive, true));
  }

  async getForumPosts(categoryId: string): Promise<ForumPost[]> {
    return db
      .select()
      .from(forumPosts)
      .where(eq(forumPosts.categoryId, categoryId))
      .orderBy(desc(forumPosts.createdAt));
  }

  async createForumPost(authorId: string, post: InsertForumPost): Promise<ForumPost> {
    const [created] = await db
      .insert(forumPosts)
      .values({ ...post, authorId })
      .returning();
    
    // Update category post count
    await db
      .update(forumCategories)
      .set({ postCount: sql`${forumCategories.postCount} + 1` })
      .where(eq(forumCategories.id, post.categoryId));

    return created;
  }

  // Event operations
  async getLocalEvents(location?: string): Promise<LocalEvent[]> {
    const query = db
      .select()
      .from(localEvents)
      .where(eq(localEvents.isActive, true))
      .orderBy(localEvents.eventDate);

    if (location) {
      return query.where(eq(localEvents.location, location));
    }

    return query;
  }

  async createLocalEvent(organizerId: string, event: InsertLocalEvent): Promise<LocalEvent> {
    const [created] = await db
      .insert(localEvents)
      .values({ ...event, organizerId })
      .returning();
    return created;
  }

  // Destination operations
  async getDestinations(): Promise<Destination[]> {
    return db.select().from(destinations);
  }

  async getPopularDestinations(): Promise<Destination[]> {
    return db
      .select()
      .from(destinations)
      .where(eq(destinations.isPopular, true))
      .limit(6);
  }

  // Location operations
  async getUserLocation(userId: string): Promise<UserLocation | undefined> {
    const [location] = await db
      .select()
      .from(userLocations)
      .where(and(eq(userLocations.userId, userId), eq(userLocations.isCurrentLocation, true)));
    return location;
  }

  async updateUserLocation(userId: string, location: InsertUserLocation): Promise<UserLocation> {
    // Mark all other locations as not current
    await db
      .update(userLocations)
      .set({ isCurrentLocation: false })
      .where(eq(userLocations.userId, userId));

    const [updated] = await db
      .insert(userLocations)
      .values({ ...location, userId })
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
