import { WebClient } from "@slack/web-api";

if (!process.env.SLACK_BOT_TOKEN) {
  console.warn("SLACK_BOT_TOKEN not set - Slack notifications disabled");
}

if (!process.env.SLACK_CHANNEL_ID) {
  console.warn("SLACK_CHANNEL_ID not set - Slack notifications disabled");
}

const slack = process.env.SLACK_BOT_TOKEN ? new WebClient(process.env.SLACK_BOT_TOKEN) : null;
const channelId = process.env.SLACK_CHANNEL_ID;

export async function sendSlackNotification(message: {
  text: string;
  blocks?: any[];
}) {
  if (!slack || !channelId) {
    console.log("Slack notification skipped (not configured):", message.text);
    return;
  }

  try {
    await slack.chat.postMessage({
      channel: channelId,
      text: message.text,
      ...(message.blocks ? { blocks: message.blocks } : {})
    });
  } catch (error) {
    console.error("Failed to send Slack notification:", error);
  }
}

export async function notifyEmailCapture(data: {
  email: string;
  childName?: string;
  country?: string;
  sessionId?: string;
  activityContext?: string;
  achievement?: string;
}) {
  const locationInfo = data.country ? ` from ${data.country}` : "";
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
            text: `*Location:* ${data.country || "Unknown"}`
          }
        ]
      },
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
        text: {
          type: "mrkdwn",
          text: `*🏆 Achievement:* ${data.achievement}`
        }
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*📚 Activity:* ${data.activityTitle}`
        }
      },
      ...(data.country ? [{
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*🌍 Location:* ${data.country}`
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
    text: `🏆 ${data.childName} earned "${data.achievement}" - Parent email: ${data.email}`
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