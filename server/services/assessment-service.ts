import { nanoid } from 'nanoid';
import { db } from '../db';
import { assessments, assessmentAttempts, children, lessonProgress } from '@shared/schema';
import { eq, and, gte, desc, sql } from 'drizzle-orm';
import { AIEducationService } from '../ai-education-service';

export interface AssessmentQuestion {
  id: string;
  type: 'mcq' | 'shortAnswer' | 'creative' | 'trueFalse' | 'fillInTheBlanks';
  question: string;
  options?: string[];
  correctAnswer?: string | string[];
  rubric?: {
    criteria: string[];
    points: number;
    partialCredit: boolean;
  };
  hint?: string;
  explanation?: string;
  difficulty: number;
  concepts: string[];
  timeEstimate?: number;
}

export interface GradingResult {
  questionId: string;
  score: number;
  maxScore: number;
  feedback: string;
  correctAnswer: string | string[];
  partialCredit?: number;
  explanation?: string;
  improvements?: string[];
}

export interface AssessmentAnalytics {
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  learningGaps: Array<{
    concept: string;
    mastery: number;
    suggestedActivities: string[];
  }>;
  conceptMastery: Record<string, number>;
}

export class AssessmentService {
  private aiService: AIEducationService;

  constructor() {
    this.aiService = new AIEducationService();
  }

  /**
   * Generate age-appropriate assessment questions using DeepSeek
   */
  async generateAssessmentQuestions(
    subject: string,
    ageBand: string,
    curriculum: string,
    difficulty: string,
    conceptsToAssess: string[],
    questionCount: number = 10
  ): Promise<AssessmentQuestion[]> {
    const prompt = `Generate ${questionCount} assessment questions for:
Subject: ${subject}
Age Group: ${ageBand}
Curriculum: ${curriculum} standards
Difficulty: ${difficulty}
Concepts to assess: ${conceptsToAssess.join(', ')}

Requirements:
1. Mix of question types (MCQ, short answer, true/false, creative)
2. Age-appropriate language and content
3. Clear, unambiguous questions
4. Progressive difficulty within the assessment
5. Include hints and explanations for learning

Return as JSON array with structure:
{
  "questions": [
    {
      "id": "unique_id",
      "type": "mcq|shortAnswer|trueFalse|creative|fillInTheBlanks",
      "question": "question text",
      "options": ["option1", "option2", ...] (for MCQ),
      "correctAnswer": "answer or array of answers",
      "rubric": {
        "criteria": ["criterion1", "criterion2"],
        "points": 10,
        "partialCredit": true
      },
      "hint": "helpful hint",
      "explanation": "why this answer is correct",
      "difficulty": 1-10,
      "concepts": ["concept1", "concept2"],
      "timeEstimate": seconds
    }
  ]
}`;

    try {
      const response = await this.aiService.generateWithDeepSeek(prompt, 'assessment_generation');
      const data = JSON.parse(response);
      return data.questions.map((q: any) => ({
        ...q,
        id: q.id || nanoid(),
      }));
    } catch (error) {
      console.error('Error generating assessment questions:', error);
      throw new Error('Failed to generate assessment questions');
    }
  }

  /**
   * Grade student responses using AI
   */
  async gradeAssessment(
    questions: AssessmentQuestion[],
    responses: Array<{ questionId: string; answer: string | string[] }>,
    childAge: number
  ): Promise<{
    gradingResults: GradingResult[];
    totalScore: number;
    percentage: number;
    grade: string;
    feedback: string;
  }> {
    const gradingResults: GradingResult[] = [];
    let totalScore = 0;
    let maxPossibleScore = 0;

    for (const response of responses) {
      const question = questions.find(q => q.id === response.questionId);
      if (!question) continue;

      const questionMaxScore = question.rubric?.points || 10;
      maxPossibleScore += questionMaxScore;

      // Grade based on question type
      let gradingResult: GradingResult;

      if (question.type === 'mcq' || question.type === 'trueFalse') {
        // Direct comparison for objective questions
        const isCorrect = response.answer === question.correctAnswer;
        gradingResult = {
          questionId: question.id,
          score: isCorrect ? questionMaxScore : 0,
          maxScore: questionMaxScore,
          feedback: isCorrect ? 'Correct! Well done.' : `Not quite. ${question.explanation || ''}`,
          correctAnswer: question.correctAnswer || '',
          explanation: question.explanation,
        };
      } else {
        // Use AI for subjective grading
        const gradingPrompt = `Grade this student response:
Question: ${question.question}
Student Answer: ${response.answer}
Expected Answer/Rubric: ${JSON.stringify(question.correctAnswer || question.rubric)}
Student Age: ${childAge}

Provide:
1. Score out of ${questionMaxScore} points
2. Specific, encouraging feedback
3. Explanation of correct answer
4. Suggestions for improvement (if applicable)

Consider partial credit where appropriate.
Return as JSON: {
  "score": number,
  "feedback": "string",
  "explanation": "string",
  "partialCredit": number (optional),
  "improvements": ["improvement1", "improvement2"]
}`;

        try {
          const aiResponse = await this.aiService.generateWithDeepSeek(gradingPrompt, 'assessment_grading');
          const grading = JSON.parse(aiResponse);
          
          gradingResult = {
            questionId: question.id,
            score: Math.min(grading.score, questionMaxScore),
            maxScore: questionMaxScore,
            feedback: grading.feedback,
            correctAnswer: question.correctAnswer || '',
            partialCredit: grading.partialCredit,
            explanation: grading.explanation,
            improvements: grading.improvements,
          };
        } catch (error) {
          console.error('Error grading question:', error);
          gradingResult = {
            questionId: question.id,
            score: 0,
            maxScore: questionMaxScore,
            feedback: 'Unable to grade this response automatically.',
            correctAnswer: question.correctAnswer || '',
          };
        }
      }

      gradingResults.push(gradingResult);
      totalScore += gradingResult.score;
    }

    const percentage = Math.round((totalScore / maxPossibleScore) * 100);
    const grade = this.calculateGrade(percentage);

    // Generate overall feedback
    const overallFeedback = await this.generateOverallFeedback(
      gradingResults,
      percentage,
      childAge
    );

    return {
      gradingResults,
      totalScore,
      percentage,
      grade,
      feedback: overallFeedback,
    };
  }

  /**
   * Analyze assessment results and identify learning gaps
   */
  async analyzeAssessmentResults(
    childId: string,
    assessmentId: string,
    gradingResults: GradingResult[],
    questions: AssessmentQuestion[]
  ): Promise<AssessmentAnalytics> {
    // Analyze concept mastery
    const conceptScores: Record<string, { total: number; scored: number }> = {};
    
    for (const result of gradingResults) {
      const question = questions.find(q => q.id === result.questionId);
      if (!question) continue;

      for (const concept of question.concepts) {
        if (!conceptScores[concept]) {
          conceptScores[concept] = { total: 0, scored: 0 };
        }
        conceptScores[concept].total += result.maxScore;
        conceptScores[concept].scored += result.score;
      }
    }

    const conceptMastery: Record<string, number> = {};
    const learningGaps: Array<{ concept: string; mastery: number; suggestedActivities: string[] }> = [];
    const strengths: string[] = [];
    const weaknesses: string[] = [];

    for (const [concept, scores] of Object.entries(conceptScores)) {
      const mastery = Math.round((scores.scored / scores.total) * 100);
      conceptMastery[concept] = mastery;

      if (mastery >= 80) {
        strengths.push(concept);
      } else if (mastery < 60) {
        weaknesses.push(concept);
        
        // Get suggested activities for weak areas
        const suggestions = await this.getSuggestedActivities(concept, childId);
        learningGaps.push({
          concept,
          mastery,
          suggestedActivities: suggestions,
        });
      }
    }

    // Generate recommendations based on analysis
    const recommendations = await this.generateRecommendations(
      strengths,
      weaknesses,
      conceptMastery,
      childId
    );

    return {
      strengths,
      weaknesses,
      recommendations,
      learningGaps,
      conceptMastery,
    };
  }

  /**
   * Get child's historical assessment performance
   */
  async getChildAssessmentHistory(
    childId: string,
    subject?: string,
    limit: number = 10
  ): Promise<any[]> {
    try {
      let query = db
        .select({
          attempt: assessmentAttempts,
          assessment: assessments,
        })
        .from(assessmentAttempts)
        .innerJoin(assessments, eq(assessmentAttempts.assessmentId, assessments.id))
        .where(eq(assessmentAttempts.childId, childId))
        .orderBy(desc(assessmentAttempts.completedAt))
        .limit(limit);

      const results = await query;
      
      return results.map((r: any) => ({
        ...r.attempt,
        assessmentTitle: r.assessment.title,
        assessmentType: r.assessment.type,
        subject: r.assessment.subject,
      }));
    } catch (error) {
      console.error('Error fetching assessment history:', error);
      return [];
    }
  }

  /**
   * Track progress over time
   */
  async trackProgressOverTime(
    childId: string,
    subject: string,
    daysBack: number = 30
  ): Promise<{
    dates: string[];
    scores: number[];
    trend: 'improving' | 'stable' | 'declining';
    averageScore: number;
  }> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysBack);

    try {
      const attempts = await db
        .select({
          score: assessmentAttempts.score,
          percentage: assessmentAttempts.percentage,
          completedAt: assessmentAttempts.completedAt,
        })
        .from(assessmentAttempts)
        .innerJoin(assessments, eq(assessmentAttempts.assessmentId, assessments.id))
        .where(
          and(
            eq(assessmentAttempts.childId, childId),
            eq(assessments.subject, subject),
            gte(assessmentAttempts.completedAt, startDate)
          )
        )
        .orderBy(assessmentAttempts.completedAt);

      const dates = attempts.map((a: any) => a.completedAt?.toISOString().split('T')[0] || '');
      const scores = attempts.map((a: any) => parseFloat(a.percentage || '0'));
      
      // Calculate trend
      let trend: 'improving' | 'stable' | 'declining' = 'stable';
      if (scores.length >= 3) {
        const firstThird = scores.slice(0, Math.floor(scores.length / 3));
        const lastThird = scores.slice(-Math.floor(scores.length / 3));
        const firstAvg = firstThird.reduce((a: number, b: number) => a + b, 0) / firstThird.length;
        const lastAvg = lastThird.reduce((a: number, b: number) => a + b, 0) / lastThird.length;
        
        if (lastAvg - firstAvg > 5) trend = 'improving';
        else if (firstAvg - lastAvg > 5) trend = 'declining';
      }

      const averageScore = scores.reduce((a: number, b: number) => a + b, 0) / (scores.length || 1);

      return {
        dates,
        scores,
        trend,
        averageScore,
      };
    } catch (error) {
      console.error('Error tracking progress:', error);
      return {
        dates: [],
        scores: [],
        trend: 'stable',
        averageScore: 0,
      };
    }
  }

  /**
   * Create adaptive assessment based on child's performance
   */
  async createAdaptiveAssessment(
    childId: string,
    subject: string,
    initialDifficulty: number = 5
  ): Promise<string> {
    // Get child's recent performance
    const history = await this.getChildAssessmentHistory(childId, subject, 5);
    
    // Calculate average difficulty level based on performance
    let targetDifficulty = initialDifficulty;
    if (history.length > 0) {
      const avgScore = history.reduce((sum, h) => sum + parseFloat(h.percentage || '0'), 0) / history.length;
      
      if (avgScore > 85) {
        targetDifficulty = Math.min(10, initialDifficulty + 2);
      } else if (avgScore < 60) {
        targetDifficulty = Math.max(1, initialDifficulty - 2);
      }
    }

    // Get child info
    const [child] = await db.select().from(children).where(eq(children.id, childId));
    if (!child) throw new Error('Child not found');

    // Identify weak concepts
    const recentAttempts = await db
      .select()
      .from(assessmentAttempts)
      .where(eq(assessmentAttempts.childId, childId))
      .orderBy(desc(assessmentAttempts.completedAt))
      .limit(3);

    const weakConcepts = new Set<string>();
    for (const attempt of recentAttempts) {
      if (attempt.weaknesses) {
        (attempt.weaknesses as string[]).forEach(w => weakConcepts.add(w));
      }
    }

    // Generate adaptive questions
    const questions = await this.generateAssessmentQuestions(
      subject,
      child.ageGroup,
      child.preferredCurriculum || 'US',
      targetDifficulty > 7 ? 'hard' : targetDifficulty > 4 ? 'medium' : 'easy',
      Array.from(weakConcepts).slice(0, 5),
      10
    );

    // Create assessment
    const assessmentId = nanoid();
    await db.insert(assessments).values({
      id: assessmentId,
      title: `Adaptive ${subject} Assessment`,
      description: `Personalized assessment based on your learning progress`,
      type: 'adaptive',
      ageBand: child.ageGroup,
      domain: subject,
      subject,
      curriculum: child.preferredCurriculum || 'US',
      difficulty: targetDifficulty.toString(),
      questions,
      maxScore: questions.reduce((sum, q) => sum + (q.rubric?.points || 10), 0),
      passingScore: 70,
      timeLimit: 30,
      metadata: {
        concepts: Array.from(weakConcepts),
        learningObjectives: [`Assess mastery of ${subject} concepts`, 'Identify areas for improvement'],
      },
    });

    return assessmentId;
  }

  /**
   * Private helper methods
   */
  private calculateGrade(percentage: number): string {
    if (percentage >= 97) return 'A+';
    if (percentage >= 93) return 'A';
    if (percentage >= 90) return 'A-';
    if (percentage >= 87) return 'B+';
    if (percentage >= 83) return 'B';
    if (percentage >= 80) return 'B-';
    if (percentage >= 77) return 'C+';
    if (percentage >= 73) return 'C';
    if (percentage >= 70) return 'C-';
    if (percentage >= 67) return 'D+';
    if (percentage >= 63) return 'D';
    if (percentage >= 60) return 'D-';
    return 'F';
  }

  private async generateOverallFeedback(
    gradingResults: GradingResult[],
    percentage: number,
    childAge: number
  ): Promise<string> {
    const prompt = `Generate encouraging, age-appropriate feedback for a ${childAge}-year-old student:
Assessment Score: ${percentage}%
Questions Correct: ${gradingResults.filter(r => r.score === r.maxScore).length}/${gradingResults.length}

Provide:
1. Positive acknowledgment of effort
2. Specific strengths shown
3. Gentle guidance on areas to improve
4. Encouragement to keep learning

Keep it brief (2-3 sentences), warm, and motivating.`;

    try {
      const feedback = await this.aiService.generateWithDeepSeek(prompt, 'feedback_generation');
      return feedback;
    } catch (error) {
      return `Great job completing this assessment! You scored ${percentage}%. Keep practicing and you'll continue to improve!`;
    }
  }

  private async getSuggestedActivities(concept: string, childId: string): Promise<string[]> {
    // In a real implementation, this would query the activities/lessons database
    // For now, return placeholder suggestions
    return [
      `Practice ${concept} with interactive exercises`,
      `Watch video lesson on ${concept}`,
      `Complete worksheet for ${concept} mastery`,
    ];
  }

  private async generateRecommendations(
    strengths: string[],
    weaknesses: string[],
    conceptMastery: Record<string, number>,
    childId: string
  ): Promise<string[]> {
    const recommendations: string[] = [];

    if (strengths.length > 0) {
      recommendations.push(`Excellent mastery of: ${strengths.join(', ')}`);
      recommendations.push('Consider advancing to more challenging material in these areas');
    }

    if (weaknesses.length > 0) {
      recommendations.push(`Focus on improving: ${weaknesses.join(', ')}`);
      recommendations.push('Spend extra time with practice exercises in these topics');
    }

    // Add specific recommendations based on mastery levels
    for (const [concept, mastery] of Object.entries(conceptMastery)) {
      if (mastery < 50) {
        recommendations.push(`Review fundamentals of ${concept}`);
      } else if (mastery > 90) {
        recommendations.push(`Ready for advanced ${concept} challenges`);
      }
    }

    return recommendations;
  }
}