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
   * Generate age-appropriate assessment questions using DeepSeek with curriculum alignment
   */
  async generateAssessmentQuestions(
    subject: string,
    ageBand: string,
    curriculum: string,
    difficulty: string,
    conceptsToAssess: string[],
    questionCount: number = 10,
    childProgress?: any
  ): Promise<AssessmentQuestion[]> {
    // Curriculum-specific standards mapping
    const curriculumStandards = {
      'AU': 'Australian Curriculum (ACARA) standards',
      'UK': 'UK National Curriculum Key Stage standards',
      'US': 'Common Core State Standards (CCSS)',
    };

    // Age-based cognitive levels
    const cognitiveLevels = this.getCognitiveLevelsForAge(ageBand);

    // Build comprehensive prompt
    const prompt = `Generate ${questionCount} assessment questions for:
Subject: ${subject}
Age Group: ${ageBand}
Curriculum: ${curriculumStandards[curriculum as keyof typeof curriculumStandards] || curriculum}
Difficulty Level: ${difficulty}
Concepts to assess: ${conceptsToAssess.join(', ')}
Cognitive Levels: ${cognitiveLevels.join(', ')}
${childProgress ? `Previous Performance: ${JSON.stringify(childProgress)}` : ''}

Requirements:
1. CURRICULUM ALIGNMENT:
   - Strictly follow ${curriculum} standards for ${ageBand}
   - Include standard codes/references where applicable
   - Match grade-level expectations

2. QUESTION DISTRIBUTION:
   - 30% Multiple Choice (testing knowledge/comprehension)
   - 25% Short Answer (testing application/analysis)
   - 20% True/False (quick concept checks)
   - 15% Creative/Open-ended (testing synthesis/evaluation)
   - 10% Fill-in-the-blanks (testing recall)

3. DIFFICULTY SCALING:
   - Start with ${difficulty === 'adaptive' ? 'medium' : difficulty} questions
   - Include 1-2 challenge questions if student shows mastery
   - Provide scaffolding for struggling areas

4. EDUCATIONAL BEST PRACTICES:
   - Clear, unambiguous language appropriate for age ${ageBand}
   - Avoid cultural bias or assumptions
   - Include visual descriptions where helpful
   - Progressive complexity throughout assessment

5. FEEDBACK & LEARNING:
   - Detailed explanations for correct answers
   - Common misconceptions addressed
   - Hints that guide without giving away answer
   - Learning objectives mapped to each question

Return as JSON with this exact structure:
{
  "questions": [
    {
      "id": "q1_${nanoid(6)}",
      "type": "mcq|shortAnswer|trueFalse|creative|fillInTheBlanks",
      "question": "Clear question text",
      "options": ["option1", "option2", "option3", "option4"] (for MCQ only),
      "correctAnswer": "answer or array of acceptable answers",
      "rubric": {
        "criteria": ["accuracy", "reasoning", "communication"],
        "points": 10,
        "partialCredit": true,
        "gradingGuidelines": "specific guidance for grading"
      },
      "hint": "Helpful hint that doesn't give away answer",
      "explanation": "Detailed explanation of concept and why answer is correct",
      "difficulty": 1-10,
      "concepts": ["primary_concept", "secondary_concept"],
      "learningObjective": "What student should learn from this question",
      "commonMisconceptions": ["misconception1", "misconception2"],
      "timeEstimate": seconds,
      "curriculumAlignment": "Standard code or reference"
    }
  ],
  "metadata": {
    "totalPoints": 100,
    "estimatedTime": "minutes",
    "curriculum": "${curriculum}",
    "gradeLevel": "${ageBand}"
  }
}`;

    try {
      const response = await this.aiService.generateWithDeepSeek(prompt, 'assessment_generation');
      const data = JSON.parse(response);
      
      // Validate and enrich questions
      const validatedQuestions = data.questions.map((q: any) => ({
        ...q,
        id: q.id || `q_${nanoid(8)}`,
        difficulty: Math.max(1, Math.min(10, q.difficulty || 5)),
        timeEstimate: q.timeEstimate || this.estimateQuestionTime(q.type),
        concepts: q.concepts || conceptsToAssess.slice(0, 2),
      }));

      // Sort by difficulty for better flow
      validatedQuestions.sort((a: any, b: any) => a.difficulty - b.difficulty);

      return validatedQuestions;
    } catch (error) {
      console.error('Error generating assessment questions:', error);
      throw new Error('Failed to generate assessment questions');
    }
  }

  /**
   * Get cognitive levels based on age band
   */
  private getCognitiveLevelsForAge(ageBand: string): string[] {
    const levels: Record<string, string[]> = {
      '2-4': ['Remember', 'Understand', 'Apply'],
      '5-7': ['Remember', 'Understand', 'Apply', 'Analyze'],
      '8-10': ['Understand', 'Apply', 'Analyze', 'Evaluate'],
      '11-12': ['Apply', 'Analyze', 'Evaluate', 'Create'],
    };
    return levels[ageBand] || ['Remember', 'Understand', 'Apply'];
  }

  /**
   * Estimate time for question based on type
   */
  private estimateQuestionTime(type: string): number {
    const times: Record<string, number> = {
      'mcq': 60,
      'trueFalse': 30,
      'fillInTheBlanks': 45,
      'shortAnswer': 120,
      'creative': 300,
    };
    return times[type] || 60;
  }

  /**
   * Grade student responses using AI with detailed feedback and partial credit
   */
  async gradeAssessment(
    questions: AssessmentQuestion[],
    responses: Array<{ questionId: string; answer: string | string[]; timeSpent?: number; hintsUsed?: number }>,
    childAge: number,
    childId?: string
  ): Promise<{
    gradingResults: GradingResult[];
    totalScore: number;
    percentage: number;
    grade: string;
    feedback: string;
    analytics?: AssessmentAnalytics;
  }> {
    const gradingResults: GradingResult[] = [];
    let totalScore = 0;
    let maxPossibleScore = 0;
    const conceptScores: Record<string, { correct: number; total: number }> = {};

    for (const response of responses) {
      const question = questions.find(q => q.id === response.questionId);
      if (!question) continue;

      const questionMaxScore = question.rubric?.points || 10;
      maxPossibleScore += questionMaxScore;

      // Track concepts
      question.concepts?.forEach(concept => {
        if (!conceptScores[concept]) {
          conceptScores[concept] = { correct: 0, total: 0 };
        }
        conceptScores[concept].total++;
      });

      // Grade based on question type
      let gradingResult: GradingResult;

      if (question.type === 'mcq' || question.type === 'trueFalse' || question.type === 'fillInTheBlanks') {
        // Objective grading with enhanced feedback
        const isCorrect = this.checkObjectiveAnswer(response.answer, question.correctAnswer);
        const partialScore = this.calculatePartialScore(response, question, isCorrect);
        
        gradingResult = {
          questionId: question.id,
          score: partialScore,
          maxScore: questionMaxScore,
          feedback: this.generateObjectiveFeedback(isCorrect, question, response.hintsUsed || 0),
          correctAnswer: question.correctAnswer || '',
          explanation: question.explanation,
          improvements: !isCorrect ? this.suggestImprovements(question.concepts) : undefined,
        };

        // Update concept scores
        question.concepts?.forEach(concept => {
          conceptScores[concept].correct += partialScore / questionMaxScore;
        });
      } else {
        // Enhanced AI grading for subjective questions
        const gradingPrompt = `You are grading a student's assessment response. Be encouraging, specific, and educational.

QUESTION DETAILS:
Question: ${question.question}
Question Type: ${question.type}
Concepts Tested: ${question.concepts?.join(', ')}
Max Points: ${questionMaxScore}

STUDENT DETAILS:
Age: ${childAge} years old
Answer: ${response.answer}
Time Spent: ${response.timeSpent ? `${response.timeSpent} seconds` : 'unknown'}
Hints Used: ${response.hintsUsed || 0}

EXPECTED ANSWER/RUBRIC:
${JSON.stringify(question.correctAnswer || question.rubric, null, 2)}

GRADING CRITERIA:
1. ACCURACY (40%): How correct is the answer?
2. REASONING (30%): Is the logic/thought process sound?
3. COMMUNICATION (20%): Is the answer clearly expressed?
4. EFFORT (10%): Consider age, time spent, and attempt quality

PARTIAL CREDIT GUIDELINES:
- 90-100%: Excellent understanding with minor issues
- 70-89%: Good understanding with some gaps
- 50-69%: Partial understanding, needs improvement
- 30-49%: Limited understanding, significant gaps
- 10-29%: Minimal understanding, major misconceptions
- 0-9%: No understanding demonstrated

Provide detailed, constructive feedback that:
- Acknowledges what the student did well
- Explains any errors without being discouraging
- Provides specific steps for improvement
- Relates to real-world applications when possible

Return as JSON:
{
  "score": number (0 to ${questionMaxScore}),
  "feedback": "Detailed, encouraging feedback paragraph",
  "explanation": "Clear explanation of the correct answer",
  "partialCredit": number (if applicable),
  "improvements": ["specific improvement 1", "specific improvement 2"],
  "strengths": ["what student did well"],
  "conceptsMastered": ["concepts shown understanding of"],
  "conceptsToReview": ["concepts needing more work"]
}`;

        try {
          const aiResponse = await this.aiService.generateWithDeepSeek(gradingPrompt, 'assessment_grading');
          const grading = JSON.parse(aiResponse);
          
          gradingResult = {
            questionId: question.id,
            score: Math.min(Math.max(0, grading.score), questionMaxScore),
            maxScore: questionMaxScore,
            feedback: grading.feedback,
            correctAnswer: question.correctAnswer || '',
            partialCredit: grading.partialCredit,
            explanation: grading.explanation,
            improvements: grading.improvements,
          };

          // Update concept mastery
          grading.conceptsMastered?.forEach((concept: string) => {
            if (conceptScores[concept]) {
              conceptScores[concept].correct += 1;
            }
          });
        } catch (error) {
          console.error('Error grading question:', error);
          gradingResult = {
            questionId: question.id,
            score: 0,
            maxScore: questionMaxScore,
            feedback: 'Unable to grade this response automatically. Please review with your teacher.',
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
    const ageBand = this.getAgeBandFromAge(child.age);
    const curriculum = (child.learningPreferences as any)?.preferredCurriculum || 'US';
    
    const questions = await this.generateAssessmentQuestions(
      subject,
      ageBand,
      curriculum,
      targetDifficulty > 7 ? 'hard' : targetDifficulty > 4 ? 'medium' : 'easy',
      Array.from(weakConcepts).slice(0, 5),
      10
    );

    // Create assessment
    const assessmentId = nanoid();
    const ageBandForStorage = this.getAgeBandFromAge(child.age);
    const curriculumForStorage = (child.learningPreferences as any)?.preferredCurriculum || 'US';
    
    await db.insert(assessments).values({
      id: assessmentId,
      title: `Adaptive ${subject} Assessment`,
      description: `Personalized assessment based on your learning progress`,
      type: 'adaptive',
      ageBand: ageBandForStorage,
      domain: subject,
      subject,
      curriculum: curriculumForStorage,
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
   * Get age band from numeric age
   */
  private getAgeBandFromAge(age: number): string {
    if (age <= 4) return '2-4';
    if (age <= 7) return '5-7';
    if (age <= 10) return '8-10';
    return '11-12';
  }

  /**
   * Private helper methods
   */
  /**
   * Check objective answers with flexibility
   */
  private checkObjectiveAnswer(studentAnswer: string | string[], correctAnswer?: string | string[]): boolean {
    if (!correctAnswer) return false;
    
    // Normalize answers
    const normalize = (ans: string) => ans.toString().toLowerCase().trim();
    
    if (Array.isArray(studentAnswer) && Array.isArray(correctAnswer)) {
      return studentAnswer.every(sa => 
        correctAnswer.some(ca => normalize(sa) === normalize(ca))
      );
    }
    
    if (Array.isArray(correctAnswer)) {
      return correctAnswer.some(ca => normalize(String(studentAnswer)) === normalize(ca));
    }
    
    return normalize(String(studentAnswer)) === normalize(String(correctAnswer));
  }

  /**
   * Calculate partial score based on various factors
   */
  private calculatePartialScore(
    response: { hintsUsed?: number; timeSpent?: number },
    question: AssessmentQuestion,
    isCorrect: boolean
  ): number {
    const maxScore = question.rubric?.points || 10;
    
    if (isCorrect) {
      let score = maxScore;
      // Deduct for hints used (10% per hint, max 30%)
      if (response.hintsUsed) {
        score *= Math.max(0.7, 1 - (response.hintsUsed * 0.1));
      }
      return Math.round(score * 10) / 10;
    }
    
    return 0;
  }

  /**
   * Generate feedback for objective questions
   */
  private generateObjectiveFeedback(isCorrect: boolean, question: AssessmentQuestion, hintsUsed: number): string {
    if (isCorrect) {
      const encouragements = [
        'Excellent work!',
        'Great job!',
        'Well done!',
        'Fantastic!',
        'Outstanding!'
      ];
      const base = encouragements[Math.floor(Math.random() * encouragements.length)];
      
      if (hintsUsed === 0) {
        return `${base} You got it right without any hints. ${question.explanation || ''}`;
      } else if (hintsUsed === 1) {
        return `${base} You used the hint wisely to find the answer. ${question.explanation || ''}`;
      } else {
        return `Good effort! You found the answer with some help. ${question.explanation || ''}`;
      }
    } else {
      return `Not quite right, but don't give up! ${question.explanation || 'Review this concept and try again.'}`;
    }
  }

  /**
   * Suggest improvements based on concepts
   */
  private suggestImprovements(concepts?: string[]): string[] {
    if (!concepts || concepts.length === 0) {
      return ['Review the lesson material', 'Practice similar problems'];
    }
    
    return concepts.map(concept => 
      `Review ${concept} through interactive activities`
    );
  }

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
    try {
      // Query lessons database for relevant activities
      const lessons = await db
        .select()
        .from(lessonProgress)
        .where(eq(lessonProgress.childId, childId))
        .limit(5);

      // Generate personalized activity suggestions using AI
      const prompt = `Suggest 3-5 specific learning activities for a child who needs help with "${concept}".

Provide varied activity types:
- Interactive games or simulations
- Hands-on projects
- Video lessons
- Reading materials
- Practice exercises

Make suggestions specific, engaging, and actionable.
Return as JSON array of strings.`;

      const suggestions = await this.aiService.generateWithDeepSeek(prompt, 'activity_suggestions');
      return JSON.parse(suggestions);
    } catch (error) {
      // Fallback suggestions
      return [
        `Practice ${concept} with interactive exercises`,
        `Watch educational video about ${concept}`,
        `Complete hands-on activity for ${concept}`,
        `Read story or article related to ${concept}`,
        `Play learning game focused on ${concept}`
      ];
    }
  }

  private async generateRecommendations(
    strengths: string[],
    weaknesses: string[],
    conceptMastery: Record<string, number>,
    childId: string
  ): Promise<string[]> {
    const prompt = `Generate 5 personalized, actionable learning recommendations for a child based on:

STRENGTHS (concepts mastered):
${strengths.join('\n')}

WEAKNESSES (needs improvement):
${weaknesses.join('\n')}

CONCEPT MASTERY SCORES:
${Object.entries(conceptMastery).map(([c, m]) => `${c}: ${m}%`).join('\n')}

Provide recommendations that:
1. Build on strengths to maintain confidence
2. Address weaknesses with specific strategies
3. Suggest varied learning activities (not just "practice more")
4. Include both remedial and enrichment suggestions
5. Are encouraging and specific

Return as JSON array of recommendation strings.`;

    try {
      const response = await this.aiService.generateWithDeepSeek(prompt, 'recommendations');
      const aiRecommendations = JSON.parse(response);
      
      // Add performance-based recommendations
      const performanceRecs: string[] = [];
      const avgMastery = Object.values(conceptMastery).reduce((a, b) => a + b, 0) / Object.values(conceptMastery).length;
      
      if (avgMastery >= 85) {
        performanceRecs.push('🌟 Outstanding performance! Ready for advanced challenges');
      } else if (avgMastery >= 70) {
        performanceRecs.push('📈 Good progress! Keep up the excellent work');
      } else if (avgMastery >= 50) {
        performanceRecs.push('💪 Making progress! Focus on consistent practice');
      } else {
        performanceRecs.push('🎯 Let\'s work together to strengthen fundamentals');
      }
      
      return [...performanceRecs, ...aiRecommendations];
    } catch (error) {
      console.error('Error generating AI recommendations:', error);
      
      // Fallback recommendations
      const recommendations: string[] = [];

      if (strengths.length > 0) {
        recommendations.push(`Excellent mastery shown in: ${strengths.join(', ')}`);
        recommendations.push('Consider exploring advanced topics in your strong areas');
      }

      if (weaknesses.length > 0) {
        recommendations.push(`Areas for improvement: ${weaknesses.join(', ')}`);
        recommendations.push('Try different learning approaches - videos, games, or hands-on activities');
      }

      // Specific mastery-based recommendations
      for (const [concept, mastery] of Object.entries(conceptMastery)) {
        if (mastery < 40) {
          recommendations.push(`Start with basics of ${concept} using visual aids and simple examples`);
        } else if (mastery < 70) {
          recommendations.push(`Practice ${concept} with guided exercises and immediate feedback`);
        } else if (mastery > 90) {
          recommendations.push(`Challenge yourself with real-world applications of ${concept}`);
        }
      }

      return recommendations.slice(0, 5); // Return top 5
    }
  }
}