import OpenAI from 'openai';
import { z } from 'zod';
import { db } from '../db';
import { aiUsage, assessments, assessmentAttempts } from '@shared/schema';
import { eq } from 'drizzle-orm';

// DeepSeek configuration (cost-effective grading)
const deepseekConfig = {
  baseURL: 'https://api.deepseek.com',
  apiKey: process.env.DEEPSEEK_API_KEY,
};

const openaiConfig = {
  apiKey: process.env.OPENAI_API_KEY,
};

// Assessment response schema
const assessmentResponseSchema = z.object({
  score: z.number().min(0).max(100),
  feedback: z.string(),
  areas_for_improvement: z.array(z.string()),
  strengths: z.array(z.string()),
  detailed_breakdown: z.object({
    accuracy: z.number().min(0).max(100),
    creativity: z.number().min(0).max(100).optional(),
    reasoning: z.number().min(0).max(100),
    communication: z.number().min(0).max(100).optional(),
  }),
  next_steps: z.array(z.string()),
  confidence_level: z.number().min(0).max(100),
});

export class AIAssessmentEngine {
  private deepseek: OpenAI;
  private openai: OpenAI;

  constructor() {
    this.deepseek = new OpenAI(deepseekConfig);
    this.openai = new OpenAI(openaiConfig);
  }

  /**
   * Grade an assessment using AI with cost-effective routing
   */
  async gradeAssessment(params: {
    childId: string;
    assessmentId: string;
    responses: any[];
    subject: string;
    ageBand: string;
    childPreferences?: any;
  }) {
    const startTime = Date.now();
    const sessionId = `assessment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    try {
      // Get assessment details
      const [assessment] = await db.select()
        .from(assessments)
        .where(eq(assessments.id, params.assessmentId));

      if (!assessment) {
        throw new Error('Assessment not found');
      }

      // Use DeepSeek for cost-effective grading (primary choice)
      const result = await this.gradeWithDeepSeek(params, assessment, sessionId);
      
      // Track AI usage
      await this.trackAIUsage({
        childId: params.childId,
        provider: 'deepseek',
        model: 'deepseek-v3.1',
        interactionType: 'assessment_grading',
        sessionId,
        promptTokens: result.usage.prompt_tokens,
        completionTokens: result.usage.completion_tokens,
        totalTokens: result.usage.total_tokens,
        cost: this.calculateDeepSeekCost(result.usage),
        requestDurationMs: Date.now() - startTime,
        success: true,
        subjectArea: params.subject,
        lessonId: null,
        activityId: null,
        learningObjective: `Grade ${params.subject} assessment for age band ${params.ageBand}`,
        metadata: {
          assessmentId: params.assessmentId,
          assessmentType: assessment.type,
          responseCount: params.responses.length,
        }
      });

      return result.assessment;

    } catch (error) {
      // Fallback to OpenAI if DeepSeek fails
      console.warn('DeepSeek grading failed, falling back to OpenAI:', error);
      
      try {
        const result = await this.gradeWithOpenAI(params, assessment, sessionId);
        
        await this.trackAIUsage({
          childId: params.childId,
          provider: 'openai',
          model: 'gpt-5', // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
          interactionType: 'assessment_grading',
          sessionId,
          promptTokens: result.usage.prompt_tokens,
          completionTokens: result.usage.completion_tokens,
          totalTokens: result.usage.total_tokens,
          cost: this.calculateOpenAICost(result.usage),
          requestDurationMs: Date.now() - startTime,
          success: true,
          subjectArea: params.subject,
          metadata: {
            assessmentId: params.assessmentId,
            fallbackReason: 'deepseek_failure',
          }
        });

        return result.assessment;

      } catch (fallbackError) {
        // Track failed usage
        await this.trackAIUsage({
          childId: params.childId,
          provider: 'deepseek',
          model: 'deepseek-v3.1',
          interactionType: 'assessment_grading',
          sessionId,
          promptTokens: 0,
          completionTokens: 0,
          totalTokens: 0,
          cost: 0,
          requestDurationMs: Date.now() - startTime,
          success: false,
          errorMessage: fallbackError instanceof Error ? fallbackError.message : 'Unknown error',
          subjectArea: params.subject,
        });

        throw new Error('Assessment grading failed with both AI providers');
      }
    }
  }

  private async gradeWithDeepSeek(params: any, assessment: any, sessionId: string) {
    const prompt = this.buildGradingPrompt(params, assessment);

    const response = await this.deepseek.chat.completions.create({
      model: 'deepseek-reasoner',
      messages: [
        {
          role: 'system',
          content: `You are an expert educational assessor specializing in ${params.subject} for children aged ${params.ageBand}. 
                   Your role is to provide accurate, constructive, and age-appropriate feedback on student assessments.
                   
                   Always respond with valid JSON matching this exact structure:
                   {
                     "score": number (0-100),
                     "feedback": "string with encouraging and constructive feedback",
                     "areas_for_improvement": ["area1", "area2"],
                     "strengths": ["strength1", "strength2"],
                     "detailed_breakdown": {
                       "accuracy": number (0-100),
                       "creativity": number (0-100, optional),
                       "reasoning": number (0-100),
                       "communication": number (0-100, optional)
                     },
                     "next_steps": ["step1", "step2"],
                     "confidence_level": number (0-100)
                   }`
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' }
    });

    const assessmentData = JSON.parse(response.choices[0].message.content || '{}');
    const validatedAssessment = assessmentResponseSchema.parse(assessmentData);

    return {
      assessment: validatedAssessment,
      usage: {
        prompt_tokens: response.usage?.prompt_tokens || 0,
        completion_tokens: response.usage?.completion_tokens || 0,
        total_tokens: response.usage?.total_tokens || 0,
      }
    };
  }

  private async gradeWithOpenAI(params: any, assessment: any, sessionId: string) {
    const prompt = this.buildGradingPrompt(params, assessment);

    const response = await this.openai.chat.completions.create({
      model: 'gpt-5', // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      messages: [
        {
          role: 'system',
          content: `You are an expert educational assessor specializing in ${params.subject} for children aged ${params.ageBand}. 
                   Provide accurate, constructive, and age-appropriate feedback.
                   
                   Always respond with valid JSON matching this exact structure:
                   {
                     "score": number (0-100),
                     "feedback": "string with encouraging and constructive feedback",
                     "areas_for_improvement": ["area1", "area2"],
                     "strengths": ["strength1", "strength2"],
                     "detailed_breakdown": {
                       "accuracy": number (0-100),
                       "creativity": number (0-100, optional),
                       "reasoning": number (0-100),
                       "communication": number (0-100, optional)
                     },
                     "next_steps": ["step1", "step2"],
                     "confidence_level": number (0-100)
                   }`
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' }
    });

    const assessmentData = JSON.parse(response.choices[0].message.content || '{}');
    const validatedAssessment = assessmentResponseSchema.parse(assessmentData);

    return {
      assessment: validatedAssessment,
      usage: {
        prompt_tokens: response.usage?.prompt_tokens || 0,
        completion_tokens: response.usage?.completion_tokens || 0,
        total_tokens: response.usage?.total_tokens || 0,
      }
    };
  }

  private buildGradingPrompt(params: any, assessment: any): string {
    return `
Assessment Title: ${assessment.title}
Subject: ${params.subject}
Age Band: ${params.ageBand}
Assessment Type: ${assessment.type}

Assessment Questions and Student Responses:
${params.responses.map((response: any, index: number) => 
  `Question ${index + 1}: ${response.question}
   Student Answer: ${response.answer}
   Expected/Sample Answer: ${response.expectedAnswer || 'Multiple valid answers possible'}
   
`).join('')}

Instructions:
1. Grade this assessment fairly and constructively
2. Consider the child's age group (${params.ageBand}) when evaluating responses
3. Provide specific, actionable feedback
4. Highlight both strengths and areas for improvement
5. Suggest concrete next steps for learning
6. Be encouraging while maintaining educational rigor
7. Consider creativity and reasoning, not just factual accuracy
8. Provide a confidence level for your assessment (how certain you are of the grade)

Remember: This is for a child's educational development. Focus on growth, learning, and building confidence while providing honest, helpful feedback.
`;
  }

  private calculateDeepSeekCost(usage: any): number {
    // DeepSeek V3.1 pricing (cost-effective)
    const inputCostPer1K = 0.00014; // $0.14 per 1M tokens
    const outputCostPer1K = 0.00028; // $0.28 per 1M tokens
    
    const inputCost = (usage.prompt_tokens / 1000) * inputCostPer1K;
    const outputCost = (usage.completion_tokens / 1000) * outputCostPer1K;
    
    return inputCost + outputCost;
  }

  private calculateOpenAICost(usage: any): number {
    // GPT-5 pricing (premium)
    const inputCostPer1K = 0.005; // $5.00 per 1M tokens
    const outputCostPer1K = 0.015; // $15.00 per 1M tokens
    
    const inputCost = (usage.prompt_tokens / 1000) * inputCostPer1K;
    const outputCost = (usage.completion_tokens / 1000) * outputCostPer1K;
    
    return inputCost + outputCost;
  }

  private async trackAIUsage(params: {
    childId: string;
    provider: string;
    model: string;
    interactionType: string;
    sessionId: string;
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
    cost: number;
    requestDurationMs: number;
    success: boolean;
    errorMessage?: string;
    subjectArea: string;
    lessonId?: string | null;
    activityId?: string | null;
    learningObjective?: string;
    metadata?: any;
  }) {
    try {
      await db.insert(aiUsage).values({
        id: `usage_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        childId: params.childId,
        userId: 'system', // Will be updated when we have proper user context
        provider: params.provider,
        model: params.model,
        interactionType: params.interactionType,
        promptTokens: params.promptTokens,
        completionTokens: params.completionTokens,
        totalTokens: params.totalTokens,
        cost: params.cost.toString(),
        requestDurationMs: params.requestDurationMs,
        success: params.success,
        errorMessage: params.errorMessage,
        sessionId: params.sessionId,
        lessonId: params.lessonId,
        activityId: params.activityId,
        subjectArea: params.subjectArea,
        learningObjective: params.learningObjective,
        metadata: params.metadata,
      });
    } catch (error) {
      console.error('Failed to track AI usage:', error);
    }
  }

  /**
   * Validate assessment responses for accuracy
   */
  async validateEducationalAccuracy(params: {
    content: string;
    subject: string;
    ageBand: string;
    childId: string;
  }) {
    const startTime = Date.now();

    try {
      const response = await this.deepseek.chat.completions.create({
        model: 'deepseek-reasoner',
        messages: [
          {
            role: 'system',
            content: `You are an educational content validator. Check if the provided content is educationally accurate and age-appropriate for ${params.ageBand} students studying ${params.subject}.
                     
                     Respond with JSON:
                     {
                       "is_accurate": boolean,
                       "accuracy_score": number (0-100),
                       "issues_found": ["issue1", "issue2"],
                       "recommendations": ["rec1", "rec2"],
                       "age_appropriateness": number (0-100)
                     }`
          },
          {
            role: 'user',
            content: `Please validate this ${params.subject} content for age band ${params.ageBand}:\n\n${params.content}`
          }
        ],
        temperature: 0.2,
        response_format: { type: 'json_object' }
      });

      const validation = JSON.parse(response.choices[0].message.content || '{}');

      // Track usage
      await this.trackAIUsage({
        childId: params.childId,
        provider: 'deepseek',
        model: 'deepseek-reasoner',
        interactionType: 'content_validation',
        sessionId: `validation_${Date.now()}`,
        promptTokens: response.usage?.prompt_tokens || 0,
        completionTokens: response.usage?.completion_tokens || 0,
        totalTokens: response.usage?.total_tokens || 0,
        cost: this.calculateDeepSeekCost(response.usage || {}),
        requestDurationMs: Date.now() - startTime,
        success: true,
        subjectArea: params.subject,
      });

      return validation;

    } catch (error) {
      await this.trackAIUsage({
        childId: params.childId,
        provider: 'deepseek',
        model: 'deepseek-reasoner',
        interactionType: 'content_validation',
        sessionId: `validation_${Date.now()}`,
        promptTokens: 0,
        completionTokens: 0,
        totalTokens: 0,
        cost: 0,
        requestDurationMs: Date.now() - startTime,
        success: false,
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
        subjectArea: params.subject,
      });

      throw error;
    }
  }
}

export const assessmentEngine = new AIAssessmentEngine();