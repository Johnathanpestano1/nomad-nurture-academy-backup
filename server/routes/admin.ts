import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replitAuth";
import { db } from "../db";
import { users, children, userSubscriptions, activityCompletions, aiUsageLog, worldschoolingActivities } from "@shared/schema";
import { eq, and, sql, desc, count, sum, avg, gte, lte } from "drizzle-orm";
import { z } from "zod";

// Admin authentication middleware
export const requireAdmin = async (req: Request, res: Response, next: any) => {
  try {
    // First check if user is authenticated
    if (!req.isAuthenticated() || !req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    // Get user from database to check role
    const userId = (req.user as any)?.claims?.sub;
    if (!userId) {
      return res.status(401).json({ message: "User ID not found" });
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId));

    if (!user || user.role !== 'admin') {
      console.log(`[ADMIN ACCESS DENIED] User ${userId} (role: ${user?.role || 'none'}) attempted admin access`);
      return res.status(403).json({ message: "Admin access required" });
    }

    console.log(`[ADMIN ACCESS] User ${user.email} accessing admin endpoint: ${req.method} ${req.originalUrl}`);
    next();
  } catch (error) {
    console.error('[ADMIN AUTH ERROR]', error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Admin route setup
export function setupAdminRoutes(app: Express) {
  // Admin dashboard overview
  app.get("/api/admin/overview", isAuthenticated, requireAdmin, async (req: Request, res: Response) => {
    try {
      // Get key metrics
      const [userCount] = await db
        .select({ count: count() })
        .from(users);

      const [childCount] = await db
        .select({ count: count() })
        .from(children);

      const [activeSubscriptions] = await db
        .select({ count: count() })
        .from(userSubscriptions)
        .where(eq(userSubscriptions.status, 'active'));

      const [totalRevenue] = await db
        .select({ total: sum(userSubscriptions.monthlyAmount) })
        .from(userSubscriptions)
        .where(eq(userSubscriptions.status, 'active'));

      // Recent activity completions
      const recentActivities = await db
        .select({
          childName: children.name,
          activityTitle: worldschoolingActivities.title,
          completedAt: activityCompletions.completedAt,
          parentReflection: activityCompletions.parentReflection
        })
        .from(activityCompletions)
        .leftJoin(children, eq(activityCompletions.childId, children.id))
        .leftJoin(worldschoolingActivities, eq(activityCompletions.activityId, worldschoolingActivities.id))
        .orderBy(desc(activityCompletions.completedAt))
        .limit(10);

      // Recent user signups
      const recentUsers = await db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          subscriptionStatus: users.subscriptionStatus,
          createdAt: users.createdAt
        })
        .from(users)
        .orderBy(desc(users.createdAt))
        .limit(10);

      res.json({
        metrics: {
          totalUsers: userCount.count,
          totalChildren: childCount.count,
          activeSubscriptions: activeSubscriptions.count,
          monthlyRevenue: totalRevenue.total || 0
        },
        recentActivities,
        recentUsers
      });
    } catch (error) {
      console.error('[ADMIN OVERVIEW ERROR]', error);
      res.status(500).json({ message: "Failed to load admin overview" });
    }
  });

  // User management endpoints
  app.get("/api/admin/users", isAuthenticated, requireAdmin, async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const search = req.query.search as string;
      const role = req.query.role as string;

      let query = db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          role: users.role,
          subscriptionStatus: users.subscriptionStatus,
          currentLocation: users.currentLocation,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt
        })
        .from(users);

      // Apply filters
      if (search) {
        query = query.where(sql`${users.name} ILIKE ${`%${search}%`} OR ${users.email} ILIKE ${`%${search}%`}`);
      }
      if (role) {
        query = query.where(eq(users.role, role));
      }

      const userList = await query
        .orderBy(desc(users.createdAt))
        .limit(limit)
        .offset((page - 1) * limit);

      // Get total count for pagination
      const [totalCount] = await db
        .select({ count: count() })
        .from(users);

      res.json({
        users: userList,
        pagination: {
          page,
          limit,
          total: totalCount.count,
          pages: Math.ceil(totalCount.count / limit)
        }
      });
    } catch (error) {
      console.error('[ADMIN USERS ERROR]', error);
      res.status(500).json({ message: "Failed to load users" });
    }
  });

  // Individual user details
  app.get("/api/admin/users/:userId", isAuthenticated, requireAdmin, async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;

      // Get user details
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, userId));

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Get user's children
      const userChildren = await db
        .select()
        .from(children)
        .where(eq(children.parentId, userId));

      // Get user's subscriptions
      const subscriptions = await db
        .select()
        .from(userSubscriptions)
        .where(eq(userSubscriptions.userId, userId))
        .orderBy(desc(userSubscriptions.createdAt));

      // Get recent activity completions
      const childIds = userChildren.map(c => c.id);
      let recentActivities = [];
      
      if (childIds.length > 0) {
        recentActivities = await db
          .select({
            childName: children.name,
            activityTitle: worldschoolingActivities.title,
            completedAt: activityCompletions.completedAt,
            evidence: activityCompletions.evidence,
            location: activityCompletions.location
          })
          .from(activityCompletions)
          .leftJoin(children, eq(activityCompletions.childId, children.id))
          .leftJoin(worldschoolingActivities, eq(activityCompletions.activityId, worldschoolingActivities.id))
          .where(sql`${activityCompletions.childId} = ANY(${childIds})`)
          .orderBy(desc(activityCompletions.completedAt))
          .limit(20);
      }

      res.json({
        user,
        children: userChildren,
        subscriptions,
        recentActivities
      });
    } catch (error) {
      console.error('[ADMIN USER DETAILS ERROR]', error);
      res.status(500).json({ message: "Failed to load user details" });
    }
  });

  // Analytics endpoints
  app.get("/api/admin/analytics/revenue", isAuthenticated, requireAdmin, async (req: Request, res: Response) => {
    try {
      const period = req.query.period as string || '30d';
      
      // Calculate date range
      const now = new Date();
      let startDate: Date;
      
      switch (period) {
        case '7d':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case '30d':
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case '90d':
          startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
          break;
        case '1y':
          startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
          break;
        default:
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      }

      // Revenue metrics
      const [totalRevenue] = await db
        .select({ total: sum(userSubscriptions.monthlyAmount) })
        .from(userSubscriptions)
        .where(and(
          eq(userSubscriptions.status, 'active'),
          gte(userSubscriptions.createdAt, startDate)
        ));

      const [mrr] = await db
        .select({ mrr: sum(userSubscriptions.monthlyAmount) })
        .from(userSubscriptions)
        .where(eq(userSubscriptions.status, 'active'));

      // Plan distribution
      const planDistribution = await db
        .select({
          plan: userSubscriptions.planId,
          count: count(),
          revenue: sum(userSubscriptions.monthlyAmount)
        })
        .from(userSubscriptions)
        .where(eq(userSubscriptions.status, 'active'))
        .groupBy(userSubscriptions.planId);

      // Revenue trends (daily for last 30 days)
      const revenueTrends = await db
        .select({
          date: sql<string>`DATE(${userSubscriptions.createdAt})`,
          revenue: sum(userSubscriptions.monthlyAmount),
          count: count()
        })
        .from(userSubscriptions)
        .where(and(
          eq(userSubscriptions.status, 'active'),
          gte(userSubscriptions.createdAt, startDate)
        ))
        .groupBy(sql`DATE(${userSubscriptions.createdAt})`)
        .orderBy(sql`DATE(${userSubscriptions.createdAt})`);

      res.json({
        totalRevenue: totalRevenue.total || 0,
        mrr: mrr.mrr || 0,
        planDistribution,
        revenueTrends
      });
    } catch (error) {
      console.error('[ADMIN REVENUE ANALYTICS ERROR]', error);
      res.status(500).json({ message: "Failed to load revenue analytics" });
    }
  });

  app.get("/api/admin/analytics/users", isAuthenticated, requireAdmin, async (req: Request, res: Response) => {
    try {
      const period = req.query.period as string || '30d';
      
      // Calculate date range
      const now = new Date();
      let startDate: Date;
      
      switch (period) {
        case '7d':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case '30d':
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case '90d':
          startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
          break;
        case '1y':
          startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
          break;
        default:
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      }

      // User growth metrics
      const [totalUsers] = await db
        .select({ count: count() })
        .from(users);

      const [newUsers] = await db
        .select({ count: count() })
        .from(users)
        .where(gte(users.createdAt, startDate));

      // Daily user signups
      const userGrowth = await db
        .select({
          date: sql<string>`DATE(${users.createdAt})`,
          newUsers: count()
        })
        .from(users)
        .where(gte(users.createdAt, startDate))
        .groupBy(sql`DATE(${users.createdAt})`)
        .orderBy(sql`DATE(${users.createdAt})`);

      // User roles distribution
      const userRoles = await db
        .select({
          role: users.role,
          count: count()
        })
        .from(users)
        .groupBy(users.role);

      // Geographic distribution
      const geographic = await db
        .select({
          location: sql<string>`${users.currentLocation}->>'country'`,
          count: count()
        })
        .from(users)
        .where(sql`${users.currentLocation}->>'country' IS NOT NULL`)
        .groupBy(sql`${users.currentLocation}->>'country'`)
        .orderBy(desc(count()))
        .limit(10);

      res.json({
        totalUsers: totalUsers.count,
        newUsers: newUsers.count,
        userGrowth,
        userRoles,
        geographic
      });
    } catch (error) {
      console.error('[ADMIN USER ANALYTICS ERROR]', error);
      res.status(500).json({ message: "Failed to load user analytics" });
    }
  });

  // Platform health and monitoring
  app.get("/api/admin/health", isAuthenticated, requireAdmin, async (req: Request, res: Response) => {
    try {
      // Database connection test
      const dbHealthy = await db
        .select({ count: count() })
        .from(users)
        .then(() => true)
        .catch(() => false);

      // Check recent activity
      const [recentActivity] = await db
        .select({ count: count() })
        .from(activityCompletions)
        .where(gte(activityCompletions.completedAt, new Date(Date.now() - 24 * 60 * 60 * 1000)));

      // System metrics
      const systemHealth = {
        database: dbHealthy,
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        recentActivity: recentActivity.count,
        timestamp: new Date().toISOString()
      };

      res.json(systemHealth);
    } catch (error) {
      console.error('[ADMIN HEALTH CHECK ERROR]', error);
      res.status(500).json({ 
        message: "Health check failed",
        database: false,
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
      });
    }
  });

  // Content management
  app.get("/api/admin/content/activities", isAuthenticated, requireAdmin, async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const subject = req.query.subject as string;
      const destination = req.query.destination as string;

      let query = db
        .select({
          id: worldschoolingActivities.id,
          title: worldschoolingActivities.title,
          description: worldschoolingActivities.description,
          age: worldschoolingActivities.age,
          subject: worldschoolingActivities.subject,
          destination: worldschoolingActivities.destination,
          duration: worldschoolingActivities.duration,
          difficulty: worldschoolingActivities.difficulty,
          createdAt: worldschoolingActivities.createdAt
        })
        .from(worldschoolingActivities);

      // Apply filters
      if (subject) {
        query = query.where(eq(worldschoolingActivities.subject, subject));
      }
      if (destination) {
        query = query.where(eq(worldschoolingActivities.destination, destination));
      }

      const activities = await query
        .orderBy(desc(worldschoolingActivities.createdAt))
        .limit(limit)
        .offset((page - 1) * limit);

      // Get total count
      const [totalCount] = await db
        .select({ count: count() })
        .from(worldschoolingActivities);

      res.json({
        activities,
        pagination: {
          page,
          limit,
          total: totalCount.count,
          pages: Math.ceil(totalCount.count / limit)
        }
      });
    } catch (error) {
      console.error('[ADMIN CONTENT ERROR]', error);
      res.status(500).json({ message: "Failed to load content" });
    }
  });

  // User role management
  app.patch("/api/admin/users/:userId/role", isAuthenticated, requireAdmin, async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;
      const { role } = req.body;

      if (!['parent', 'admin'].includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
      }

      await db
        .update(users)
        .set({ role, updatedAt: new Date() })
        .where(eq(users.id, userId));

      console.log(`[ADMIN] User ${userId} role changed to ${role} by admin`);
      
      res.json({ message: "User role updated successfully" });
    } catch (error) {
      console.error('[ADMIN ROLE UPDATE ERROR]', error);
      res.status(500).json({ message: "Failed to update user role" });
    }
  });

  // Support and customer service helpers
  app.get("/api/admin/support/recent-issues", isAuthenticated, requireAdmin, async (req: Request, res: Response) => {
    try {
      // Get users with potential issues (failed payments, inactive accounts, etc.)
      const usersWithIssues = await db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          subscriptionStatus: users.subscriptionStatus,
          createdAt: users.createdAt,
          lastLogin: users.updatedAt
        })
        .from(users)
        .where(sql`${users.subscriptionStatus} IN ('past_due', 'canceled', 'incomplete')`)
        .orderBy(desc(users.updatedAt))
        .limit(50);

      // Get recent error patterns (placeholder - would connect to actual error tracking)
      const errorPatterns = [
        { type: 'payment_failed', count: 3, lastOccurred: new Date() },
        { type: 'auth_error', count: 1, lastOccurred: new Date() },
        { type: 'content_load_failed', count: 2, lastOccurred: new Date() }
      ];

      res.json({
        usersWithIssues,
        errorPatterns
      });
    } catch (error) {
      console.error('[ADMIN SUPPORT ERROR]', error);
      res.status(500).json({ message: "Failed to load support data" });
    }
  });
}