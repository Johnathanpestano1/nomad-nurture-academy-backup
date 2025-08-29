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