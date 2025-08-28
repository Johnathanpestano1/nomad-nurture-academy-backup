import { Router } from 'express';
import { AssessmentService } from '../services/assessment-service';
import { db } from '../db';
import { assessments, assessmentAttempts, children } from '@shared/schema';
import { eq, and, desc } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import { isAuthenticated } from '../replitAuth';

const router = Router();
const assessmentService = new AssessmentService();

/**
 * Generate a new assessment
 */
router.post('/generate', isAuthenticated, async (req: any, res) => {
  try {
    const { subject, ageBand, curriculum, difficulty, concepts, questionCount, childId } = req.body;

    // Validate input
    if (!subject || !ageBand) {
      return res.status(400).json({ error: 'Subject and age band are required' });
    }

    // Get child info if childId provided
    let childInfo;
    if (childId) {
      const [child] = await db.select().from(children).where(eq(children.id, childId));
      if (!child) {
        return res.status(404).json({ error: 'Child not found' });
      }
      childInfo = child;
    }

    // Generate questions using AI
    const questions = await assessmentService.generateAssessmentQuestions(
      subject,
      ageBand || childInfo?.ageGroup,
      curriculum || childInfo?.preferredCurriculum || 'US',
      difficulty || 'medium',
      concepts || [],
      questionCount || 10
    );

    // Create assessment record
    const assessmentId = nanoid();
    const assessmentData = {
      id: assessmentId,
      title: `${subject} Assessment - ${new Date().toLocaleDateString()}`,
      description: `AI-generated assessment for ${subject}`,
      type: 'formative',
      ageBand: ageBand || childInfo?.ageGroup,
      domain: subject,
      subject,
      curriculum: curriculum || childInfo?.preferredCurriculum || 'US',
      difficulty: difficulty || 'medium',
      questions,
      maxScore: questions.reduce((sum: number, q: any) => sum + (q.rubric?.points || 10), 0),
      passingScore: 70,
      timeLimit: Math.max(15, questions.length * 3), // 3 minutes per question
      metadata: {
        concepts: concepts || [],
        learningObjectives: [`Assess understanding of ${subject}`, 'Identify strengths and areas for improvement'],
        generatedAt: new Date().toISOString(),
      },
    };

    await db.insert(assessments).values(assessmentData);

    res.json({
      assessmentId,
      assessment: assessmentData,
      questions,
    });
  } catch (error) {
    console.error('Error generating assessment:', error);
    res.status(500).json({ error: 'Failed to generate assessment' });
  }
});

/**
 * Create adaptive assessment for a child
 */
router.post('/adaptive', isAuthenticated, async (req: any, res) => {
  try {
    const { childId, subject } = req.body;

    if (!childId || !subject) {
      return res.status(400).json({ error: 'Child ID and subject are required' });
    }

    // Verify child exists and belongs to user
    const [child] = await db.select().from(children).where(eq(children.id, childId));
    if (!child) {
      return res.status(404).json({ error: 'Child not found' });
    }

    // Create adaptive assessment
    const assessmentId = await assessmentService.createAdaptiveAssessment(
      childId,
      subject
    );

    // Get the created assessment
    const [assessment] = await db.select().from(assessments).where(eq(assessments.id, assessmentId));

    res.json({
      assessmentId,
      assessment,
    });
  } catch (error) {
    console.error('Error creating adaptive assessment:', error);
    res.status(500).json({ error: 'Failed to create adaptive assessment' });
  }
});

/**
 * Submit assessment for grading
 */
router.post('/submit', isAuthenticated, async (req: any, res) => {
  try {
    const { assessmentId, childId, responses } = req.body;

    if (!assessmentId || !childId || !responses) {
      return res.status(400).json({ error: 'Assessment ID, child ID, and responses are required' });
    }

    // Get assessment and child info
    const [assessment] = await db.select().from(assessments).where(eq(assessments.id, assessmentId));
    const [child] = await db.select().from(children).where(eq(children.id, childId));

    if (!assessment || !child) {
      return res.status(404).json({ error: 'Assessment or child not found' });
    }

    // Grade the assessment
    const gradingResult = await assessmentService.gradeAssessment(
      assessment.questions as any,
      responses,
      child.age
    );

    // Analyze results for learning insights
    const analytics = await assessmentService.analyzeAssessmentResults(
      childId,
      assessmentId,
      gradingResult.gradingResults,
      assessment.questions as any
    );

    // Save attempt to database
    const attemptId = nanoid();
    await db.insert(assessmentAttempts).values({
      id: attemptId,
      childId,
      assessmentId,
      responses,
      aiGrading: gradingResult.gradingResults,
      score: gradingResult.totalScore.toString(),
      percentage: gradingResult.percentage.toString(),
      grade: gradingResult.grade,
      timeSpent: req.body.timeSpent || 0,
      feedback: gradingResult.feedback,
      strengths: analytics.strengths,
      weaknesses: analytics.weaknesses,
      recommendations: analytics.recommendations,
      learningGaps: analytics.learningGaps,
      conceptMastery: analytics.conceptMastery,
      completedAt: new Date(),
    });

    res.json({
      attemptId,
      ...gradingResult,
      analytics,
    });
  } catch (error) {
    console.error('Error submitting assessment:', error);
    res.status(500).json({ error: 'Failed to submit assessment' });
  }
});

/**
 * Get assessment by ID
 */
router.get('/assessment/:id', isAuthenticated, async (req: any, res) => {
  try {
    const { id } = req.params;

    const [assessment] = await db.select().from(assessments).where(eq(assessments.id, id));

    if (!assessment) {
      return res.status(404).json({ error: 'Assessment not found' });
    }

    res.json(assessment);
  } catch (error) {
    console.error('Error fetching assessment:', error);
    res.status(500).json({ error: 'Failed to fetch assessment' });
  }
});

/**
 * Get child's assessment history
 */
router.get('/history/:childId', isAuthenticated, async (req: any, res) => {
  try {
    const { childId } = req.params;
    const { subject, limit = 10 } = req.query;

    const history = await assessmentService.getChildAssessmentHistory(
      childId,
      subject as string,
      parseInt(limit as string)
    );

    res.json(history);
  } catch (error) {
    console.error('Error fetching assessment history:', error);
    res.status(500).json({ error: 'Failed to fetch assessment history' });
  }
});

/**
 * Get progress tracking data
 */
router.get('/progress/:childId/:subject', isAuthenticated, async (req: any, res) => {
  try {
    const { childId, subject } = req.params;
    const { days = 30 } = req.query;

    const progress = await assessmentService.trackProgressOverTime(
      childId,
      subject,
      parseInt(days as string)
    );

    res.json(progress);
  } catch (error) {
    console.error('Error fetching progress:', error);
    res.status(500).json({ error: 'Failed to fetch progress data' });
  }
});

/**
 * Get latest assessment attempts for a child
 */
router.get('/attempts/:childId', isAuthenticated, async (req: any, res) => {
  try {
    const { childId } = req.params;
    const { limit = 5 } = req.query;

    const attempts = await db
      .select({
        attempt: assessmentAttempts,
        assessment: assessments,
      })
      .from(assessmentAttempts)
      .innerJoin(assessments, eq(assessmentAttempts.assessmentId, assessments.id))
      .where(eq(assessmentAttempts.childId, childId))
      .orderBy(desc(assessmentAttempts.completedAt))
      .limit(parseInt(limit as string));

    const formattedAttempts = attempts.map(({ attempt, assessment }) => ({
      id: attempt.id,
      assessmentTitle: assessment.title,
      assessmentType: assessment.type,
      subject: assessment.subject,
      score: attempt.score,
      percentage: attempt.percentage,
      grade: attempt.grade,
      completedAt: attempt.completedAt,
      feedback: attempt.feedback,
      strengths: attempt.strengths,
      weaknesses: attempt.weaknesses,
      conceptMastery: attempt.conceptMastery,
    }));

    res.json(formattedAttempts);
  } catch (error) {
    console.error('Error fetching attempts:', error);
    res.status(500).json({ error: 'Failed to fetch assessment attempts' });
  }
});

/**
 * Get assessment analytics for parent dashboard
 */
router.get('/analytics/:childId', isAuthenticated, async (req: any, res) => {
  try {
    const { childId } = req.params;

    // Get recent attempts with full analytics
    const recentAttempts = await db
      .select()
      .from(assessmentAttempts)
      .where(eq(assessmentAttempts.childId, childId))
      .orderBy(desc(assessmentAttempts.completedAt))
      .limit(10);

    // Calculate overall metrics
    const totalAttempts = recentAttempts.length;
    const completedAttempts = recentAttempts.filter(a => a.completedAt).length;
    const averageScore = recentAttempts.reduce((sum, a) => sum + parseFloat(a.percentage || '0'), 0) / (totalAttempts || 1);

    // Aggregate strengths and weaknesses
    const allStrengths = new Map<string, number>();
    const allWeaknesses = new Map<string, number>();
    const conceptMasteryAgg = new Map<string, { total: number; count: number }>();

    for (const attempt of recentAttempts) {
      // Count strengths
      if (attempt.strengths) {
        for (const strength of attempt.strengths as string[]) {
          allStrengths.set(strength, (allStrengths.get(strength) || 0) + 1);
        }
      }

      // Count weaknesses
      if (attempt.weaknesses) {
        for (const weakness of attempt.weaknesses as string[]) {
          allWeaknesses.set(weakness, (allWeaknesses.get(weakness) || 0) + 1);
        }
      }

      // Aggregate concept mastery
      if (attempt.conceptMastery) {
        for (const [concept, mastery] of Object.entries(attempt.conceptMastery as Record<string, number>)) {
          const current = conceptMasteryAgg.get(concept) || { total: 0, count: 0 };
          conceptMasteryAgg.set(concept, {
            total: current.total + mastery,
            count: current.count + 1,
          });
        }
      }
    }

    // Calculate average concept mastery
    const averageConceptMastery: Record<string, number> = {};
    for (const [concept, data] of conceptMasteryAgg.entries()) {
      averageConceptMastery[concept] = Math.round(data.total / data.count);
    }

    // Sort and get top items
    const topStrengths = Array.from(allStrengths.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([concept]) => concept);

    const topWeaknesses = Array.from(allWeaknesses.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([concept]) => concept);

    res.json({
      totalAttempts,
      completedAttempts,
      averageScore: Math.round(averageScore),
      topStrengths,
      topWeaknesses,
      averageConceptMastery,
      recentAttempts: recentAttempts.slice(0, 5).map(a => ({
        id: a.id,
        score: a.score,
        percentage: a.percentage,
        grade: a.grade,
        completedAt: a.completedAt,
      })),
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch assessment analytics' });
  }
});

export default router;