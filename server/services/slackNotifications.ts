import { WebClient } from '@slack/web-api';

if (!process.env.SLACK_BOT_TOKEN) {
  console.warn('SLACK_BOT_TOKEN not found, Slack notifications will not work');
}

if (!process.env.SLACK_CHANNEL_ID) {
  console.warn('SLACK_CHANNEL_ID not found, Slack notifications will not work');
}

const slack = process.env.SLACK_BOT_TOKEN 
  ? new WebClient(process.env.SLACK_BOT_TOKEN)
  : null;

const CHANNEL_ID = process.env.SLACK_CHANNEL_ID;

// IP geolocation service to get country from IP
async function getCountryFromIP(ip: string): Promise<{ country: string; flag: string }> {
  try {
    // Use ipapi.co for IP geolocation (free, no API key required)
    const response = await fetch(`https://ipapi.co/${ip}/json/`);
    const data = await response.json();
    
    if (data && data.country_code) {
      const countryCode = data.country_code.toUpperCase();
      const countryName = data.country_name || countryCode;
      
      // Convert country code to flag emoji
      const flag = getCountryFlag(countryCode);
      
      return {
        country: countryName,
        flag
      };
    }
  } catch (error) {
    console.error('Error fetching country from IP:', error);
  }
  
  // Fallback for unknown/error cases
  return { country: 'Unknown', flag: '🌍' };
}

// Convert country code to flag emoji
function getCountryFlag(countryCode: string): string {
  const flagMap: Record<string, string> = {
    'US': '🇺🇸', 'CA': '🇨🇦', 'GB': '🇬🇧', 'AU': '🇦🇺', 'DE': '🇩🇪',
    'FR': '🇫🇷', 'ES': '🇪🇸', 'IT': '🇮🇹', 'NL': '🇳🇱', 'NZ': '🇳🇿',
    'JP': '🇯🇵', 'KR': '🇰🇷', 'CN': '🇨🇳', 'IN': '🇮🇳', 'BR': '🇧🇷',
    'MX': '🇲🇽', 'AR': '🇦🇷', 'CL': '🇨🇱', 'TH': '🇹🇭', 'SG': '🇸🇬',
    'PT': '🇵🇹', 'SE': '🇸🇪', 'NO': '🇳🇴', 'DK': '🇩🇰', 'FI': '🇫🇮',
    'CH': '🇨🇭', 'AT': '🇦🇹', 'BE': '🇧🇪', 'IE': '🇮🇪', 'PL': '🇵🇱'
  };
  
  return flagMap[countryCode] || '🌍';
}

// Get client IP address from request
function getClientIP(req: any): string {
  // Check various headers for the real IP
  const forwarded = req.headers['x-forwarded-for'];
  const realIP = req.headers['x-real-ip'];
  const cfConnectingIP = req.headers['cf-connecting-ip']; // Cloudflare
  
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  
  if (realIP) {
    return realIP;
  }
  
  if (cfConnectingIP) {
    return cfConnectingIP;
  }
  
  return req.connection.remoteAddress || req.socket.remoteAddress || '127.0.0.1';
}

// Send user signup notification
export async function sendUserSignupNotification(userEmail: string, req: any) {
  if (!slack || !CHANNEL_ID) {
    console.warn('Slack not configured, skipping user signup notification');
    return;
  }

  try {
    const ip = getClientIP(req);
    const { country, flag } = await getCountryFromIP(ip);
    
    const timestamp = new Date().toLocaleString('en-US', { 
      timeZone: 'UTC',
      dateStyle: 'medium',
      timeStyle: 'short'
    });

    await slack.chat.postMessage({
      channel: CHANNEL_ID,
      blocks: [
        {
          type: 'header',
          text: {
            type: 'plain_text',
            text: '🎉 New User Signup!'
          }
        },
        {
          type: 'section',
          fields: [
            {
              type: 'mrkdwn',
              text: `*Email:*\n${userEmail}`
            },
            {
              type: 'mrkdwn',
              text: `*Location:*\n${flag} ${country}`
            },
            {
              type: 'mrkdwn',
              text: `*Time:*\n${timestamp} UTC`
            },
            {
              type: 'mrkdwn',
              text: `*IP:*\n${ip}`
            }
          ]
        },
        {
          type: 'context',
          elements: [
            {
              type: 'mrkdwn',
              text: '✨ User signed up during activity onboarding flow'
            }
          ]
        }
      ]
    });

    console.log('✅ User signup notification sent to Slack:', userEmail);
  } catch (error) {
    console.error('❌ Failed to send user signup notification to Slack:', error);
  }
}

// Send subscription notification
export async function sendSubscriptionNotification(subscriptionData: {
  userEmail: string;
  plan: 'explorer' | 'global-citizen';
  billingPeriod: string;
  childrenCount: number;
  totalAmount: number;
  status: string;
}, req: any) {
  if (!slack || !CHANNEL_ID) {
    console.warn('Slack not configured, skipping subscription notification');
    return;
  }

  try {
    const ip = getClientIP(req);
    const { country, flag } = await getCountryFromIP(ip);
    
    const timestamp = new Date().toLocaleString('en-US', { 
      timeZone: 'UTC',
      dateStyle: 'medium',
      timeStyle: 'short'
    });

    const isFreePlan = subscriptionData.plan === 'explorer';
    const planEmoji = isFreePlan ? '🆓' : '💎';
    const planName = isFreePlan ? 'Explorer (Free)' : 'Global Citizen';
    
    const formatAmount = (amount: number) => {
      if (amount === 0) return 'Free';
      return `$${(amount / 100).toFixed(2)}`;
    };

    await slack.chat.postMessage({
      channel: CHANNEL_ID,
      blocks: [
        {
          type: 'header',
          text: {
            type: 'plain_text',
            text: `${planEmoji} New ${planName} Subscription!`
          }
        },
        {
          type: 'section',
          fields: [
            {
              type: 'mrkdwn',
              text: `*User:*\n${subscriptionData.userEmail}`
            },
            {
              type: 'mrkdwn',
              text: `*Location:*\n${flag} ${country}`
            },
            {
              type: 'mrkdwn',
              text: `*Plan:*\n${planEmoji} ${planName}`
            },
            {
              type: 'mrkdwn',
              text: `*Billing:*\n${subscriptionData.billingPeriod}`
            },
            {
              type: 'mrkdwn',
              text: `*Children:*\n${subscriptionData.childrenCount} child${subscriptionData.childrenCount > 1 ? 'ren' : ''}`
            },
            {
              type: 'mrkdwn',
              text: `*Amount:*\n${formatAmount(subscriptionData.totalAmount)}`
            }
          ]
        },
        {
          type: 'section',
          fields: [
            {
              type: 'mrkdwn',
              text: `*Status:*\n${subscriptionData.status === 'active' ? '✅ Active' : '⏳ ' + subscriptionData.status}`
            },
            {
              type: 'mrkdwn',
              text: `*Time:*\n${timestamp} UTC`
            },
            {
              type: 'mrkdwn',
              text: `*IP:*\n${ip}`
            }
          ]
        },
        ...(isFreePlan ? [] : [{
          type: 'context',
          elements: [
            {
              type: 'mrkdwn',
              text: `💰 Revenue: ${formatAmount(subscriptionData.totalAmount)} • 👨‍👩‍👧‍👦 ${subscriptionData.childrenCount} children • 🌍 ${country}`
            }
          ]
        }])
      ]
    });

    console.log(`✅ ${planName} subscription notification sent to Slack:`, subscriptionData.userEmail);
  } catch (error) {
    console.error('❌ Failed to send subscription notification to Slack:', error);
  }
}