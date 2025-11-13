import OpenAI from 'openai';
import { db } from '../db';
import { curriculumContent, dailyInspiration, InsertCurriculumContent, InsertDailyInspiration } from '@shared/schema';
import { eq, and } from 'drizzle-orm';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Age group type for curriculum
type AgeGroup = '4-5' | '5-6' | '6-7' | '7-8' | '8-9' | '9-10' | '10-11' | '11-12';

// Curriculum generation configuration
export interface CurriculumConfig {
  ageGroup: AgeGroup;
  startWeek: number;
  endWeek: number;
  locationContext?: string;
  curriculumStandard?: 'AU' | 'US' | 'UK' | 'IB';
}

// Subject content structure
export interface SubjectContent {
  duration: number; // minutes
  learningObjectives: string[];
  activities: {
    type: 'exploration' | 'practice' | 'creation' | 'assessment';
    title: string;
    description: string;
    instructions: string[];
    materials: string[];
  }[];
  assessmentQuestions: string[];
  extensionActivities: string[];
}

// Complete lesson structure
export interface GeneratedLesson {
  ageGroup: AgeGroup;
  academicWeek: number;
  lessonDay: number;
  theme: string;
  locationContext?: string;
  curriculumStandard: string;
  totalDurationMinutes: number;

  // 5 Core Subjects
  mathematicsContent: SubjectContent;
  literacyContent: SubjectContent;
  scienceContent: SubjectContent;
  socialStudiesContent: SubjectContent;
  creativeArtsContent: SubjectContent;

  // 3 Elective Subjects
  climateChangeContent: SubjectContent;
  nutritionHealthContent: SubjectContent;
  financialLiteracyContent: SubjectContent;

  // Supporting materials
  dailyAssessment: {
    formativeQuestions: string[];
    observationPoints: string[];
    successCriteria: string[];
  };
  aiTutorPrompts: {
    introductionPrompt: string;
    guidancePrompts: string[];
    encouragementPhrases: string[];
  };
  voiceInstructions: {
    startOfDay: string;
    subjectTransitions: string[];
    endOfDay: string;
  };
  parentNotes: string;
}

// Duration allocations by age group (in minutes)
const SUBJECT_DURATIONS: Record<AgeGroup, Record<string, number>> = {
  '4-5': {
    mathematics: 15,
    literacy: 20,
    science: 15,
    socialStudies: 10,
    creativeArts: 20,
    climateChange: 10,
    nutritionHealth: 10,
    financialLiteracy: 10
  },
  '5-6': {
    mathematics: 20,
    literacy: 25,
    science: 15,
    socialStudies: 15,
    creativeArts: 20,
    climateChange: 10,
    nutritionHealth: 10,
    financialLiteracy: 10
  },
  '6-7': {
    mathematics: 25,
    literacy: 30,
    science: 20,
    socialStudies: 15,
    creativeArts: 20,
    climateChange: 15,
    nutritionHealth: 10,
    financialLiteracy: 10
  },
  '7-8': {
    mathematics: 30,
    literacy: 30,
    science: 25,
    socialStudies: 20,
    creativeArts: 20,
    climateChange: 15,
    nutritionHealth: 15,
    financialLiteracy: 15
  },
  '8-9': {
    mathematics: 35,
    literacy: 35,
    science: 30,
    socialStudies: 20,
    creativeArts: 20,
    climateChange: 15,
    nutritionHealth: 15,
    financialLiteracy: 15
  },
  '9-10': {
    mathematics: 40,
    literacy: 35,
    science: 30,
    socialStudies: 25,
    creativeArts: 20,
    climateChange: 20,
    nutritionHealth: 15,
    financialLiteracy: 20
  },
  '10-11': {
    mathematics: 40,
    literacy: 40,
    science: 35,
    socialStudies: 25,
    creativeArts: 20,
    climateChange: 20,
    nutritionHealth: 20,
    financialLiteracy: 20
  },
  '11-12': {
    mathematics: 45,
    literacy: 40,
    science: 35,
    socialStudies: 30,
    creativeArts: 20,
    climateChange: 20,
    nutritionHealth: 20,
    financialLiteracy: 20
  }
};

export class EnhancedCurriculumGenerator {
  /**
   * Generate curriculum content for a range of weeks
   */
  async generateCurriculum(config: CurriculumConfig): Promise<void> {
    console.log(`Generating curriculum for age ${config.ageGroup}, weeks ${config.startWeek}-${config.endWeek}`);

    for (let week = config.startWeek; week <= config.endWeek; week++) {
      console.log(`\nGenerating week ${week}...`);

      for (let day = 1; day <= 5; day++) {
        console.log(`  Day ${day}...`);

        try {
          const lesson = await this.generateCompleteLesson({
            ageGroup: config.ageGroup,
            academicWeek: week,
            lessonDay: day,
            locationContext: config.locationContext,
            curriculumStandard: config.curriculumStandard || 'AU'
          });

          await this.saveLessonToDatabase(lesson);
          console.log(`    ✓ Saved week ${week}, day ${day}`);

          // Rate limiting - wait 1 second between OpenAI calls
          await new Promise(resolve => setTimeout(resolve, 1000));
        } catch (error) {
          console.error(`    ✗ Error generating week ${week}, day ${day}:`, error);
          throw error;
        }
      }
    }

    console.log(`\n✓ Curriculum generation complete!`);
  }

  /**
   * Generate a complete lesson with all 8 subjects
   */
  private async generateCompleteLesson(params: {
    ageGroup: AgeGroup;
    academicWeek: number;
    lessonDay: number;
    locationContext?: string;
    curriculumStandard: string;
  }): Promise<GeneratedLesson> {
    const { ageGroup, academicWeek, lessonDay, locationContext, curriculumStandard } = params;
    const durations = SUBJECT_DURATIONS[ageGroup];

    // Generate weekly theme based on week number and age
    const theme = await this.generateWeeklyTheme(ageGroup, academicWeek, locationContext);

    // Generate content for all 8 subjects using OpenAI
    const prompt = this.createLessonPrompt(ageGroup, academicWeek, lessonDay, theme, locationContext);

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `You are an expert worldschooling curriculum designer creating comprehensive daily lessons for nomadic families. Generate detailed, engaging content for all 8 subjects (5 core + 3 electives) that adapts to any location worldwide. Focus on hands-on, experiential learning that connects to the child's surroundings.`
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.8,
    });

    const content = JSON.parse(completion.choices[0].message.content || '{}');

    // Structure the complete lesson
    const lesson: GeneratedLesson = {
      ageGroup,
      academicWeek,
      lessonDay,
      theme: content.theme || theme,
      locationContext,
      curriculumStandard,
      totalDurationMinutes: Object.values(durations).reduce((sum: number, val: number) => sum + val, 0),

      // Core subjects
      mathematicsContent: content.mathematics || this.createDefaultSubjectContent('Mathematics', durations.mathematics),
      literacyContent: content.literacy || this.createDefaultSubjectContent('Literacy', durations.literacy),
      scienceContent: content.science || this.createDefaultSubjectContent('Science', durations.science),
      socialStudiesContent: content.socialStudies || this.createDefaultSubjectContent('Social Studies', durations.socialStudies),
      creativeArtsContent: content.creativeArts || this.createDefaultSubjectContent('Creative Arts', durations.creativeArts),

      // Elective subjects
      climateChangeContent: content.climateChange || this.createDefaultSubjectContent('Climate Change', durations.climateChange),
      nutritionHealthContent: content.nutritionHealth || this.createDefaultSubjectContent('Nutrition', durations.nutritionHealth),
      financialLiteracyContent: content.financialLiteracy || this.createDefaultSubjectContent('Financial Literacy', durations.financialLiteracy),

      // Supporting materials
      dailyAssessment: content.dailyAssessment || this.createDefaultAssessment(),
      aiTutorPrompts: content.aiTutorPrompts || this.createDefaultAIPrompts(theme, ageGroup),
      voiceInstructions: content.voiceInstructions || this.createDefaultVoiceInstructions(theme),
      parentNotes: content.parentNotes || `Today's theme is ${theme}. Support your child's learning by exploring these concepts in your current location.`
    };

    return lesson;
  }

  /**
   * Create OpenAI prompt for lesson generation
   */
  private createLessonPrompt(
    ageGroup: AgeGroup,
    week: number,
    day: number,
    theme: string,
    locationContext?: string
  ): string {
    const durations = SUBJECT_DURATIONS[ageGroup];
    const [minAge, maxAge] = ageGroup.split('-').map(Number);

    return `Generate a complete daily lesson plan for a ${ageGroup} year old worldschooling child.

**LESSON DETAILS:**
- Age Group: ${ageGroup} years
- Week: ${week} of 40
- Day: ${day} of 5 (Monday-Friday)
- Theme: ${theme}
${locationContext ? `- Current Location: ${locationContext}` : ''}

**REQUIRED OUTPUT (JSON format):**
{
  "theme": "${theme}",
  "mathematics": {
    "duration": ${durations.mathematics},
    "learningObjectives": ["objective 1", "objective 2", "objective 3"],
    "activities": [
      {
        "type": "exploration",
        "title": "Activity title",
        "description": "Brief description",
        "instructions": ["step 1", "step 2", "step 3"],
        "materials": ["material 1", "material 2"]
      }
    ],
    "assessmentQuestions": ["question 1", "question 2"],
    "extensionActivities": ["extension 1", "extension 2"]
  },
  "literacy": { ... same structure ... },
  "science": { ... same structure ... },
  "socialStudies": { ... same structure ... },
  "creativeArts": { ... same structure ... },
  "climateChange": { ... same structure ... },
  "nutritionHealth": { ... same structure ... },
  "financialLiteracy": { ... same structure ... },
  "dailyAssessment": {
    "formativeQuestions": ["question 1", "question 2"],
    "observationPoints": ["what to observe 1", "what to observe 2"],
    "successCriteria": ["criteria 1", "criteria 2"]
  },
  "aiTutorPrompts": {
    "introductionPrompt": "Hello! Today we're exploring...",
    "guidancePrompts": ["prompt 1", "prompt 2"],
    "encouragementPhrases": ["phrase 1", "phrase 2"]
  },
  "voiceInstructions": {
    "startOfDay": "Good morning! Let's start our learning adventure...",
    "subjectTransitions": ["transition 1", "transition 2"],
    "endOfDay": "Great work today! You learned about..."
  },
  "parentNotes": "Guide for parents on how to support this lesson"
}

**REQUIREMENTS:**
1. Age-appropriate content for ${minAge}-${maxAge} year olds
2. Hands-on, experiential learning activities
3. Location-adaptive (can be done anywhere in the world)
4. Minimal materials needed (household items preferred)
5. Connect all subjects to the daily theme
6. Include sensory and kinesthetic activities
7. Make it fun and engaging for nomadic children
8. Incorporate cultural awareness and global citizenship
9. Support independent learning where appropriate for age
10. Provide clear parent guidance

Generate comprehensive, creative content that makes learning an adventure!`;
  }

  /**
   * Generate weekly theme based on week number and age
   */
  private async generateWeeklyTheme(ageGroup: AgeGroup, week: number, locationContext?: string): Promise<string> {
    const themes = [
      'Exploring Our World',
      'Nature and Living Things',
      'Community and Culture',
      'Numbers and Patterns',
      'Stories and Expression',
      'Science in Action',
      'Creative Discoveries',
      'Global Connections'
    ];

    // Cycle through themes with variation
    const baseTheme = themes[(week - 1) % themes.length];

    if (locationContext) {
      return `${baseTheme} - ${locationContext} Edition`;
    }

    return `${baseTheme} (Week ${week})`;
  }

  /**
   * Create default subject content (fallback if OpenAI fails)
   */
  private createDefaultSubjectContent(subjectName: string, duration: number): SubjectContent {
    return {
      duration,
      learningObjectives: [
        `Explore basic concepts in ${subjectName}`,
        `Practice key skills through hands-on activities`,
        `Connect learning to real-world experiences`
      ],
      activities: [
        {
          type: 'exploration',
          title: `Discovering ${subjectName}`,
          description: `Introduction to today's ${subjectName} concepts`,
          instructions: [
            'Gather materials',
            'Explore the concept through observation',
            'Discuss what you discovered'
          ],
          materials: ['paper', 'pencils', 'household items']
        }
      ],
      assessmentQuestions: [
        'What did you learn today?',
        'Can you show me what you discovered?'
      ],
      extensionActivities: [
        'Practice this skill in a different way',
        'Teach someone else what you learned'
      ]
    };
  }

  /**
   * Create default assessment structure
   */
  private createDefaultAssessment() {
    return {
      formativeQuestions: [
        'What was most interesting today?',
        'What was challenging?',
        'What do you want to learn more about?'
      ],
      observationPoints: [
        'Engagement and curiosity',
        'Ability to follow instructions',
        'Quality of work produced'
      ],
      successCriteria: [
        'Completed activities with effort',
        'Demonstrated understanding of key concepts',
        'Showed progress from previous lessons'
      ]
    };
  }

  /**
   * Create default AI tutor prompts
   */
  private createDefaultAIPrompts(theme: string, ageGroup: AgeGroup) {
    return {
      introductionPrompt: `Hello! I'm excited to help you learn today. We're going to explore ${theme} together. Are you ready to start our adventure?`,
      guidancePrompts: [
        `Let's think about this together. What do you notice?`,
        `You're doing great! What could we try next?`,
        `That's an interesting idea. Tell me more about what you're thinking.`
      ],
      encouragementPhrases: [
        `Excellent thinking!`,
        `I love how you're working through this!`,
        `You're making great progress!`,
        `Keep up the wonderful work!`
      ]
    };
  }

  /**
   * Create default voice instructions
   */
  private createDefaultVoiceInstructions(theme: string) {
    return {
      startOfDay: `Good morning, learner! Today we're going on an adventure to explore ${theme}. Let's get started!`,
      subjectTransitions: [
        `Great work! Now let's move on to our next subject.`,
        `You're doing wonderfully! Ready for the next activity?`,
        `Time to switch gears and explore something new!`
      ],
      endOfDay: `Fantastic job today! You learned so much about ${theme}. Be proud of your hard work!`
    };
  }

  /**
   * Save lesson to database
   */
  private async saveLessonToDatabase(lesson: GeneratedLesson): Promise<void> {
    const insertData: InsertCurriculumContent = {
      ageGroup: lesson.ageGroup,
      academicWeek: lesson.academicWeek,
      lessonDay: lesson.lessonDay,
      theme: lesson.theme,
      locationContext: lesson.locationContext,
      curriculumStandard: lesson.curriculumStandard,
      totalDurationMinutes: lesson.totalDurationMinutes,

      // Core subjects
      mathematicsContent: lesson.mathematicsContent,
      literacyContent: lesson.literacyContent,
      scienceContent: lesson.scienceContent,
      socialStudiesContent: lesson.socialStudiesContent,
      creativeArtsContent: lesson.creativeArtsContent,

      // Electives
      climateChangeContent: lesson.climateChangeContent,
      nutritionHealthContent: lesson.nutritionHealthContent,
      financialLiteracyContent: lesson.financialLiteracyContent,

      // Supporting materials
      dailyAssessment: lesson.dailyAssessment,
      aiTutorPrompts: lesson.aiTutorPrompts,
      voiceInstructions: lesson.voiceInstructions,
      parentNotes: lesson.parentNotes,

      isPublished: true,
      qualityReviewStatus: 'pending'
    };

    await db.insert(curriculumContent).values(insertData);
  }

  /**
   * Generate daily inspiration content
   */
  async generateDailyInspiration(ageGroup: AgeGroup, date: Date): Promise<void> {
    const prompt = `Generate daily inspiration for a ${ageGroup} year old child.

**OUTPUT (JSON format):**
{
  "affirmationText": "I am capable and strong...",
  "affirmationTheme": "confidence/growth/kindness/resilience",
  "quoteText": "Quote from famous person",
  "quoteAuthor": "Author name",
  "quoteExplanation": "Child-friendly explanation of what this quote means",
  "culturalConnection": "How this relates to children from any culture",
  "reflectionPrompt": "Question to help child think about this"
}

Make it age-appropriate, positive, and globally inclusive.`;

    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'You are a child development expert creating inspiring, age-appropriate daily affirmations and quotes for worldschooling children.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.9,
      });

      const content = JSON.parse(completion.choices[0].message.content || '{}');

      const insertData: InsertDailyInspiration = {
        contentDate: date,
        ageGroup,
        affirmationText: content.affirmationText,
        affirmationTheme: content.affirmationTheme,
        affirmationAudioUrl: null,
        quoteText: content.quoteText,
        quoteAuthor: content.quoteAuthor,
        quoteExplanation: content.quoteExplanation,
        culturalConnection: content.culturalConnection,
        reflectionPrompt: content.reflectionPrompt,
        illustrationUrl: null,
        isActive: true
      };

      await db.insert(dailyInspiration).values(insertData);
      console.log(`✓ Generated inspiration for ${ageGroup} on ${date.toISOString().split('T')[0]}`);
    } catch (error) {
      console.error('Error generating daily inspiration:', error);
      throw error;
    }
  }

  /**
   * Check if curriculum exists for given parameters
   */
  async checkExistingCurriculum(ageGroup: AgeGroup, week: number, day: number): Promise<boolean> {
    const existing = await db
      .select()
      .from(curriculumContent)
      .where(
        and(
          eq(curriculumContent.ageGroup, ageGroup),
          eq(curriculumContent.academicWeek, week),
          eq(curriculumContent.lessonDay, day)
        )
      )
      .limit(1);

    return existing.length > 0;
  }
}

// Export singleton instance
export const enhancedCurriculumGenerator = new EnhancedCurriculumGenerator();

// CLI function for manual generation
export async function generateCurriculumCLI(config: CurriculumConfig) {
  console.log('🎓 Enhanced Curriculum Generator\n');
  console.log('Configuration:', JSON.stringify(config, null, 2));
  console.log('\nStarting generation...\n');

  try {
    await enhancedCurriculumGenerator.generateCurriculum(config);
    console.log('\n✅ Curriculum generation complete!');
  } catch (error) {
    console.error('\n❌ Error generating curriculum:', error);
    process.exit(1);
  }
}
