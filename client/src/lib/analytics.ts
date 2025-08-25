
import { syncQueue } from '../offline/syncQueue';

// Analytics event constants
export const ANALYTICS_EVENTS = {
  HERO_CTA_CLICK: 'hero_cta_click',
  TIME_TO_FIRST_ACTIVITY: 'time_to_first_activity',
  ADAPTER_SWITCH: 'adapter_switch',
  MIC_ERROR: 'mic_error',
  OFFLINE_QUEUE_SIZE: 'offline_queue_size',
  TRIAL_STARTED: 'trial_started',
  TRIAL_COMPLETED: 'trial_completed',
  PATCH_EARNED: 'patch_earned'
} as const;

export type AnalyticsEvent = typeof ANALYTICS_EVENTS[keyof typeof ANALYTICS_EVENTS];

interface AnalyticsPayload {
  event: AnalyticsEvent;
  properties?: Record<string, any>;
  timestamp: number;
  sessionId: string;
  userId?: string;
}

class Analytics {
  private sessionId: string;
  private userId?: string;
  private isOnline: boolean;
  private eventQueue: AnalyticsPayload[] = [];

  constructor() {
    this.sessionId = this.generateSessionId();
    this.isOnline = navigator.onLine;
    this.setupEventListeners();
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }

  private setupEventListeners(): void {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.flushEventQueue();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
    });

    // Track page visibility for session management
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        this.track(ANALYTICS_EVENTS.TIME_TO_FIRST_ACTIVITY, {
          type: 'session_resume'
        });
      }
    });
  }

  setUserId(userId: string): void {
    this.userId = userId;
  }

  async track(event: AnalyticsEvent, properties?: Record<string, any>): Promise<void> {
    const payload: AnalyticsPayload = {
      event,
      properties: {
        ...properties,
        url: window.location.pathname,
        userAgent: navigator.userAgent,
        timestamp: Date.now()
      },
      timestamp: Date.now(),
      sessionId: this.sessionId,
      userId: this.userId
    };

    // Add to local queue first
    this.eventQueue.push(payload);

    if (this.isOnline) {
      await this.sendEvent(payload);
    } else {
      // Queue for sync when back online
      await syncQueue.enqueue({
        type: 'voice-intent', // Reusing sync queue types
        url: '/api/analytics/track',
        method: 'POST',
        body: payload,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }
  }

  private async sendEvent(payload: AnalyticsPayload): Promise<void> {
    try {
      await fetch('/api/analytics/track', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload),
        keepalive: true
      });

      // Remove from local queue on success
      const index = this.eventQueue.findIndex(e => 
        e.timestamp === payload.timestamp && e.event === payload.event
      );
      if (index > -1) {
        this.eventQueue.splice(index, 1);
      }
    } catch (error) {
      console.warn('Analytics tracking failed:', error);
      
      // Queue for retry if not already queued
      await syncQueue.enqueue({
        type: 'voice-intent',
        url: '/api/analytics/track',
        method: 'POST',
        body: payload,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }
  }

  private async flushEventQueue(): Promise<void> {
    const pendingEvents = [...this.eventQueue];
    
    for (const event of pendingEvents) {
      await this.sendEvent(event);
    }
  }

  // Convenience methods for common events
  heroCtaClick(buttonText: string = 'Try 3 Activities Free'): void {
    this.track(ANALYTICS_EVENTS.HERO_CTA_CLICK, {
      button_text: buttonText,
      location: 'hero_section'
    });
  }

  adapterSwitch(fromAdapter: string, toAdapter: string): void {
    this.track(ANALYTICS_EVENTS.ADAPTER_SWITCH, {
      from_adapter: fromAdapter,
      to_adapter: toAdapter
    });
  }

  micError(error: string, adapter: string): void {
    this.track(ANALYTICS_EVENTS.MIC_ERROR, {
      error_message: error,
      adapter_type: adapter
    });
  }

  trialStarted(activityId: string, activityType: string): void {
    this.track(ANALYTICS_EVENTS.TRIAL_STARTED, {
      activity_id: activityId,
      activity_type: activityType
    });
  }

  trialCompleted(activityId: string, completionTime: number, score?: number): void {
    this.track(ANALYTICS_EVENTS.TRIAL_COMPLETED, {
      activity_id: activityId,
      completion_time_ms: completionTime,
      score: score
    });
  }

  patchEarned(patchId: string, patchName: string, xpEarned: number): void {
    this.track(ANALYTICS_EVENTS.PATCH_EARNED, {
      patch_id: patchId,
      patch_name: patchName,
      xp_earned: xpEarned
    });
  }

  timeToFirstActivity(timeMs: number, activityId: string): void {
    this.track(ANALYTICS_EVENTS.TIME_TO_FIRST_ACTIVITY, {
      time_to_first_activity_ms: timeMs,
      first_activity_id: activityId
    });
  }

  offlineQueueSize(size: number): void {
    this.track(ANALYTICS_EVENTS.OFFLINE_QUEUE_SIZE, {
      queue_size: size
    });
  }
}

// Export singleton instance
export const analytics = new Analytics();

// Export convenience function
export const track = (event: AnalyticsEvent, properties?: Record<string, any>) => {
  return analytics.track(event, properties);
};
