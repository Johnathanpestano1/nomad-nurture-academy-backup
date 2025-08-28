import { aiClient } from './ai-client';
import { tokenTracker } from './token-tracker';
import { db } from '../db';
import {
  contentDrafts,
  contentTemplates,
  approvalWorkflows,
  contentGenerationJobs,
  contentLocalizations,
  InsertContentDraft,
  InsertApprovalWorkflow,
  InsertContentGenerationJob
} from '@shared/schema';
import { eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';

// Age group definitions for content generation
const AGE_GROUP_CONFIG = {
  '2-4': {
    complexity: 'very simple',
    vocabulary: 'basic',
    sentenceLength: 'short',
    examples: 'concrete and visual',
    attention: '5-10 minutes'
  },
  '5-7': {
    complexity: 'simple',
    vocabulary: 'elementary',
    sentenceLength: 'simple',
    examples: 'relatable everyday',
    attention: '10-15 minutes'
  },
  '8-10': {
    complexity: 'moderate',
    vocabulary: 'expanding',
    sentenceLength: 'varied',
    examples: 'diverse real-world',
    attention: '15-20 minutes'
  },
  '10-12': {
    complexity: 'advanced',
    vocabulary: 'comprehensive',
    sentenceLength: 'complex',
    examples: 'abstract and analytical',
    attention: '20-30 minutes'
  }
};

// Curriculum standards by country
const CURRICULUM_STANDARDS = {
  US: {
    framework: 'Common Core State Standards',
    assessmentStyle: 'multiple choice and open response',
    culturalContext: 'American'
  },
  UK: {
    framework: 'National Curriculum of England',
    assessmentStyle: 'structured questions and essays',
    culturalContext: 'British'
  },
  AU: {
    framework: 'Australian Curriculum',
    assessmentStyle: 'integrated assessment tasks',
    culturalContext: 'Australian'
  }
};

export class ContentGenerationService {
  /**
   * Generate lesson content using AI
   */
  async generateLesson(params: {
    title: string;
    subject: string;
    ageGroup: string;
    countryCurriculum: string;
    learningObjectives?: string[];
    templateId?: number;
    userId: string;
  }): Promise<number> {
    const startTime = Date.now();
    const ageConfig = AGE_GROUP_CONFIG[params.ageGroup as keyof typeof AGE_GROUP_CONFIG];
    const curriculum = CURRICULUM_STANDARDS[params.countryCurriculum as keyof typeof CURRICULUM_STANDARDS];

    // Build generation prompt
    const prompt = `Create an educational lesson for ${params.ageGroup} year old children.

Subject: ${params.subject}
Title: ${params.title}
Curriculum Standard: ${curriculum?.framework || params.countryCurriculum}
${params.learningObjectives ? `Learning Objectives:\n${params.learningObjectives.join('\n')}` : ''}

Age-Appropriate Guidelines:
- Language complexity: ${ageConfig?.complexity || 'appropriate'}
- Vocabulary level: ${ageConfig?.vocabulary || 'grade-appropriate'}
- Sentence structure: ${ageConfig?.sentenceLength || 'clear'}
- Examples: Use ${ageConfig?.examples || 'relevant'} examples
- Lesson duration: ${ageConfig?.attention || '20 minutes'}

Generate a complete lesson with the following JSON structure:
{
  "introduction": {
    "hook": "An engaging opening to capture attention",
    "overview": "Brief lesson overview",
    "objectives": ["clear learning objectives"]
  },
  "mainContent": {
    "sections": [
      {
        "title": "Section title",
        "content": "Main teaching content",
        "examples": ["relevant examples"],
        "keyPoints": ["important concepts"]
      }
    ],
    "vocabulary": [
      {
        "term": "key term",
        "definition": "age-appropriate definition",
        "example": "usage example"
      }
    ]
  },
  "activities": [
    {
      "name": "Activity name",
      "type": "hands-on/discussion/game",
      "duration": "minutes",
      "instructions": ["step by step"],
      "materials": ["required materials"],
      "learningGoals": ["what students will learn"]
    }
  ],
  "assessment": {
    "checkForUnderstanding": ["questions to verify comprehension"],
    "practiceProblems": ["practice exercises"],
    "rubric": "assessment criteria"
  },
  "conclusion": {
    "summary": "Key takeaways",
    "extension": "Optional advanced activities",
    "homeConnection": "How parents can reinforce learning"
  }
}

Ensure content is factually accurate, engaging, and culturally appropriate.`;

    try {
      // Generate content using DeepSeek (cost-effective for bulk operations)
      const response = await aiClient.generateContent({
        model: 'deepseek',
        prompt,
        maxTokens: 2000,
        temperature: 0.7,
        responseFormat: 'json'
      });

      const content = JSON.parse(response.content);
      const tokensUsed = response.usage?.total_tokens || 0;
      const costCents = Math.ceil(tokensUsed * 0.0014); // DeepSeek pricing

      // Create content draft
      const [draft] = await db.insert(contentDrafts).values({
        type: 'lesson',
        title: params.title,
        subject: params.subject,
        ageGroup: params.ageGroup,
        countryCurriculum: params.countryCurriculum,
        content,
        metadata: {
          templateId: params.templateId,
          generationModel: 'deepseek',
          generationPrompt: prompt.substring(0, 500), // Store first 500 chars
          tokensUsed,
          costCents,
          generationTime: Date.now() - startTime
        },
        status: 'draft',
        createdBy: params.userId
      }).returning();

      // Create approval workflow
      await db.insert(approvalWorkflows).values({
        contentDraftId: draft.id,
        currentStage: 'quality_check',
        stages: [
          { stage: 'quality_check', status: 'pending' },
          { stage: 'educational_review', status: 'pending' },
          { stage: 'final_approval', status: 'pending' }
        ]
      });

      // Track token usage
      await tokenTracker.trackUsage({
        userId: params.userId,
        model: 'deepseek',
        tokensUsed,
        costCents,
        purpose: 'content_generation',
        metadata: { type: 'lesson', draftId: draft.id }
      });

      return draft.id;
    } catch (error) {
      console.error('Error generating lesson:', error);
      throw error;
    }
  }

  /**
   * Generate assessment questions
   */
  async generateAssessment(params: {
    subject: string;
    topic: string;
    ageGroup: string;
    countryCurriculum: string;
    questionCount: number;
    questionTypes: string[];
    userId: string;
  }): Promise<number> {
    const ageConfig = AGE_GROUP_CONFIG[params.ageGroup as keyof typeof AGE_GROUP_CONFIG];

    const prompt = `Create ${params.questionCount} assessment questions for ${params.ageGroup} year old children.

Subject: ${params.subject}
Topic: ${params.topic}
Question Types: ${params.questionTypes.join(', ')}

Age Guidelines:
- Language: ${ageConfig?.complexity || 'appropriate'} language
- Instructions: Clear and ${ageConfig?.sentenceLength || 'simple'}

Generate assessment with this JSON structure:
{
  "title": "Assessment title",
  "instructions": "Clear instructions for students",
  "questions": [
    {
      "id": "q1",
      "type": "multiple_choice/true_false/short_answer/matching",
      "question": "Question text",
      "options": ["for multiple choice"],
      "correctAnswer": "answer or answer key",
      "explanation": "Why this answer is correct",
      "points": 1,
      "difficulty": "easy/medium/hard",
      "learningObjective": "What this tests"
    }
  ],
  "scoringGuide": {
    "totalPoints": 10,
    "passingScore": 7,
    "gradingCriteria": "How to evaluate answers"
  }
}`;

    try {
      const response = await aiClient.generateContent({
        model: 'deepseek',
        prompt,
        maxTokens: 1500,
        temperature: 0.6,
        responseFormat: 'json'
      });

      const content = JSON.parse(response.content);
      const tokensUsed = response.usage?.total_tokens || 0;
      const costCents = Math.ceil(tokensUsed * 0.0014);

      const [draft] = await db.insert(contentDrafts).values({
        type: 'assessment',
        title: `${params.subject} Assessment - ${params.topic}`,
        subject: params.subject,
        ageGroup: params.ageGroup,
        countryCurriculum: params.countryCurriculum,
        content,
        metadata: {
          generationModel: 'deepseek',
          tokensUsed,
          costCents,
          generationTime: Date.now()
        },
        status: 'draft',
        createdBy: params.userId
      }).returning();

      return draft.id;
    } catch (error) {
      console.error('Error generating assessment:', error);
      throw error;
    }
  }

  /**
   * Generate interactive activity
   */
  async generateActivity(params: {
    subject: string;
    topic: string;
    ageGroup: string;
    activityType: string;
    duration: number;
    userId: string;
  }): Promise<number> {
    const prompt = `Create an interactive ${params.activityType} activity for ${params.ageGroup} year old children.

Subject: ${params.subject}
Topic: ${params.topic}
Duration: ${params.duration} minutes
Type: ${params.activityType}

Generate activity with JSON structure:
{
  "name": "Activity name",
  "description": "What students will do",
  "type": "${params.activityType}",
  "duration": ${params.duration},
  "materials": ["needed materials"],
  "setup": ["preparation steps"],
  "instructions": ["step-by-step guide"],
  "variations": ["different ways to do this"],
  "learningOutcomes": ["what students learn"],
  "assessmentTips": ["how to evaluate participation"]
}`;

    try {
      const response = await aiClient.generateContent({
        model: 'deepseek',
        prompt,
        maxTokens: 1000,
        temperature: 0.8,
        responseFormat: 'json'
      });

      const content = JSON.parse(response.content);
      const tokensUsed = response.usage?.total_tokens || 0;
      const costCents = Math.ceil(tokensUsed * 0.0014);

      const [draft] = await db.insert(contentDrafts).values({
        type: 'activity',
        title: content.name || `${params.subject} Activity`,
        subject: params.subject,
        ageGroup: params.ageGroup,
        countryCurriculum: 'ALL',
        content,
        metadata: {
          generationModel: 'deepseek',
          tokensUsed,
          costCents,
          generationTime: Date.now()
        },
        status: 'draft',
        createdBy: params.userId
      }).returning();

      return draft.id;
    } catch (error) {
      console.error('Error generating activity:', error);
      throw error;
    }
  }

  /**
   * Bulk generate content
   */
  async bulkGenerate(params: {
    type: 'lessons' | 'assessments' | 'activities';
    subjects: string[];
    ageGroups: string[];
    countries: string[];
    count: number;
    userId: string;
  }): Promise<string> {
    const batchId = `batch_${nanoid()}`;
    const totalItems = params.subjects.length * params.ageGroups.length * params.countries.length * params.count;

    // Create job record
    const [job] = await db.insert(contentGenerationJobs).values({
      batchId,
      type: `bulk_${params.type}`,
      config: {
        subjects: params.subjects,
        ageGroups: params.ageGroups,
        countries: params.countries,
        count: params.count
      },
      status: 'processing',
      totalItems,
      createdBy: params.userId
    }).returning();

    // Process in background (simplified for demo)
    this.processBulkGeneration(job.id, params);

    return batchId;
  }

  /**
   * Process bulk generation job
   */
  private async processBulkGeneration(jobId: number, params: any) {
    const generatedIds: number[] = [];
    let processedItems = 0;
    let successfulItems = 0;
    let totalTokens = 0;
    let totalCost = 0;

    try {
      await db.update(contentGenerationJobs)
        .set({ startedAt: new Date() })
        .where(eq(contentGenerationJobs.id, jobId));

      for (const subject of params.subjects) {
        for (const ageGroup of params.ageGroups) {
          for (const country of params.countries) {
            for (let i = 0; i < params.count; i++) {
              try {
                let draftId: number;
                
                if (params.type === 'lessons') {
                  draftId = await this.generateLesson({
                    title: `${subject} Lesson ${i + 1}`,
                    subject,
                    ageGroup,
                    countryCurriculum: country,
                    userId: params.userId
                  });
                } else if (params.type === 'assessments') {
                  draftId = await this.generateAssessment({
                    subject,
                    topic: `Topic ${i + 1}`,
                    ageGroup,
                    countryCurriculum: country,
                    questionCount: 10,
                    questionTypes: ['multiple_choice', 'short_answer'],
                    userId: params.userId
                  });
                } else {
                  draftId = await this.generateActivity({
                    subject,
                    topic: `Topic ${i + 1}`,
                    ageGroup,
                    activityType: 'hands-on',
                    duration: 20,
                    userId: params.userId
                  });
                }

                generatedIds.push(draftId);
                successfulItems++;

                // Update batch ID in draft
                await db.update(contentDrafts)
                  .set({ batchId: `batch_${jobId}` })
                  .where(eq(contentDrafts.id, draftId));

              } catch (error) {
                console.error(`Error generating item:`, error);
              }

              processedItems++;
              
              // Update progress
              await db.update(contentGenerationJobs)
                .set({
                  processedItems,
                  successfulItems
                })
                .where(eq(contentGenerationJobs.id, jobId));
            }
          }
        }
      }

      // Complete job
      await db.update(contentGenerationJobs)
        .set({
          status: 'completed',
          completedAt: new Date(),
          results: {
            generatedDraftIds: generatedIds,
            summary: `Generated ${successfulItems} items successfully`
          }
        })
        .where(eq(contentGenerationJobs.id, jobId));

    } catch (error) {
      console.error('Bulk generation error:', error);
      await db.update(contentGenerationJobs)
        .set({
          status: 'failed',
          completedAt: new Date(),
          results: {
            errors: [{ item: null, error: String(error) }]
          }
        })
        .where(eq(contentGenerationJobs.id, jobId));
    }
  }

  /**
   * Validate content quality
   */
  async validateContent(draftId: number): Promise<{
    errors: string[];
    warnings: string[];
    suggestions: string[];
    qualityScore: number;
  }> {
    const [draft] = await db.select()
      .from(contentDrafts)
      .where(eq(contentDrafts.id, draftId));

    if (!draft) throw new Error('Draft not found');

    const validationPrompt = `Review this educational content for quality and accuracy:

Content Type: ${draft.type}
Age Group: ${draft.ageGroup}
Subject: ${draft.subject}
Content: ${JSON.stringify(draft.content, null, 2).substring(0, 2000)}

Check for:
1. Factual accuracy
2. Age appropriateness
3. Educational value
4. Grammar and spelling
5. Cultural sensitivity
6. Curriculum alignment

Respond with JSON:
{
  "errors": ["critical issues that must be fixed"],
  "warnings": ["issues that should be addressed"],
  "suggestions": ["improvements to consider"],
  "scores": {
    "accuracy": 1-10,
    "ageAppropriate": 1-10,
    "educationalValue": 1-10,
    "clarity": 1-10
  }
}`;

    try {
      const response = await aiClient.generateContent({
        model: 'deepseek',
        prompt: validationPrompt,
        maxTokens: 500,
        temperature: 0.3,
        responseFormat: 'json'
      });

      const validation = JSON.parse(response.content);
      const avgScore = Object.values(validation.scores as Record<string, number>)
        .reduce((sum, score) => sum + score, 0) / 4;

      // Update draft with validation results
      await db.update(contentDrafts)
        .set({
          metadata: {
            ...draft.metadata,
            qualityScores: validation.scores,
            validationResults: {
              errors: validation.errors,
              warnings: validation.warnings,
              suggestions: validation.suggestions
            }
          }
        })
        .where(eq(contentDrafts.id, draftId));

      return {
        errors: validation.errors || [],
        warnings: validation.warnings || [],
        suggestions: validation.suggestions || [],
        qualityScore: avgScore
      };
    } catch (error) {
      console.error('Validation error:', error);
      throw error;
    }
  }

  /**
   * Localize content for different countries
   */
  async localizeContent(draftId: number, targetCountry: string): Promise<number> {
    const [draft] = await db.select()
      .from(contentDrafts)
      .where(eq(contentDrafts.id, draftId));

    if (!draft) throw new Error('Draft not found');

    const targetCurriculum = CURRICULUM_STANDARDS[targetCountry as keyof typeof CURRICULUM_STANDARDS];

    const prompt = `Adapt this educational content for ${targetCountry} curriculum:

Original Country: ${draft.countryCurriculum}
Target Country: ${targetCountry}
Target Framework: ${targetCurriculum?.framework}
Content: ${JSON.stringify(draft.content, null, 2).substring(0, 1500)}

Adapt:
1. Curriculum standards and learning objectives
2. Cultural references and examples
3. Measurement units (metric/imperial)
4. Spelling and vocabulary (US/UK/AU English)
5. Assessment style to match ${targetCurriculum?.assessmentStyle}

Return adapted content maintaining the same JSON structure.`;

    try {
      const response = await aiClient.generateContent({
        model: 'deepseek',
        prompt,
        maxTokens: 2000,
        temperature: 0.5,
        responseFormat: 'json'
      });

      const localizedContent = JSON.parse(response.content);

      const [localization] = await db.insert(contentLocalizations).values({
        sourceDraftId: draftId,
        targetCountry,
        localizedContent,
        localizationChanges: {
          curriculumAdaptations: [`Aligned to ${targetCurriculum?.framework}`],
          culturalAdaptations: [`Adapted to ${targetCurriculum?.culturalContext} context`]
        },
        status: 'draft'
      }).returning();

      return localization.id;
    } catch (error) {
      console.error('Localization error:', error);
      throw error;
    }
  }
}

export const contentGeneration = new ContentGenerationService();