import OpenAI from 'openai';
import { db } from '../db';
import { dailyInspiration, InsertDailyInspiration } from '@shared/schema';
import { eq, and } from 'drizzle-orm';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

type AgeGroup = '4-5' | '5-6' | '6-7' | '7-8' | '8-9' | '9-10' | '10-11' | '11-12';

// Inspiration themes for variety
const AFFIRMATION_THEMES = [
  'confidence',
  'growth mindset',
  'kindness',
  'resilience',
  'curiosity',
  'creativity',
  'courage',
  'perseverance',
  'empathy',
  'gratitude',
  'self-belief',
  'friendship'
];

export interface InspirationContent {
  affirmationText: string;
  affirmationTheme: string;
  quoteText: string;
  quoteAuthor: string;
  quoteExplanation: string;
  culturalConnection: string;
  reflectionPrompt: string;
}

export class InspirationGenerator {
  /**
   * Generate daily inspiration for all age groups for a date range
   */
  async generateBulkInspiration(startDate: Date, endDate: Date): Promise<void> {
    const ageGroups: AgeGroup[] = ['4-5', '5-6', '6-7', '7-8', '8-9', '9-10', '10-11', '11-12'];

    let currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      console.log(`\nGenerating inspiration for ${currentDate.toISOString().split('T')[0]}`);

      for (const ageGroup of ageGroups) {
        try {
          const exists = await this.checkExistingInspiration(ageGroup, currentDate);

          if (exists) {
            console.log(`  ⊙ ${ageGroup}: Already exists, skipping`);
            continue;
          }

          await this.generateDailyInspiration(ageGroup, currentDate);
          console.log(`  ✓ ${ageGroup}: Generated`);

          // Rate limiting - wait 500ms between OpenAI calls
          await new Promise(resolve => setTimeout(resolve, 500));
        } catch (error) {
          console.error(`  ✗ ${ageGroup}: Error -`, error);
        }
      }

      // Move to next day
      currentDate.setDate(currentDate.getDate() + 1);
    }

    console.log('\n✅ Bulk inspiration generation complete!');
  }

  /**
   * Generate single daily inspiration entry
   */
  async generateDailyInspiration(ageGroup: AgeGroup, date: Date): Promise<void> {
    const [minAge, maxAge] = ageGroup.split('-').map(Number);

    // Select theme for the day (rotate through themes)
    const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
    const theme = AFFIRMATION_THEMES[dayOfYear % AFFIRMATION_THEMES.length];

    const prompt = this.createInspirationPrompt(ageGroup, minAge, maxAge, theme);

    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'You are a child development expert and inspirational content creator. You specialize in creating age-appropriate, culturally inclusive, and empowering daily affirmations and quotes for worldschooling children from diverse backgrounds.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.9, // Higher temperature for creative, varied content
      });

      const content = JSON.parse(completion.choices[0].message.content || '{}');

      // Save to database
      const insertData: InsertDailyInspiration = {
        contentDate: date,
        ageGroup,
        affirmationText: content.affirmationText,
        affirmationTheme: theme,
        affirmationAudioUrl: null, // Could be generated later with TTS
        quoteText: content.quoteText,
        quoteAuthor: content.quoteAuthor,
        quoteExplanation: content.quoteExplanation,
        culturalConnection: content.culturalConnection,
        reflectionPrompt: content.reflectionPrompt,
        illustrationUrl: null, // Could be generated later with DALL-E
        isActive: true
      };

      await db.insert(dailyInspiration).values(insertData);
    } catch (error) {
      console.error(`Error generating inspiration for ${ageGroup} on ${date.toISOString()}:`, error);
      throw error;
    }
  }

  /**
   * Create OpenAI prompt for inspiration generation
   */
  private createInspirationPrompt(ageGroup: AgeGroup, minAge: number, maxAge: number, theme: string): string {
    return `Generate daily inspiration content for a worldschooling child aged ${minAge}-${maxAge} years.

**TODAY'S THEME:** ${theme}

**REQUIRED OUTPUT (JSON format):**
{
  "affirmationText": "First-person positive affirmation (I am... / I can... / I will...)",
  "quoteText": "Inspirational quote from a diverse historical figure or thought leader",
  "quoteAuthor": "Name of quote author",
  "quoteExplanation": "Child-friendly explanation of what this quote means and why it matters (2-3 sentences)",
  "culturalConnection": "How this wisdom applies to children from any culture or background (1-2 sentences)",
  "reflectionPrompt": "Question to help the child reflect on how this applies to their life today"
}

**REQUIREMENTS:**

1. **Affirmation:**
   - Write in first person (I am, I can, I will)
   - Age-appropriate vocabulary for ${minAge}-${maxAge} year olds
   - Focus on ${theme}
   - Empowering but realistic
   - 1-2 sentences maximum
   - Example for younger: "I am brave enough to try new things, even when they seem hard."
   - Example for older: "I am capable of overcoming challenges, and each difficulty I face makes me stronger."

2. **Quote Selection:**
   - Choose from diverse global leaders, thinkers, artists, scientists
   - Include voices from different cultures, genders, backgrounds
   - Age-appropriate content and language
   - Relates to ${theme}
   - Avoid overly complex or abstract quotes for younger children

3. **Explanation:**
   - Simple, clear language appropriate for ${minAge}-${maxAge} year olds
   - Connect to child's everyday experiences
   - Show practical application
   - Encourage positive thinking

4. **Cultural Connection:**
   - Emphasize universal human values
   - Acknowledge diverse ways this wisdom shows up in different cultures
   - Inclusive of worldschooling lifestyle (traveling families, multiple cultures)
   - Avoid cultural stereotypes

5. **Reflection Prompt:**
   - Open-ended question
   - Encourages personal connection
   - Age-appropriate complexity
   - Can be discussed with parent or journaled

**TONE:**
- Warm, encouraging, and supportive
- Not preachy or condescending
- Celebrates child's unique perspective
- Acknowledges challenges while emphasizing growth
- Globally inclusive and culturally sensitive

Generate content that helps this worldschooling child feel confident, valued, and inspired to learn and grow!`;
  }

  /**
   * Check if inspiration already exists for date and age group
   */
  async checkExistingInspiration(ageGroup: AgeGroup, date: Date): Promise<boolean> {
    const existing = await db
      .select()
      .from(dailyInspiration)
      .where(
        and(
          eq(dailyInspiration.ageGroup, ageGroup),
          eq(dailyInspiration.contentDate, date)
        )
      )
      .limit(1);

    return existing.length > 0;
  }

  /**
   * Get inspiration for specific date and age group
   */
  async getInspiration(ageGroup: AgeGroup, date: Date) {
    const result = await db
      .select()
      .from(dailyInspiration)
      .where(
        and(
          eq(dailyInspiration.ageGroup, ageGroup),
          eq(dailyInspiration.contentDate, date),
          eq(dailyInspiration.isActive, true)
        )
      )
      .limit(1);

    return result[0] || null;
  }

  /**
   * Generate inspiration with fallback content (if OpenAI fails)
   */
  async generateWithFallback(ageGroup: AgeGroup, date: Date): Promise<void> {
    try {
      await this.generateDailyInspiration(ageGroup, date);
    } catch (error) {
      console.log(`OpenAI generation failed, using fallback content for ${ageGroup}`);

      // Fallback content
      const [minAge, maxAge] = ageGroup.split('-').map(Number);
      const fallbackContent = this.getFallbackContent(minAge, maxAge);

      const insertData: InsertDailyInspiration = {
        contentDate: date,
        ageGroup,
        ...fallbackContent,
        affirmationAudioUrl: null,
        illustrationUrl: null,
        isActive: true
      };

      await db.insert(dailyInspiration).values(insertData);
    }
  }

  /**
   * Fallback inspiration content (used if OpenAI is unavailable)
   */
  private getFallbackContent(minAge: number, maxAge: number) {
    const fallbacks = [
      {
        affirmationText: minAge <= 6
          ? "I am curious and I love to learn new things every day!"
          : "I am capable of learning anything I set my mind to, one step at a time.",
        affirmationTheme: "growth mindset",
        quoteText: "The more that you read, the more things you will know. The more that you learn, the more places you'll go.",
        quoteAuthor: "Dr. Seuss",
        quoteExplanation: minAge <= 6
          ? "This means that learning helps you discover amazing new places and ideas! Every book you read and every new thing you learn is like going on an adventure."
          : "Dr. Seuss is telling us that knowledge opens doors to opportunities. The more you learn, the more paths become available to you in life. Learning is the key to endless possibilities.",
        culturalConnection: "Around the world, people value education and learning because it helps us understand each other and make our world better. Learning connects all humans, no matter where we're from.",
        reflectionPrompt: minAge <= 6
          ? "What is something new you learned this week that made you excited?"
          : "What's one new skill or subject you'd like to explore this month, and why does it interest you?"
      },
      {
        affirmationText: minAge <= 6
          ? "I am kind to others and kind to myself!"
          : "I choose kindness in my words and actions, making the world a better place.",
        affirmationTheme: "kindness",
        quoteText: "No act of kindness, no matter how small, is ever wasted.",
        quoteAuthor: "Aesop",
        quoteExplanation: minAge <= 6
          ? "This means that being kind is always a good choice! Even tiny acts of kindness, like sharing or helping, make people happy."
          : "Aesop teaches us that every kind action matters, even if it seems small. A smile, a helping hand, or a kind word can change someone's day and create a ripple effect of positivity.",
        culturalConnection: "Kindness is valued in every culture around the world. Whether through words, actions, or traditions, showing care for others is a universal human value that brings communities together.",
        reflectionPrompt: minAge <= 6
          ? "Can you think of one kind thing you could do for someone today?"
          : "How did it feel the last time you showed kindness to someone? How can you spread more kindness today?"
      }
    ];

    // Rotate between fallback options
    const index = Math.floor(Math.random() * fallbacks.length);
    return fallbacks[index];
  }
}

// Export singleton instance
export const inspirationGenerator = new InspirationGenerator();

// CLI function for manual generation
export async function generateInspirationCLI(startDate: Date, endDate: Date) {
  console.log('✨ Daily Inspiration Generator\n');
  console.log(`Generating inspiration from ${startDate.toISOString().split('T')[0]} to ${endDate.toISOString().split('T')[0]}\n`);

  try {
    await inspirationGenerator.generateBulkInspiration(startDate, endDate);
    console.log('\n✅ Inspiration generation complete!');
  } catch (error) {
    console.error('\n❌ Error generating inspiration:', error);
    process.exit(1);
  }
}
