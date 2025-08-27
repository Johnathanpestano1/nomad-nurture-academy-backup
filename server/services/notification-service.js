import { db } from "../db.js";
import { users, notifications as notificationsTable } from "@shared/schema";
import { eq, and, gte, lt } from "drizzle-orm";

/**
 * Notification Service for parent notifications about AI usage limits
 */
export class NotificationService {
  constructor() {
    this.emailService = null; // Would be initialized with actual email service
  }

  /**
   * Send usage limit notification to parent
   */
  async notifyParentUsageLimit(userId, childId, usageData) {
    try {
      const { tier, currentUsage, limit, percentUsed, suggestedUpgrade } = usageData;

      // Check if we've already sent a similar notification recently (prevent spam)
      if (await this.hasRecentNotification(userId, childId, 'usage_limit', 24)) {
        return;
      }

      const notificationData = {
        userId,
        childId,
        type: 'usage_limit',
        title: this.getNotificationTitle(percentUsed),
        message: this.getNotificationMessage(currentUsage, limit, percentUsed, tier),
        metadata: JSON.stringify({
          tier,
          currentUsage,
          limit,
          percentUsed,
          suggestedUpgrade,
          childId
        }),
        priority: percentUsed >= 95 ? 'high' : percentUsed >= 80 ? 'medium' : 'low',
        status: 'unread',
        createdAt: new Date()
      };

      // Store notification in database
      await this.storeNotification(notificationData);

      // Send email notification
      await this.sendEmailNotification(userId, notificationData);

      // If real-time notifications are enabled, send push notification
      await this.sendPushNotification(userId, notificationData);

      console.log(`📧 Usage notification sent to user ${userId} for child ${childId}`);
    } catch (error) {
      console.error('Error sending parent notification:', error);
    }
  }

  /**
   * Send model access notification (e.g., trying to use GPT-4o without permission)
   */
  async notifyParentModelRestriction(userId, childId, requestedModel, tier) {
    try {
      // Check for recent similar notification
      if (await this.hasRecentNotification(userId, childId, 'model_restriction', 12)) {
        return;
      }

      const notificationData = {
        userId,
        childId,
        type: 'model_restriction',
        title: 'AI Model Access Limited',
        message: `Your child tried to use ${requestedModel === 'openai' ? 'GPT-4o' : requestedModel} which isn't available in your ${tier.replace('_', ' ')} plan. Upgrade to Global Citizen for access to both AI models.`,
        metadata: JSON.stringify({
          requestedModel,
          tier,
          childId,
          suggestedUpgrade: 'global_citizen'
        }),
        priority: 'medium',
        status: 'unread',
        createdAt: new Date()
      };

      await this.storeNotification(notificationData);
      await this.sendEmailNotification(userId, notificationData);
      await this.sendPushNotification(userId, notificationData);

      console.log(`🚫 Model restriction notification sent to user ${userId} for child ${childId}`);
    } catch (error) {
      console.error('Error sending model restriction notification:', error);
    }
  }

  /**
   * Send upgrade suggestion notification
   */
  async notifyParentUpgradeSuggestion(userId, childId, currentTier, suggestedTier, reason) {
    try {
      // Check for recent upgrade suggestion
      if (await this.hasRecentNotification(userId, childId, 'upgrade_suggestion', 48)) {
        return;
      }

      const tierNames = {
        explorer: 'Explorer',
        global_citizen: 'Global Citizen',
        academic_excellence: 'Academic Excellence',
        educational_pioneer: 'Educational Pioneer'
      };

      const benefits = {
        global_citizen: 'unlimited conversations and access to both AI models',
        academic_excellence: 'unlimited conversations, both AI models, and advanced features',
        educational_pioneer: 'unlimited conversations, both AI models, advanced features, and custom AI personalities'
      };

      const notificationData = {
        userId,
        childId,
        type: 'upgrade_suggestion',
        title: `Consider Upgrading to ${tierNames[suggestedTier]}`,
        message: `Based on your usage patterns, upgrading to ${tierNames[suggestedTier]} would give you ${benefits[suggestedTier]}. ${reason}`,
        metadata: JSON.stringify({
          currentTier,
          suggestedTier,
          reason,
          benefits: benefits[suggestedTier],
          childId
        }),
        priority: 'low',
        status: 'unread',
        createdAt: new Date()
      };

      await this.storeNotification(notificationData);
      await this.sendEmailNotification(userId, notificationData);

      console.log(`⬆️ Upgrade suggestion sent to user ${userId} for child ${childId}`);
    } catch (error) {
      console.error('Error sending upgrade suggestion notification:', error);
    }
  }

  /**
   * Check if user has received a similar notification recently
   */
  async hasRecentNotification(userId, childId, type, hoursAgo = 24) {
    try {
      const cutoff = new Date();
      cutoff.setHours(cutoff.getHours() - hoursAgo);

      const [notification] = await db
        .select()
        .from(notificationsTable)
        .where(and(
          eq(notificationsTable.userId, userId),
          eq(notificationsTable.type, type),
          gte(notificationsTable.createdAt, cutoff)
        ))
        .limit(1);

      return !!notification;
    } catch (error) {
      console.error('Error checking recent notifications:', error);
      return false;
    }
  }

  /**
   * Store notification in database
   */
  async storeNotification(notificationData) {
    try {
      await db.insert(notificationsTable).values({
        id: crypto.randomUUID?.() || `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        ...notificationData
      });
    } catch (error) {
      console.error('Error storing notification:', error);
    }
  }

  /**
   * Send email notification (mock implementation)
   */
  async sendEmailNotification(userId, notificationData) {
    try {
      // Get user email
      const [user] = await db.select().from(users).where(eq(users.id, userId));
      if (!user || !user.email) return;

      // Mock email sending - in production would use actual email service
      console.log(`📧 [EMAIL] To: ${user.email}`);
      console.log(`📧 [EMAIL] Subject: ${notificationData.title}`);
      console.log(`📧 [EMAIL] Body: ${notificationData.message}`);
      
      // Actual implementation would use services like:
      // - SendGrid
      // - AWS SES
      // - Resend
      // - Nodemailer with SMTP
      
    } catch (error) {
      console.error('Error sending email notification:', error);
    }
  }

  /**
   * Send push notification (mock implementation)
   */
  async sendPushNotification(userId, notificationData) {
    try {
      // Mock push notification - in production would use:
      // - Web Push API
      // - Firebase Cloud Messaging
      // - OneSignal
      // - Pusher
      
      console.log(`🔔 [PUSH] User: ${userId}`);
      console.log(`🔔 [PUSH] Title: ${notificationData.title}`);
      console.log(`🔔 [PUSH] Message: ${notificationData.message}`);
      
    } catch (error) {
      console.error('Error sending push notification:', error);
    }
  }

  /**
   * Get notification title based on usage percentage
   */
  getNotificationTitle(percentUsed) {
    if (percentUsed >= 95) return 'AI Usage Limit Almost Reached';
    if (percentUsed >= 90) return 'AI Usage Limit Approaching';
    if (percentUsed >= 80) return 'High AI Usage This Month';
    return 'AI Usage Update';
  }

  /**
   * Get notification message based on usage data
   */
  getNotificationMessage(currentUsage, limit, percentUsed, tier) {
    const tierName = tier.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
    
    if (percentUsed >= 95) {
      return `Your child has used ${currentUsage} of ${limit} AI conversations this month (${Math.round(percentUsed)}%) on your ${tierName} plan. Only ${limit - currentUsage} conversations remaining. Consider upgrading to Global Citizen for unlimited access.`;
    }
    
    if (percentUsed >= 90) {
      return `Your child has used ${currentUsage} of ${limit} AI conversations this month (${Math.round(percentUsed)}%) on your ${tierName} plan. ${limit - currentUsage} conversations remaining this month.`;
    }
    
    if (percentUsed >= 80) {
      return `Your child has used ${currentUsage} of ${limit} AI conversations this month (${Math.round(percentUsed)}%) on your ${tierName} plan. You're on track for your monthly limit.`;
    }
    
    return `Usage update: ${currentUsage} of ${limit} AI conversations used this month (${Math.round(percentUsed)}%) on your ${tierName} plan.`;
  }

  /**
   * Get all unread notifications for a user
   */
  async getUserNotifications(userId, limit = 50) {
    try {
      const notifications = await db
        .select()
        .from(notificationsTable)
        .where(eq(notificationsTable.userId, userId))
        .orderBy(notificationsTable.createdAt)
        .limit(limit);

      return notifications;
    } catch (error) {
      console.error('Error getting user notifications:', error);
      return [];
    }
  }

  /**
   * Mark notification as read
   */
  async markNotificationAsRead(notificationId) {
    try {
      await db
        .update(notificationsTable)
        .set({ status: 'read' })
        .where(eq(notificationsTable.id, notificationId));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }
}

export const notificationService = new NotificationService();
export default notificationService;