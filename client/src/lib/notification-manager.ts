// Advanced Parent Notification Manager
// Detects learning breakthroughs, patterns, and important moments

interface LearningBreakthrough {
  id: string;
  childId: string;
  skillId: string;
  type: 'mastery' | 'breakthrough' | 'insight' | 'creativity' | 'persistence';
  description: string;
  context: string;
  evidence: {
    type: 'assessment' | 'activity' | 'observation' | 'conversation';
    data: any;
    confidence: number; // 0-1
  };
  timestamp: Date;
  significance: 'low' | 'medium' | 'high';
}

interface LearningPattern {
  id: string;
  childId: string;
  type: 'schedule' | 'preference' | 'difficulty' | 'strength' | 'behavior';
  pattern: string;
  description: string;
  confidence: number;
  dataPoints: number;
  firstObserved: Date;
  lastObserved: Date;
  actionable: boolean;
  suggestions: string[];
}

interface NotificationTrigger {
  id: string;
  type: string;
  condition: (data: any) => boolean;
  priority: 'high' | 'medium' | 'low';
  cooldown: number; // Minutes before same trigger can fire again
  lastTriggered?: Date;
}

class NotificationManager {
  private breakthroughs: LearningBreakthrough[] = [];
  private patterns: LearningPattern[] = [];
  private triggers: NotificationTrigger[] = [];
  private recentActivity: any[] = [];

  constructor() {
    this.initializeTriggers();
  }

  private initializeTriggers() {
    this.triggers = [
      // Breakthrough Detection Triggers
      {
        id: 'skill_mastery',
        type: 'breakthrough',
        condition: (data) => this.detectSkillMastery(data),
        priority: 'high',
        cooldown: 60 // 1 hour
      },
      {
        id: 'problem_solving_breakthrough',
        type: 'breakthrough',
        condition: (data) => this.detectProblemSolvingBreakthrough(data),
        priority: 'high',
        cooldown: 120 // 2 hours
      },
      {
        id: 'creative_expression',
        type: 'celebration',
        condition: (data) => this.detectCreativeExpression(data),
        priority: 'medium',
        cooldown: 240 // 4 hours
      },

      // Pattern Detection Triggers
      {
        id: 'peak_learning_time',
        type: 'pattern',
        condition: (data) => this.detectPeakLearningTime(data),
        priority: 'medium',
        cooldown: 1440 // 24 hours
      },
      {
        id: 'difficulty_spike',
        type: 'pattern',
        condition: (data) => this.detectDifficultySpike(data),
        priority: 'medium',
        cooldown: 720 // 12 hours
      },
      {
        id: 'social_learning_preference',
        type: 'pattern',
        condition: (data) => this.detectSocialLearningPreference(data),
        priority: 'low',
        cooldown: 2880 // 48 hours
      },

      // Milestone Triggers
      {
        id: 'consecutive_success',
        type: 'milestone',
        condition: (data) => this.detectConsecutiveSuccess(data),
        priority: 'high',
        cooldown: 180 // 3 hours
      },
      {
        id: 'improvement_streak',
        type: 'milestone',
        condition: (data) => this.detectImprovementStreak(data),
        priority: 'medium',
        cooldown: 360 // 6 hours
      },

      // Suggestion Triggers
      {
        id: 'subject_interest_spike',
        type: 'suggestion',
        condition: (data) => this.detectSubjectInterestSpike(data),
        priority: 'low',
        cooldown: 720 // 12 hours
      },
      {
        id: 'balance_adjustment_needed',
        type: 'suggestion',
        condition: (data) => this.detectBalanceAdjustmentNeeded(data),
        priority: 'medium',
        cooldown: 1440 // 24 hours
      }
    ];
  }

  // Main notification processing method
  async processLearningActivity(activityData: {
    childId: string;
    activityId: string;
    type: string;
    progress: any;
    timestamp: Date;
    context: any;
  }): Promise<void> {
    // Add to recent activity
    this.recentActivity.push(activityData);
    
    // Keep only last 100 activities for pattern detection
    if (this.recentActivity.length > 100) {
      this.recentActivity = this.recentActivity.slice(-100);
    }

    // Check all triggers
    for (const trigger of this.triggers) {
      if (this.shouldTrigger(trigger, activityData)) {
        await this.createNotification(trigger, activityData);
      }
    }

    // Update patterns
    await this.updatePatterns(activityData);
  }

  private shouldTrigger(trigger: NotificationTrigger, data: any): boolean {
    // Check cooldown
    if (trigger.lastTriggered) {
      const minutesSinceLastTrigger = (Date.now() - trigger.lastTriggered.getTime()) / 60000;
      if (minutesSinceLastTrigger < trigger.cooldown) {
        return false;
      }
    }

    // Check condition
    return trigger.condition(data);
  }

  // Breakthrough Detection Methods
  private detectSkillMastery(data: any): boolean {
    // Look for consistent high performance over multiple sessions
    const recentSessions = this.recentActivity
      .filter(a => a.childId === data.childId && a.type === data.type)
      .slice(-5);

    if (recentSessions.length < 3) return false;

    const averageScore = recentSessions.reduce((sum, session) => 
      sum + (session.progress?.score || 0), 0
    ) / recentSessions.length;

    return averageScore >= 90 && recentSessions.every(s => 
      (s.progress?.score || 0) >= 80
    );
  }

  private detectProblemSolvingBreakthrough(data: any): boolean {
    // Detect when child solves problems independently for first time
    if (data.type !== 'problem_solving') return false;
    
    const hints = data.progress?.hintsUsed || 0;
    const time = data.progress?.timeSpent || 0;
    const success = data.progress?.completed || false;

    // First successful independent solution
    return success && hints === 0 && time > 0;
  }

  private detectCreativeExpression(data: any): boolean {
    // Detect original creative work
    if (!['art', 'story', 'music', 'project'].includes(data.type)) return false;
    
    const originalityScore = data.progress?.originalityScore || 0;
    const completionLevel = data.progress?.completion || 0;

    return originalityScore > 0.7 && completionLevel > 0.8;
  }

  // Pattern Detection Methods
  private detectPeakLearningTime(data: any): boolean {
    const childActivities = this.recentActivity.filter(a => a.childId === data.childId);
    if (childActivities.length < 20) return false;

    // Group activities by hour of day
    const hourlyPerformance: { [hour: number]: number[] } = {};
    
    childActivities.forEach(activity => {
      const hour = activity.timestamp.getHours();
      const score = activity.progress?.score || 0;
      
      if (!hourlyPerformance[hour]) {
        hourlyPerformance[hour] = [];
      }
      hourlyPerformance[hour].push(score);
    });

    // Find hour with consistently high performance
    let bestHour = -1;
    let bestAverage = 0;

    Object.entries(hourlyPerformance).forEach(([hour, scores]) => {
      if (scores.length >= 3) {
        const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
        if (average > bestAverage) {
          bestAverage = average;
          bestHour = parseInt(hour);
        }
      }
    });

    return bestHour !== -1 && bestAverage > 75;
  }

  private detectDifficultySpike(data: any): boolean {
    const recentScores = this.recentActivity
      .filter(a => a.childId === data.childId)
      .slice(-10)
      .map(a => a.progress?.score || 0);

    if (recentScores.length < 5) return false;

    const recent = recentScores.slice(-3);
    const earlier = recentScores.slice(0, -3);

    const recentAvg = recent.reduce((sum, score) => sum + score, 0) / recent.length;
    const earlierAvg = earlier.reduce((sum, score) => sum + score, 0) / earlier.length;

    // 20+ point drop in performance
    return earlierAvg - recentAvg > 20;
  }

  private detectSocialLearningPreference(data: any): boolean {
    const socialActivities = this.recentActivity.filter(a => 
      a.childId === data.childId && 
      (a.context?.collaborative || a.context?.peersPresent)
    );

    const soloActivities = this.recentActivity.filter(a => 
      a.childId === data.childId && 
      !a.context?.collaborative && !a.context?.peersPresent
    );

    if (socialActivities.length < 3 || soloActivities.length < 3) return false;

    const socialAvg = socialActivities.reduce((sum, a) => 
      sum + (a.progress?.score || 0), 0
    ) / socialActivities.length;

    const soloAvg = soloActivities.reduce((sum, a) => 
      sum + (a.progress?.score || 0), 0
    ) / soloActivities.length;

    return socialAvg > soloAvg + 15; // 15+ point preference for social learning
  }

  // Milestone Detection Methods
  private detectConsecutiveSuccess(data: any): boolean {
    const recentAttempts = this.recentActivity
      .filter(a => a.childId === data.childId)
      .slice(-5);

    return recentAttempts.length >= 5 && 
           recentAttempts.every(a => (a.progress?.score || 0) >= 80);
  }

  private detectImprovementStreak(data: any): boolean {
    const recentScores = this.recentActivity
      .filter(a => a.childId === data.childId && a.type === data.type)
      .slice(-5)
      .map(a => a.progress?.score || 0);

    if (recentScores.length < 4) return false;

    // Check if each score is higher than the previous
    for (let i = 1; i < recentScores.length; i++) {
      if (recentScores[i] <= recentScores[i - 1]) {
        return false;
      }
    }

    return true;
  }

  // Suggestion Detection Methods
  private detectSubjectInterestSpike(data: any): boolean {
    const subjectActivities = this.recentActivity.filter(a => 
      a.childId === data.childId && 
      a.context?.subject === data.context?.subject
    );

    // High engagement in a specific subject
    return subjectActivities.length >= 5 && 
           subjectActivities.slice(-3).every(a => 
             (a.progress?.timeSpent || 0) > (a.progress?.expectedTime || 0)
           );
  }

  private detectBalanceAdjustmentNeeded(data: any): boolean {
    const today = new Date().toDateString();
    const todayActivities = this.recentActivity.filter(a => 
      a.childId === data.childId && 
      a.timestamp.toDateString() === today
    );

    const screenTime = todayActivities
      .filter(a => a.context?.activityType === 'screen')
      .reduce((sum, a) => sum + (a.progress?.timeSpent || 0), 0);

    const realWorldTime = todayActivities
      .filter(a => a.context?.activityType === 'real_world')
      .reduce((sum, a) => sum + (a.progress?.timeSpent || 0), 0);

    const totalTime = screenTime + realWorldTime;
    if (totalTime === 0) return false;

    const screenRatio = screenTime / totalTime;
    return screenRatio > 0.7; // More than 70% screen time
  }

  // Notification Creation
  private async createNotification(trigger: NotificationTrigger, data: any): Promise<void> {
    trigger.lastTriggered = new Date();

    const notification = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: trigger.type,
      priority: trigger.priority,
      title: this.generateNotificationTitle(trigger, data),
      message: this.generateNotificationMessage(trigger, data),
      childId: data.childId,
      timestamp: new Date(),
      data: {
        triggerId: trigger.id,
        activityData: data
      }
    };

    // Store notification (in real app, would save to database/send to parent)
    console.log('New notification:', notification);
    
    // Add to sync queue for offline support
    await this.queueNotificationForSync(notification);
  }

  private generateNotificationTitle(trigger: NotificationTrigger, data: any): string {
    switch (trigger.id) {
      case 'skill_mastery':
        return '🎯 Skill Mastered!';
      case 'problem_solving_breakthrough':
        return '🧠 Problem-Solving Breakthrough!';
      case 'creative_expression':
        return '🎨 Creative Achievement!';
      case 'peak_learning_time':
        return '⏰ Peak Learning Time Identified';
      case 'consecutive_success':
        return '🔥 Success Streak!';
      case 'improvement_streak':
        return '📈 Continuous Improvement!';
      case 'subject_interest_spike':
        return '💡 Strong Interest Detected';
      default:
        return '📢 Learning Update';
    }
  }

  private generateNotificationMessage(trigger: NotificationTrigger, data: any): string {
    const childName = 'Your child'; // In real app, would fetch child name

    switch (trigger.id) {
      case 'skill_mastery':
        return `${childName} has consistently demonstrated mastery of ${data.type} with excellent performance across multiple sessions!`;
        
      case 'problem_solving_breakthrough':
        return `${childName} just solved a complex problem independently without any hints - a significant breakthrough in problem-solving skills!`;
        
      case 'creative_expression':
        return `${childName} created something truly original and personal. Their creativity and self-expression are flourishing!`;
        
      case 'peak_learning_time':
        return `We've identified ${childName}'s peak learning hours. Consider scheduling challenging topics during these high-performance periods.`;
        
      case 'consecutive_success':
        return `${childName} is on a roll! They've successfully completed their last 5 learning activities with strong performance.`;
        
      case 'improvement_streak':
        return `${childName} shows consistent improvement with each attempt. Their persistence and growth mindset are paying off!`;
        
      case 'subject_interest_spike':
        return `${childName} is showing intense interest and engagement in ${data.context?.subject}. This might be a great time to dive deeper into this subject.`;
        
      default:
        return `${childName} has reached a learning milestone worth celebrating!`;
    }
  }

  private async queueNotificationForSync(notification: any): Promise<void> {
    // Add to sync queue for offline support
    if (typeof window !== 'undefined' && 'indexedDB' in window) {
      try {
        // Import syncManager dynamically to avoid SSR issues
        const { syncManager } = await import('./sync-manager');
        await syncManager.queueItem({
          type: 'parent_notification',
          action: 'create',
          data: notification,
          priority: notification.priority === 'high' ? 8 : 
                   notification.priority === 'medium' ? 5 : 3
        });
      } catch (error) {
        console.warn('Failed to queue notification for sync:', error);
      }
    }
  }

  // Pattern Management
  private async updatePatterns(data: any): Promise<void> {
    // This would analyze accumulated data to identify patterns
    // Implementation would include statistical analysis of learning behaviors
    console.log('Updating learning patterns for child:', data.childId);
  }

  // Public API
  async getBreakthroughs(childId: string, timeRange: 'week' | 'month' | 'all' = 'month'): Promise<LearningBreakthrough[]> {
    const cutoff = this.getTimeRangeCutoff(timeRange);
    return this.breakthroughs.filter(b => 
      b.childId === childId && b.timestamp >= cutoff
    );
  }

  async getPatterns(childId: string): Promise<LearningPattern[]> {
    return this.patterns.filter(p => p.childId === childId);
  }

  private getTimeRangeCutoff(timeRange: string): Date {
    const now = new Date();
    switch (timeRange) {
      case 'week':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      case 'month':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      default:
        return new Date(0); // Beginning of time
    }
  }

  // Configuration
  updateTriggerSettings(triggerId: string, settings: Partial<NotificationTrigger>): void {
    const trigger = this.triggers.find(t => t.id === triggerId);
    if (trigger) {
      Object.assign(trigger, settings);
    }
  }

  disableTrigger(triggerId: string): void {
    this.triggers = this.triggers.filter(t => t.id !== triggerId);
  }
}

// Export singleton instance
export const notificationManager = new NotificationManager();
export default notificationManager;