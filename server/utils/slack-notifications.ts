import { WebClient } from '@slack/web-api';

// Initialize Slack client
const slack = new WebClient(process.env.SLACK_BOT_TOKEN);

export interface EmailCaptureNotification {
  email: string;
  ageBand?: string;
  source: string;
  sessionId?: string;
  utmParams?: {
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
  };
}

export interface SubscriptionNotification {
  email: string;
  username?: string;
  subscriptionType: 'free' | 'paid';
  planName?: string;
  billingPeriod?: string;
  amount?: number;
  currency?: string;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  trial?: {
    enabled: boolean;
    endDate?: Date;
  };
  customerInfo?: {
    name?: string;
    userId?: string;
    signupSource?: string;
  };
}

/**
 * Sends a Slack notification when a new email is captured during onboarding
 */
export async function notifyEmailCapture(data: EmailCaptureNotification): Promise<void> {
  try {
    if (!process.env.SLACK_BOT_TOKEN || !process.env.SLACK_CHANNEL_ID) {
      console.warn('Slack credentials not configured, skipping notification');
      return;
    }

    const channel = process.env.SLACK_CHANNEL_ID;
    
    // Format age band for display
    const ageBandDisplay = data.ageBand ? getAgeBandDisplay(data.ageBand) : 'Not specified';
    
    // Format UTM parameters if available
    const utmInfo = data.utmParams ? formatUtmInfo(data.utmParams) : '';
    
    // Create rich message blocks
    const blocks = [
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `🎉 *New Family Signup!*\n\nA new family has joined our waitlist during onboarding:`
        }
      },
      {
        type: 'section',
        fields: [
          {
            type: 'mrkdwn',
            text: `*Email:*\n${data.email}`
          },
          {
            type: 'mrkdwn',
            text: `*Child Age Group:*\n${ageBandDisplay}`
          },
          {
            type: 'mrkdwn',
            text: `*Source:*\n${data.source}`
          },
          {
            type: 'mrkdwn',
            text: `*Session ID:*\n${data.sessionId || 'N/A'}`
          }
        ]
      }
    ];

    // Add UTM information if available
    if (utmInfo) {
      blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*Marketing Attribution:*\n${utmInfo}`
        }
      });
    }

    // Add context
    blocks.push({
      type: 'context',
      elements: [
        {
          type: 'mrkdwn',
          text: `📊 Time: <!date^${Math.floor(Date.now() / 1000)}^{date_short_pretty} at {time}|${new Date().toISOString()}>`
        }
      ]
    });

    await slack.chat.postMessage({
      channel,
      blocks,
      text: `New family signup: ${data.email}`, // Fallback text for notifications
    });

    console.log(`✅ Slack notification sent for email capture: ${data.email}`);
  } catch (error) {
    console.error('❌ Failed to send Slack notification:', error);
    // Don't throw error to avoid breaking the email capture flow
  }
}

/**
 * Convert age band code to human-readable format
 */
function getAgeBandDisplay(ageBand: string): string {
  const ageBandMap: Record<string, string> = {
    'toddler_2_4': '2-4 years (Toddler)',
    'junior_5_7': '5-7 years (Junior)',
    'tween_8_12': '8-12 years (Tween)',
  };
  
  return ageBandMap[ageBand] || ageBand;
}

/**
 * Sends a Slack notification when a user subscribes (free or paid plan)
 */
export async function notifySubscription(data: SubscriptionNotification): Promise<void> {
  try {
    if (!process.env.SLACK_BOT_TOKEN || !process.env.SLACK_CHANNEL_ID) {
      console.warn('Slack credentials not configured, skipping subscription notification');
      return;
    }

    const channel = process.env.SLACK_CHANNEL_ID;
    
    // Determine emoji and message based on subscription type
    const emoji = data.subscriptionType === 'paid' ? '💳' : '🎉';
    const subscriptionTitle = data.subscriptionType === 'paid' ? 'New Paid Subscription!' : 'New Free Tier Signup!';
    
    // Format billing information
    const billingInfo = formatBillingInfo(data);
    const customerDetails = formatCustomerInfo(data);
    
    // Create rich message blocks
    const blocks = [
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `${emoji} *${subscriptionTitle}*\n\nA new user has subscribed to the platform:`
        }
      },
      {
        type: 'section',
        fields: [
          {
            type: 'mrkdwn',
            text: `*Email:*\n${data.email}`
          },
          {
            type: 'mrkdwn',
            text: `*Username:*\n${data.username || 'N/A'}`
          },
          {
            type: 'mrkdwn',
            text: `*Subscription Type:*\n${data.subscriptionType === 'paid' ? '💳 Paid Plan' : '🆓 Free Tier'}`
          },
          {
            type: 'mrkdwn',
            text: `*User ID:*\n${data.customerInfo?.userId || 'N/A'}`
          }
        ]
      }
    ];

    // Add billing details for paid subscriptions
    if (data.subscriptionType === 'paid' && billingInfo) {
      blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*💰 Billing Information:*\n${billingInfo}`
        }
      });
    }

    // Add customer details if available
    if (customerDetails) {
      blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*👤 Customer Details:*\n${customerDetails}`
        }
      });
    }

    // Add context
    blocks.push({
      type: 'context',
      elements: [
        {
          type: 'mrkdwn',
          text: `📊 Time: <!date^${Math.floor(Date.now() / 1000)}^{date_short_pretty} at {time}|${new Date().toISOString()}>`
        }
      ]
    });

    await slack.chat.postMessage({
      channel,
      blocks,
      text: `New ${data.subscriptionType} subscription: ${data.email}`, // Fallback text for notifications
    });

    console.log(`✅ Slack subscription notification sent for: ${data.email} (${data.subscriptionType})`);
  } catch (error) {
    console.error('❌ Failed to send Slack subscription notification:', error);
    // Don't throw error to avoid breaking the subscription flow
  }
}

/**
 * Format billing information for display
 */
function formatBillingInfo(data: SubscriptionNotification): string | null {
  if (data.subscriptionType === 'free') return null;
  
  const parts: string[] = [];
  
  if (data.planName) {
    parts.push(`Plan: ${data.planName}`);
  }
  if (data.amount && data.currency) {
    const formattedAmount = (data.amount / 100).toFixed(2); // Convert cents to dollars
    parts.push(`Amount: ${data.currency.toUpperCase()} $${formattedAmount}`);
  }
  if (data.billingPeriod) {
    parts.push(`Billing: ${data.billingPeriod}`);
  }
  if (data.stripeCustomerId) {
    parts.push(`Stripe Customer: ${data.stripeCustomerId}`);
  }
  if (data.stripeSubscriptionId) {
    parts.push(`Subscription ID: ${data.stripeSubscriptionId}`);
  }
  if (data.trial?.enabled) {
    const trialEnd = data.trial.endDate ? ` (ends ${data.trial.endDate.toLocaleDateString()})` : '';
    parts.push(`Trial: Active${trialEnd}`);
  }
  
  return parts.length > 0 ? parts.join('\n') : null;
}

/**
 * Format customer information for display
 */
function formatCustomerInfo(data: SubscriptionNotification): string | null {
  const parts: string[] = [];
  
  if (data.customerInfo?.name) {
    parts.push(`Name: ${data.customerInfo.name}`);
  }
  if (data.customerInfo?.signupSource) {
    parts.push(`Signup Source: ${data.customerInfo.signupSource}`);
  }
  
  return parts.length > 0 ? parts.join('\n') : null;
}

/**
 * Format UTM parameters for display
 */
function formatUtmInfo(utmParams: EmailCaptureNotification['utmParams']): string {
  if (!utmParams) return '';
  
  const parts: string[] = [];
  
  if (utmParams.utm_source) {
    parts.push(`Source: ${utmParams.utm_source}`);
  }
  if (utmParams.utm_medium) {
    parts.push(`Medium: ${utmParams.utm_medium}`);
  }
  if (utmParams.utm_campaign) {
    parts.push(`Campaign: ${utmParams.utm_campaign}`);
  }
  
  return parts.join(' • ');
}