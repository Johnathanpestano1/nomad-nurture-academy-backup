import { WebClient } from "@slack/web-api";

// Country flag mapping
const countryFlags: { [key: string]: string } = {
  'US': '🇺🇸', 'CA': '🇨🇦', 'GB': '🇬🇧', 'AU': '🇦🇺', 'DE': '🇩🇪', 'FR': '🇫🇷', 'ES': '🇪🇸', 'IT': '🇮🇹',
  'NL': '🇳🇱', 'SE': '🇸🇪', 'NO': '🇳🇴', 'DK': '🇩🇰', 'FI': '🇫🇮', 'CH': '🇨🇭', 'AT': '🇦🇹', 'BE': '🇧🇪',
  'PT': '🇵🇹', 'IE': '🇮🇪', 'PL': '🇵🇱', 'CZ': '🇨🇿', 'HU': '🇭🇺', 'GR': '🇬🇷', 'RO': '🇷🇴', 'BG': '🇧🇬',
  'HR': '🇭🇷', 'SI': '🇸🇮', 'SK': '🇸🇰', 'LT': '🇱🇹', 'LV': '🇱🇻', 'EE': '🇪🇪', 'MT': '🇲🇹', 'CY': '🇨🇾',
  'LU': '🇱🇺', 'JP': '🇯🇵', 'KR': '🇰🇷', 'CN': '🇨🇳', 'IN': '🇮🇳', 'SG': '🇸🇬', 'TH': '🇹🇭', 'MY': '🇲🇾',
  'ID': '🇮🇩', 'PH': '🇵🇭', 'VN': '🇻🇳', 'TW': '🇹🇼', 'HK': '🇭🇰', 'MO': '🇲🇴', 'MX': '🇲🇽', 'BR': '🇧🇷',
  'AR': '🇦🇷', 'CL': '🇨🇱', 'CO': '🇨🇴', 'PE': '🇵🇪', 'VE': '🇻🇪', 'UY': '🇺🇾', 'PY': '🇵🇾', 'BO': '🇧🇴',
  'EC': '🇪🇨', 'CR': '🇨🇷', 'PA': '🇵🇦', 'GT': '🇬🇹', 'SV': '🇸🇻', 'HN': '🇭🇳', 'NI': '🇳🇮', 'BZ': '🇧🇿',
  'ZA': '🇿🇦', 'EG': '🇪🇬', 'MA': '🇲🇦', 'NG': '🇳🇬', 'KE': '🇰🇪', 'GH': '🇬🇭', 'TN': '🇹🇳', 'DZ': '🇩🇿',
  'ET': '🇪🇹', 'UG': '🇺🇬', 'TZ': '🇹🇿', 'MW': '🇲🇼', 'ZM': '🇿🇲', 'ZW': '🇿🇼', 'BW': '🇧🇼', 'NA': '🇳🇦',
  'AE': '🇦🇪', 'SA': '🇸🇦', 'IL': '🇮🇱', 'TR': '🇹🇷', 'RU': '🇷🇺', 'UA': '🇺🇦', 'BY': '🇧🇾', 'MD': '🇲🇩',
  'AM': '🇦🇲', 'AZ': '🇦🇿', 'GE': '🇬🇪', 'KZ': '🇰🇿', 'UZ': '🇺🇿', 'KG': '🇰🇬', 'TJ': '🇹🇯', 'TM': '🇹🇲'
};

// Get country info from IP address
export async function getCountryFromIP(ip: string): Promise<{ country: string; countryCode: string; flag: string }> {
  try {
    // Skip localhost and private IPs
    if (ip === '127.0.0.1' || ip === '::1' || ip.startsWith('192.168.') || ip.startsWith('10.') || ip.startsWith('172.')) {
      return { country: 'Local Development', countryCode: 'DEV', flag: '💻' };
    }
    
    const response = await fetch(`https://ipapi.co/${ip}/json/`);
    const data = await response.json();
    
    if (data.country_name && data.country_code) {
      return {
        country: data.country_name,
        countryCode: data.country_code,
        flag: countryFlags[data.country_code] || '🌍'
      };
    }
  } catch (error) {
    console.error('Error getting country from IP:', error);
  }
  
  return { country: 'Unknown', countryCode: 'XX', flag: '🌍' };
}

// Environment variables check
if (!process.env.SLACK_BOT_TOKEN) {
  console.warn("SLACK_BOT_TOKEN not set - Slack notifications disabled");
}

if (!process.env.SLACK_CHANNEL_ID) {
  console.warn("SLACK_CHANNEL_ID not set - Default Slack notifications disabled");
}

if (!process.env.SLACK_CONTACT_CHANNEL_ID) {
  console.warn("SLACK_CONTACT_CHANNEL_ID not set - Contact form notifications disabled");
}

if (!process.env.SLACK_SUPPORT_CHANNEL_ID) {
  console.warn("SLACK_SUPPORT_CHANNEL_ID not set - Support ticket notifications disabled");
}

const slack = process.env.SLACK_BOT_TOKEN ? new WebClient(process.env.SLACK_BOT_TOKEN) : null;
const channelId = process.env.SLACK_CHANNEL_ID;
const contactChannelId = process.env.SLACK_CONTACT_CHANNEL_ID;
const supportChannelId = process.env.SLACK_SUPPORT_CHANNEL_ID;

export async function sendSlackNotification(message: {
  text: string;
  blocks?: any[];
}, targetChannelId?: string) {
  const useChannelId = targetChannelId || channelId;
  
  if (!slack || !useChannelId) {
    console.log("Slack notification skipped (not configured):", message.text);
    return;
  }

  try {
    const result = await slack.chat.postMessage({
      channel: useChannelId,
      text: message.text,
      ...(message.blocks ? { blocks: message.blocks } : {})
    });
    
    if (result.error) {
      console.error("Slack API error:", result.error);
    } else {
      console.log(`Slack notification sent successfully to channel: ${useChannelId}`);
    }
  } catch (error: any) {
    console.error("Failed to send Slack notification:", error);
    if (error.data) {
      console.error("Slack API error details:", error.data);
    }
    throw error; // Re-throw to let calling code handle appropriately
  }
}

export async function notifyEmailCapture(data: {
  email: string;
  childName?: string;
  country?: string;
  countryCode?: string;
  flag?: string;
  ipAddress?: string;
  sessionId?: string;
  activityContext?: string;
  achievement?: string;
}) {
  const locationInfo = data.country ? ` from ${data.flag} ${data.country}` : "";
  const childInfo = data.childName ? ` for child: ${data.childName}` : "";
  const achievementInfo = data.achievement ? ` after earning "${data.achievement}"` : "";
  
  const title = data.achievement ? "🏆 *Achievement Email Capture*" : "🎯 *New Email Capture*";
  
  await sendSlackNotification({
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: title
        }
      },
      {
        type: "section",
        fields: [
          {
            type: "mrkdwn",
            text: `*Email:* ${data.email}`
          },
          {
            type: "mrkdwn",
            text: `*Location:* ${data.flag} ${data.country || "Unknown"}${data.countryCode ? ` (${data.countryCode})` : ""}`
          }
        ]
      },
      ...(data.ipAddress ? [{
        type: "section",
        fields: [
          {
            type: "mrkdwn",
            text: `*IP Address:* \`${data.ipAddress}\``
          }
        ]
      }] : []),
      ...(data.childName ? [{
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Child Name:* ${data.childName}`
        }
      }] : []),
      ...(data.achievement ? [{
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*🎖️ Achievement Unlocked:* ${data.achievement}`
        }
      }] : []),
      ...(data.activityContext ? [{
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Activity Context:* ${data.activityContext}`
        }
      }] : []),
      {
        type: "context",
        elements: [
          {
            type: "mrkdwn",
            text: `Session: ${data.sessionId || "N/A"} | Time: <!date^${Math.floor(Date.now() / 1000)}^{date_short_pretty} at {time}|${new Date().toISOString()}>`
          }
        ]
      }
    ],
    text: `New email capture: ${data.email}${locationInfo}${childInfo}${achievementInfo}`
  });
}

export async function notifyActivityCompletion(data: {
  email: string;
  childName: string;
  achievement: string;
  activityTitle: string;
  country?: string;
  countryCode?: string;
  flag?: string;
  ipAddress?: string;
  age?: number;
  sessionId?: string;
}) {
  await sendSlackNotification({
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: "🌟 *Activity Completion & Email Capture*"
        }
      },
      {
        type: "section",
        fields: [
          {
            type: "mrkdwn",
            text: `*Child:* ${data.childName} (${data.age ? `${data.age} years old` : 'age unknown'})`
          },
          {
            type: "mrkdwn",
            text: `*Parent Email:* ${data.email}`
          }
        ]
      },
      {
        type: "section",
        fields: [
          {
            type: "mrkdwn",
            text: `*🏆 Achievement:* ${data.achievement}`
          },
          {
            type: "mrkdwn",
            text: `*Location:* ${data.flag} ${data.country || "Unknown"}${data.countryCode ? ` (${data.countryCode})` : ""}`
          }
        ]
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*📚 Activity:* ${data.activityTitle}`
        }
      },
      ...(data.ipAddress ? [{
        type: "section",
        fields: [
          {
            type: "mrkdwn",
            text: `*IP Address:* \`${data.ipAddress}\``
          }
        ]
      }] : []),
      {
        type: "context",
        elements: [
          {
            type: "mrkdwn",
            text: `Session: ${data.sessionId || "N/A"} | Time: <!date^${Math.floor(Date.now() / 1000)}^{date_short_pretty} at {time}|${new Date().toISOString()}>`
          }
        ]
      }
    ],
    text: `🏆 ${data.childName} earned "${data.achievement}" from ${data.flag} ${data.country} - Parent email: ${data.email}`
  });
}

export async function notifyNewSubscription(data: {
  email: string;
  plan: string;
  tier: "free" | "basic" | "premium" | "family";
  amount?: number;
  childProfiles?: number;
}) {
  const emoji = data.tier === "free" ? "🆓" : data.tier === "family" ? "👨‍👩‍👧‍👦" : data.tier === "premium" ? "⭐" : "✨";
  const amountText = data.amount ? ` ($${(data.amount / 100).toFixed(2)}/month)` : "";
  
  await sendSlackNotification({
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `${emoji} *New ${data.tier === "free" ? "Free Account" : "Subscription"}!*`
        }
      },
      {
        type: "section",
        fields: [
          {
            type: "mrkdwn",
            text: `*Email:* ${data.email}`
          },
          {
            type: "mrkdwn",
            text: `*Plan:* ${data.plan}${amountText}`
          }
        ]
      },
      ...(data.childProfiles ? [{
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Child Profiles:* ${data.childProfiles}`
        }
      }] : []),
      {
        type: "context",
        elements: [
          {
            type: "mrkdwn",
            text: `Time: <!date^${Math.floor(Date.now() / 1000)}^{date_short_pretty} at {time}|${new Date().toISOString()}>`
          }
        ]
      }
    ],
    text: `New ${data.tier} subscription: ${data.email} - ${data.plan}${amountText}`
  });
}

export async function notifySubscriptionChange(data: {
  email: string;
  fromPlan: string;
  toPlan: string;
  action: "upgrade" | "downgrade" | "cancel";
}) {
  const emoji = data.action === "upgrade" ? "📈" : data.action === "downgrade" ? "📉" : "❌";
  
  await sendSlackNotification({
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `${emoji} *Subscription ${data.action === "cancel" ? "Cancelled" : data.action === "upgrade" ? "Upgraded" : "Downgraded"}*`
        }
      },
      {
        type: "section",
        fields: [
          {
            type: "mrkdwn",
            text: `*Email:* ${data.email}`
          },
          {
            type: "mrkdwn",
            text: `*From:* ${data.fromPlan}`
          },
          ...(data.action !== "cancel" ? [{
            type: "mrkdwn",
            text: `*To:* ${data.toPlan}`
          }] : [])
        ]
      },
      {
        type: "context",
        elements: [
          {
            type: "mrkdwn",
            text: `Time: <!date^${Math.floor(Date.now() / 1000)}^{date_short_pretty} at {time}|${new Date().toISOString()}>`
          }
        ]
      }
    ],
    text: `Subscription ${data.action}: ${data.email} - ${data.fromPlan} → ${data.toPlan}`
  });
}

export async function notifyContactForm(data: {
  name: string;
  email: string;
  subject: string;
  message: string;
  inquiryType: string;
  companyOrganization?: string;
  roleTitle?: string;
  contactPreference: string;
  timeline: string;
  country?: string;
  countryCode?: string;
  flag?: string;
  ipAddress?: string;
}) {
  if (!contactChannelId) {
    console.log("Contact form Slack notification skipped (SLACK_CONTACT_CHANNEL_ID not configured)");
    return;
  }
  
  const inquiryEmoji = data.inquiryType === "partnership" ? "🤝" : 
                       data.inquiryType === "media" ? "📰" : 
                       data.inquiryType === "educational" ? "🎓" : 
                       data.inquiryType === "integration" ? "🔧" : 
                       data.inquiryType === "investment" ? "💰" : "💼";
  const timelineEmoji = data.timeline === "urgent" ? "⚡" : 
                        data.timeline === "soon" ? "📅" : "🕒";
  const locationInfo = data.country ? ` from ${data.flag} ${data.country}` : "";
  
  // Build the blocks array properly with proper field structure
  const blocks = [
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `${inquiryEmoji} *New Business Inquiry Received*`
      }
    },
    {
      type: "section",
      fields: [
        {
          type: "mrkdwn",
          text: `*Contact:* ${data.name}`
        },
        {
          type: "mrkdwn",
          text: `*Email:* ${data.email}`
        }
      ]
    },
    {
      type: "section",
      fields: [
        {
          type: "mrkdwn",
          text: `*Inquiry Type:* ${data.inquiryType.charAt(0).toUpperCase() + data.inquiryType.slice(1)} ${inquiryEmoji}`
        },
        {
          type: "mrkdwn",
          text: `*Timeline:* ${data.timeline.charAt(0).toUpperCase() + data.timeline.slice(1)} ${timelineEmoji}`
        }
      ]
    }
  ];

  // Add company/role section if data exists
  if (data.companyOrganization || data.roleTitle) {
    const fields = [];
    if (data.companyOrganization) {
      fields.push({
        type: "mrkdwn",
        text: `*Company:* ${data.companyOrganization}`
      });
    }
    if (data.roleTitle) {
      fields.push({
        type: "mrkdwn",
        text: `*Role:* ${data.roleTitle}`
      });
    }
    blocks.push({
      type: "section",
      fields: fields
    });
  }

  // Add contact preference and location
  blocks.push({
    type: "section",
    fields: [
      {
        type: "mrkdwn",
        text: `*Contact Preference:* ${data.contactPreference.replace('_', ' ').toUpperCase()}`
      },
      {
        type: "mrkdwn",
        text: `*Location:* ${data.flag || '🌍'} ${data.country || "Unknown"}${data.countryCode ? ` (${data.countryCode})` : ""}`
      }
    ]
  });

  // Add subject
  blocks.push({
    type: "section",
    text: {
      type: "mrkdwn",
      text: `*Subject:* ${data.subject}`
    }
  });

  // Add message content - ensure proper text formatting
  blocks.push({
    type: "section",
    text: {
      type: "mrkdwn",
      text: `*Business Inquiry Details:*\n${data.message.replace(/[<>&]/g, (match) => {
        switch (match) {
          case '<': return '&lt;';
          case '>': return '&gt;';
          case '&': return '&amp;';
          default: return match;
        }
      })}`
    }
  });

  // Add IP address if provided
  if (data.ipAddress) {
    blocks.push({
      type: "section",
      fields: [
        {
          type: "mrkdwn",
          text: `*IP Address:* \`${data.ipAddress}\``
        }
      ]
    });
  }

  // Add timestamp
  blocks.push({
    type: "context",
    elements: [
      {
        type: "mrkdwn",
        text: `Time: <!date^${Math.floor(Date.now() / 1000)}^{date_short_pretty} at {time}|${new Date().toISOString()}>`
      }
    ]
  });

  // Send notification to contact channel
  await sendSlackNotification({
    blocks: blocks,
    text: `${inquiryEmoji} Business inquiry: ${data.name} (${data.email}) - ${data.inquiryType} inquiry${locationInfo}`
  }, contactChannelId);
}

export async function notifySupportTicket(data: {
  ticketNumber: string;
  userName: string;
  userEmail: string;
  subject: string;
  category: string;
  priority: string;
  description: string;
  subscriptionTier?: string;
  childName?: string;
  childAge?: number;
  contactPreference: string;
  country?: string;
  countryCode?: string;
  flag?: string;
  ipAddress?: string;
  ticketId: string;
}) {
  if (!supportChannelId) {
    console.log("Support ticket Slack notification skipped (SLACK_SUPPORT_CHANNEL_ID not configured)");
    return;
  }

  const priorityEmoji = data.priority === "high" ? "🚨" : data.priority === "medium" ? "⚡" : "📋";
  const categoryEmoji = data.category === "Technical" ? "🔧" : 
                       data.category === "Billing" ? "💳" : 
                       data.category === "Content" ? "📚" : 
                       data.category === "Feature Request" ? "💡" : "❓";
  const tierBadge = data.subscriptionTier === "family" ? "👑 Family" : 
                    data.subscriptionTier === "premium" ? "⭐ Premium" : 
                    data.subscriptionTier === "basic" ? "✨ Basic" : "🆓 Free";
  
  const locationInfo = data.country ? ` from ${data.flag} ${data.country}` : "";
  const childInfo = data.childName ? ` (Child: ${data.childName}${data.childAge ? `, age ${data.childAge}` : ""})` : "";
  
  // Send to support tickets channel
  await sendSlackNotification({
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `🎫 *New Support Ticket ${data.ticketNumber}*`
        }
      },
      {
        type: "section",
        fields: [
          {
            type: "mrkdwn",
            text: `*User:* ${data.userName}`
          },
          {
            type: "mrkdwn",
            text: `*Email:* ${data.userEmail}`
          }
        ]
      },
      {
        type: "section",
        fields: [
          {
            type: "mrkdwn",
            text: `*Plan:* ${tierBadge}`
          },
          {
            type: "mrkdwn",
            text: `*Location:* ${data.flag} ${data.country || "Unknown"}${data.countryCode ? ` (${data.countryCode})` : ""}`
          }
        ]
      },
      {
        type: "section",
        fields: [
          {
            type: "mrkdwn",
            text: `*Category:* ${categoryEmoji} ${data.category}`
          },
          {
            type: "mrkdwn",
            text: `*Priority:* ${priorityEmoji} ${data.priority.toUpperCase()}`
          }
        ]
      },
      ...(data.childName ? [{
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Child Profile:* ${data.childName}${data.childAge ? ` (${data.childAge} years old)` : ""}`
        }
      }] : []),
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Subject:* ${data.subject}`
        }
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Description:*\n${data.description}`
        }
      },
      {
        type: "section",
        fields: [
          {
            type: "mrkdwn",
            text: `*Contact Preference:* ${data.contactPreference === "email" ? "📧 Email" : "💬 Platform Message"}`
          },
          ...(data.ipAddress ? [{
            type: "mrkdwn",
            text: `*IP Address:* \`${data.ipAddress}\``
          }] : [])
        ]
      },
      {
        type: "divider"
      },
      {
        type: "actions",
        elements: [
          {
            type: "button",
            text: {
              type: "plain_text",
              text: "🏃‍♂️ Take This Ticket"
            },
            style: "primary",
            action_id: `assign_ticket_${data.ticketId}`
          },
          {
            type: "button",
            text: {
              type: "plain_text",
              text: "🔍 View Details"
            },
            action_id: `view_ticket_${data.ticketId}`
          },
          {
            type: "button",
            text: {
              type: "plain_text",
              text: "✅ Mark Resolved"
            },
            style: "danger",
            action_id: `resolve_ticket_${data.ticketId}`
          }
        ]
      },
      {
        type: "context",
        elements: [
          {
            type: "mrkdwn",
            text: `Ticket ID: \`${data.ticketId}\` | Time: <!date^${Math.floor(Date.now() / 1000)}^{date_short_pretty} at {time}|${new Date().toISOString()}>`
          }
        ]
      }
    ],
    text: `🎫 Support Ticket ${data.ticketNumber}: ${data.userName} (${tierBadge}) - ${data.category}: ${data.subject}${locationInfo}${childInfo}`
  }, supportChannelId); // Route to support tickets channel
}