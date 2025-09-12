# Complete Database Schema & API Implementation

```typescript
// src/lib/database/schema.ts - Complete Database Schema
import { pgTable, uuid, text, integer, timestamp, date, jsonb, boolean, decimal, index } from 'drizzle-orm/pg-core';

// Core family and user tables
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: text('email').unique().notNull(),
  name: text('name'),
  role: text('role').default('parent'), // parent, admin
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

export const families = pgTable('families', {
  id: uuid('id').defaultRandom().primaryKey(),
  parentId: uuid('parent_id').references(() => users.id).notNull(),
  familyName: text('family_name').notNull(),
  learningPhilosophy: text('learning_philosophy'), // Traditional/Exploratory/Balanced
  realWorldPriority: integer('real_world_priority'), // 1-5 scale
  subscriptionTier: text('subscription_tier').default('explorer'), // explorer, global_citizen
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

export const children = pgTable('children', {
  id: uuid('id').defaultRandom().primaryKey(),
  familyId: uuid('family_id').references(() => families.id),
  name: text('name').notNull(),
  birthDate: date('birth_date'),
  currentAge: integer('current_age'),
  learningStyle: text('learning_style'), // visual/auditory/kinesthetic/reading
  screenTimeLimitMinutes: integer('screen_time_limit_minutes').default(120),
  subscriptionTier: text('subscription_tier').default('explorer'),
  wellbeingSettings: jsonb('wellbeing_settings'),
  voiceEnabled: boolean('voice_enabled').default(false),
  createdAt: timestamp('created_at').defaultNow()
});

// Subscription and billing tables
export const subscriptions = pgTable('subscriptions', {
  id: uuid('id').defaultRandom().primaryKey(),
  familyId: uuid('family_id').references(() => families.id),
  stripeCustomerId: text('stripe_customer_id'),
  stripeSubscriptionId: text('stripe_subscription_id').unique(),
  planType: text('plan_type').notNull(), // explorer, global_citizen
  status: text('status').notNull(), // active, trialing, canceled, past_due
  currentPeriodStart: timestamp('current_period_start'),
  currentPeriodEnd: timestamp('current_period_end'),
  trialEndsAt: timestamp('trial_ends_at'),
  canceledAt: timestamp('canceled_at'),
  childrenIncluded: integer('children_included').default(1),
  monthlyAmount: integer('monthly_amount_cents'),
  billingPeriod: text('billing_period').default('monthly'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

// Curriculum and learning content
export const curriculumWeeks = pgTable('curriculum_weeks', {
  id: uuid('id').defaultRandom().primaryKey(),
  ageGroup: text('age_group').notNull(), // 2-4, 5-7, 8-10, 11-12
  weekNumber: integer('week_number').notNull(),
  subject: text('subject').notNull(), // Math, Reading, Science, etc.
  theme: text('theme').notNull(),
  objectives: jsonb('objectives').notNull(),
  isOfflineReady: boolean('is_offline_ready').default(true),
  contentPackSize: integer('content_pack_size'), // bytes
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

export const dailyActivities = pgTable('daily_activities', {
  id: uuid('id').defaultRandom().primaryKey(),
  weekId: uuid('week_id').references(() => curriculumWeeks.id),
  dayNumber: integer('day_number').notNull(), // 1-7
  activityTitle: text('activity_title').notNull(),
  description: text('description').notNull(),
  materials: jsonb('materials').notNull().default('[]'),
  instructions: jsonb('instructions').notNull().default('[]'),
  estimatedTimeMinutes: integer('estimated_time_minutes').notNull(),
  difficulty: integer('difficulty'), // 1-5
  isOfflineCapable: boolean('is_offline_capable').default(true),
  requiresAdultSupervision: boolean('requires_adult_supervision').default(false),
  offlinePackId: text('offline_pack_id'),
  learningObjectives: jsonb('learning_objectives').notNull().default('[]'),
  successCriteria: text('success_criteria'),
  createdAt: timestamp('created_at').defaultNow()
});

// Progress tracking and gamification
export const childProgress = pgTable('child_progress', {
  id: uuid('id').defaultRandom().primaryKey(),
  childId: uuid('child_id').references(() => children.id),
  activityId: uuid('activity_id').references(() => dailyActivities.id),
  completedAt: timestamp('completed_at').defaultNow(),
  rating: integer('rating'), // 1-5
  timeSpentMinutes: integer('time_spent_minutes'),
  notes: text('notes'),
  evidence: jsonb('evidence').default('{}'), // photos, recordings, etc.
  completionStatus: text('completion_status').default('completed'),
  syncStatus: text('sync_status').default('pending'), // for offline sync
  pointsEarned: integer('points_earned').default(0),
  badgesEarned: jsonb('badges_earned').default('[]'),
  createdAt: timestamp('created_at').defaultNow()
});

export const childStats = pgTable('child_stats', {
  id: uuid('id').defaultRandom().primaryKey(),
  childId: uuid('child_id').references(() => children.id).unique(),
  totalActivities: integer('total_activities').default(0),
  currentStreak: integer('current_streak').default(0),
  longestStreak: integer('longest_streak').default(0),
  favoriteSubject: text('favorite_subject'),
  totalBadges: integer('total_badges').default(0),
  level: integer('level').default(1),
  points: integer('points').default(0),
  lastActiveDate: date('last_active_date').defaultNow(),
  streakFreezeCount: integer('streak_freeze_count').default(0),
  engagementScore: integer('engagement_score').default(50),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

export const achievements = pgTable('achievements', {
  id: uuid('id').defaultRandom().primaryKey(),
  childId: uuid('child_id').references(() => children.id),
  achievementType: text('achievement_type').notNull(), // badge, streak, milestone
  title: text('title').notNull(),
  description: text('description').notNull(),
  icon: text('icon').notNull(), // emoji or icon identifier
  earnedAt: timestamp('earned_at').defaultNow(),
  ageGroup: text('age_group'),
  rarity: text('rarity').default('common'), // common, rare, legendary
  metadata: jsonb('metadata').default('{}'),
  createdAt: timestamp('created_at').defaultNow()
});

// Voice learning and safety
export const voiceSessions = pgTable('voice_sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  childId: uuid('child_id').references(() => children.id),
  subject: text('subject'),
  instructions: text('instructions'),
  maxDurationSeconds: integer('max_duration_seconds'),
  actualDurationSeconds: integer('actual_duration_seconds'),
  conversationTurns: integer('conversation_turns').default(0),
  status: text('status').default('active'), // active, completed, interrupted
  safetyFlags: jsonb('safety_flags').default('[]'),
  learningTopics: jsonb('learning_topics').default('[]'),
  startedAt: timestamp('started_at').defaultNow(),
  completedAt: timestamp('completed_at')
});

export const parentalConsent = pgTable('parental_consent', {
  id: uuid('id').defaultRandom().primaryKey(),
  familyId: uuid('family_id').references(() => families.id),
  childId: uuid('child_id').references(() => children.id),
  consentType: text('consent_type').notNull(), // voice_interaction, data_processing, safety_monitoring
  granted: boolean('granted').default(false),
  grantedAt: timestamp('granted_at').defaultNow(),
  expiresAt: timestamp('expires_at'),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  metadata: jsonb('metadata').default('{}'),
  createdAt: timestamp('created_at').defaultNow()
});

export const safetyIncidents = pgTable('safety_incidents', {
  id: uuid('id').defaultRandom().primaryKey(),
  childId: uuid('child_id').references(() => children.id),
  sessionId: uuid('session_id').references(() => voiceSessions.id),
  incidentType: text('incident_type').notNull(), // inappropriate_content, personal_info, emotional_distress
  severity: text('severity').default('medium'), // low, medium, high, critical
  description: text('description'),
  content: text('content'), // flagged content (truncated)
  autoResolved: boolean('auto_resolved').default(true),
  reviewedBy: uuid('reviewed_by').references(() => users.id),
  reviewedAt: timestamp('reviewed_at'),
  metadata: jsonb('metadata').default('{}'),
  createdAt: timestamp('created_at').defaultNow()
});

// Wellbeing and emotional intelligence
export const moodCheckins = pgTable('mood_checkins', {
  id: uuid('id').defaultRandom().primaryKey(),
  childId: uuid('child_id').references(() => children.id),
  mood: text('mood').notNull(), // happy, sad, excited, tired, etc.
  energy: integer('energy'), // 1-5 scale
  notes: text('notes'),
  checkinTime: timestamp('checkin_time').defaultNow(),
  streakDay: integer('streak_day').default(1)
});

// Indexes for performance
export const childProgressChildIdIndex = index('child_progress_child_id_idx').on(childProgress.childId);
export const achievementsChildIdIndex = index('achievements_child_id_idx').on(achievements.childId);
export const voiceSessionsChildIdIndex = index('voice_sessions_child_id_idx').on(voiceSessions.childId);
export const subscriptionsStripeIdIndex = index('subscriptions_stripe_id_idx').on(subscriptions.stripeSubscriptionId);
```

---

```typescript
// src/pages/api/parent/dashboard.ts - Comprehensive Dashboard API
import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]';
import { db } from '../../../lib/database/connection';
import { 
  families, 
  children, 
  childStats, 
  childProgress, 
  achievements, 
  safetyIncidents, 
  subscriptions,
  voiceSessions,
  dailyActivities,
  curriculumWeeks
} from '../../../lib/database/schema';
import { eq, desc, gte, count, avg, sql } from 'drizzle-orm';

interface FamilyDashboardData {
  children: ChildDashboardData[];
  familyInsights: FamilyInsights;
  safetyAlerts: SafetyAlert[];
  subscriptionStatus: SubscriptionStatus;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<FamilyDashboardData | { error: string }>
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session?.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { familyId, timeRange = 'week' } = req.query;

    // Get family info
    const [family] = await db
      .select()
      .from(families)
      .where(eq(families.id, familyId as string))
      .limit(1);

    if (!family) {
      return res.status(404).json({ error: 'Family not found' });
    }

    // Get subscription status
    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.familyId, family.id))
      .orderBy(desc(subscriptions.createdAt))
      .limit(1);

    const subscriptionStatus: SubscriptionStatus = {
      planType: subscription?.planType || 'explorer',
      status: subscription?.status || 'active',
      trialDaysRemaining: subscription?.trialEndsAt 
        ? Math.max(0, Math.ceil((new Date(subscription.trialEndsAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
        : 0,
      currentPeriodEnd: subscription?.currentPeriodEnd,
      monthlyAmount: subscription?.monthlyAmount || 0
    };

    // Get family children
    const familyChildren = await db
      .select()
      .from(children)
      .where(eq(children.familyId, family.id));

    // Build dashboard data for each child
    const childrenData: ChildDashboardData[] = [];
    
    for (const child of familyChildren) {
      const childData = await buildChildDashboard(child, timeRange as string);
      childrenData.push(childData);
    }

    // Calculate family insights
    const familyInsights = calculateFamilyInsights(childrenData, timeRange as string);

    // Get safety alerts
    const safetyAlerts = await getSafetyAlerts(family.id);

    const dashboardData: FamilyDashboardData = {
      children: childrenData,
      familyInsights,
      safetyAlerts,
      subscriptionStatus
    };

    res.json(dashboardData);

  } catch (error) {
    console.error('Dashboard API error:', error);
    res.status(500).json({ error: 'Failed to load dashboard data' });
  }
}

async function buildChildDashboard(child: any, timeRange: string): Promise<ChildDashboardData> {
  const timeRangeStart = getTimeRangeStart(timeRange);
  
  // Get child stats
  const [stats] = await db
    .select()
    .from(childStats)
    .where(eq(childStats.childId, child.id))
    .limit(1);

  // Get recent progress
  const recentProgress = await db
    .select({
      id: childProgress.id,
      activityId: childProgress.activityId,
      rating: childProgress.rating,
      completedAt: childProgress.completedAt,
      timeSpentMinutes: childProgress.timeSpentMinutes,
      pointsEarned: childProgress.pointsEarned,
      activity: {
        title: dailyActivities.activityTitle,
        subject: curriculumWeeks.subject
      }
    })
    .from(childProgress)
    .leftJoin(dailyActivities, eq(childProgress.activityId, dailyActivities.id))
    .leftJoin(curriculumWeeks, eq(dailyActivities.weekId, curriculumWeeks.id))
    .where(
      eq(childProgress.childId, child.id) &&
      gte(childProgress.completedAt, timeRangeStart)
    )
    .orderBy(desc(childProgress.completedAt))
    .limit(20);

  // Get current week progress
  const currentWeek = await getCurrentWeekProgress(child.id);

  // Calculate engagement metrics
  const engagement = calculateEngagementMetrics(stats, recentProgress);

  // Get voice usage (if applicable)
  const voiceUsage = await getVoiceUsage(child.id, timeRangeStart);

  // Get safety status
  const safetyStatus = await getChildSafetyStatus(child.id);

  return {
    child: {
      id: child.id,
      name: child.name,
      birthDate: child.birthDate,
      currentAge: child.currentAge || calculateAge(child.birthDate),
      subscriptionTier: child.subscriptionTier,
      avatar: null // Can be added later
    },
    stats: {
      totalActivities: stats?.totalActivities || 0,
      currentStreak: stats?.currentStreak || 0,
      totalBadges: stats?.totalBadges || 0,
      level: stats?.level || 1,
      points: stats?.points || 0,
      weeklyActivities: recentProgress.length,
      engagementScore: stats?.engagementScore || 50,
      longestStreak: stats?.longestStreak || 0,
      favoriteSubject: stats?.favoriteSubject || 'Math'
    },
    currentWeek,
    recentActivities: recentProgress.map(p => ({
      id: p.id,
      title: p.activity?.title || 'Learning Activity',
      subject: p.activity?.subject || 'General',
      rating: p.rating || 3,
      completedAt: p.completedAt.toISOString(),
      timeSpentMinutes: p.timeSpentMinutes || 0,
      pointsEarned: p.pointsEarned || 0
    })),
    engagement,
    voiceUsage: voiceUsage || { used: 0, limit: 0, totalMinutes: 0 },
    safetyStatus
  };
}

function calculateEngagementMetrics(stats: any, recentActivities: any[]): EngagementMetrics {
  if (!stats || recentActivities.length === 0) {
    return {
      overallScore: 50,
      consistency: 50,
      completion: 50,
      enjoyment: 50,
      progression: 50,
      recommendations: ['Start with some fun activities to build engagement!'],
      trend: 'stable'
    };
  }

  // Calculate engagement factors
  const consistency = Math.min((stats.currentStreak / 7) * 100, 100);
  const completion = Math.min((recentActivities.length / 7) * 100, 100);
  const enjoyment = recentActivities.length > 0 
    ? (recentActivities.reduce((sum, a) => sum + (a.rating || 3), 0) / recentActivities.length) * 20 
    : 50;
  const progression = Math.min((stats.points / 1000) * 100, 100);

  const overallScore = Math.round((consistency + completion + enjoyment + progression) / 4);

  const recommendations = generateEngagementRecommendations(overallScore, {
    consistency: consistency / 100,
    completion: completion / 100,
    enjoyment: enjoyment / 100,
    progression: progression / 100
  });

  return {
    overallScore,
    consistency: Math.round(consistency),
    completion: Math.round(completion),
    enjoyment: Math.round(enjoyment),
    progression: Math.round(progression),
    recommendations,
    trend: overallScore >= stats.engagementScore ? 'improving' : 'declining'
  };
}

function generateEngagementRecommendations(score: number, factors: any): string[] {
  const recommendations: string[] = [];
  
  if (score >= 80) {
    recommendations.push('🌟 Excellent engagement! Keep up the amazing work!');
  } else if (score >= 60) {
    recommendations.push('📈 Good progress! Here are some ways to boost engagement:');
  } else {
    recommendations.push('💡 Let\'s make learning more exciting:');
  }

  if (factors.consistency < 0.5) {
    recommendations.push('🗓️ Try setting a consistent daily learning time');
  }
  
  if (factors.enjoyment < 0.6) {
    recommendations.push('🎨 Explore subjects that spark more interest');
    recommendations.push('🎮 Try more hands-on and interactive activities');
  }
  
  if (factors.completion < 0.4) {
    recommendations.push('⏰ Consider shorter, more frequent learning sessions');
    recommendations.push('🎯 Set smaller, achievable daily goals');
  }

  if (factors.progression < 0.3) {
    recommendations.push('🏆 Focus on activities that build confidence');
    recommendations.push('📚 Review fundamentals before moving to advanced topics');
  }

  return recommendations;
}

async function getCurrentWeekProgress(childId: string) {
  // Simplified - in real implementation, this would calculate based on curriculum
  // and child's current learning path
  return {
    weekNumber: 1,
    theme: 'Numbers and Counting',
    totalActivities: 7,
    completedActivities: 3,
    progressPercentage: 43
  };
}

async function getVoiceUsage(childId: string, timeStart: Date) {
  const sessions = await db
    .select({
      count: count(),
      totalDuration: sql<number>`sum(${voiceSessions.actualDurationSeconds})`
    })
    .from(voiceSessions)
    .where(
      eq(voiceSessions.childId, childId) &&
      gte(voiceSessions.startedAt, timeStart)
    );

  if (sessions.length === 0) return null;

  return {
    used: sessions[0].count || 0,
    limit: 6, // Daily limit based on age
    totalMinutes: Math.round((sessions[0].totalDuration || 0) / 60)
  };
}

async function getChildSafetyStatus(childId: string): Promise<SafetyStatus> {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  
  const incidents = await db
    .select()
    .from(safetyIncidents)
    .where(
      eq(safetyIncidents.childId, childId) &&
      gte(safetyIncidents.createdAt, weekAgo)
    )
    .orderBy(desc(safetyIncidents.createdAt));

  const consents = await db
    .select()
    .from(parentalConsent)
    .where(eq(parentalConsent.childId, childId));

  return {
    status: incidents.length > 0 ? 'attention' : 'good',
    recentIncidents: incidents.length,
    activeConsents: consents.map(c => c.consentType),
    lastReview: incidents[0]?.createdAt || null
  };
}

function calculateFamilyInsights(childrenData: ChildDashboardData[], timeRange: string): FamilyInsights {
  const totalActivities = childrenData.reduce((sum, child) => sum + child.stats.weeklyActivities, 0);
  const activeStreaks = childrenData.filter(child => child.stats.currentStreak > 0).length;
  const averageEngagement = childrenData.length > 0 
    ? Math.round(childrenData.reduce((sum, child) => sum + child.engagement.overallScore, 0) / childrenData.length)
    : 0;

  return {
    totalActivitiesThisWeek: totalActivities,
    activeStreaks,
    averageEngagement,
    weeklyActivityTrend: 5, // Placeholder - calculate based on historical data
    streakTrend: 2,
    engagementTrend: 3
  };
}

async function getSafetyAlerts(familyId: string): Promise<SafetyAlert[]> {
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  
  // Get recent safety incidents for all family children
  const incidents = await db
    .select({
      incident: safetyIncidents,
      child: children
    })
    .from(safetyIncidents)
    .leftJoin(children, eq(safetyIncidents.childId, children.id))
    .leftJoin(families, eq(children.familyId, families.id))
    .where(
      eq(families.id, familyId) &&
      gte(safetyIncidents.createdAt, dayAgo) &&
      eq(safetyIncidents.autoResolved, false)
    )
    .orderBy(desc(safetyIncidents.createdAt));

  return incidents.map(record => ({
    id: record.incident.id,
    title: `Safety Alert for ${record.child?.name}`,
    message: record.incident.description || 'Content monitoring detected potential concern',
    severity: record.incident.severity as 'low' | 'medium' | 'high',
    childId: record.incident.childId,
    timestamp: record.incident.createdAt.toISOString()
  }));
}

function getTimeRangeStart(timeRange: string): Date {
  const now = new Date();
  switch (timeRange) {
    case 'week':
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    case 'month':
      return new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    case 'quarter':
      return new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
    default:
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  }
}

function calculateAge(birthDate: string): number {
  return new Date().getFullYear() - new Date(birthDate).getFullYear();
}

// Type definitions
interface ChildDashboardData {
  child: {
    id: string;
    name: string;
    birthDate: string;
    currentAge: number;
    subscriptionTier: string;
    avatar?: string;
  };
  stats: {
    totalActivities: number;
    currentStreak: number;
    totalBadges: number;
    level: number;
    points: number;
    weeklyActivities: number;
    engagementScore: number;
    longestStreak: number;
    favoriteSubject: string;
  };
  currentWeek: {
    weekNumber: number;
    theme: string;
    totalActivities: number;
    completedActivities: number;
    progressPercentage: number;
  } | null;
  recentActivities: ActivityProgress[];
  engagement: EngagementMetrics;
  voiceUsage: VoiceUsageStats;
  safetyStatus: SafetyStatus;
}

interface EngagementMetrics {
  overallScore: number;
  consistency: number;
  completion: number;
  enjoyment: number;
  progression: number;
  recommendations: string[];
  trend: 'improving' | 'stable' | 'declining';
}

interface FamilyInsights {
  totalActivitiesThisWeek: number;
  activeStreaks: number;
  averageEngagement: number;
  weeklyActivityTrend: number;
  streakTrend: number;
  engagementTrend: number;
}

interface SafetyAlert {
  id: string;
  title: string;
  message: string;
  severity: 'low' | 'medium' | 'high';
  childId: string;
  timestamp: string;
}

interface SubscriptionStatus {
  planType: string;
  status: string;
  trialDaysRemaining: number;
  currentPeriodEnd?: Date;
  monthlyAmount: number;
}

interface ActivityProgress {
  id: string;
  title: string;
  subject: string;
  rating: number;
  completedAt: string;
  timeSpentMinutes: number;
  pointsEarned: number;
}

interface VoiceUsageStats {
  used: number;
  limit: number;
  totalMinutes: number;
}

interface SafetyStatus {
  status: 'good' | 'attention' | 'critical';
  recentIncidents: number;
  activeConsents: string[];
  lastReview: Date | null;
}
```