import { Router } from 'express';
import { isAuthenticated } from '../replitAuth';
import { 
  lessons, 
  learningContext, 
  lessonSessions,
  aiInteractions,
  children,
  activityProgress,
  type Lesson,
  type LearningContext,
  type LessonSession
} from '@shared/schema';
import { db } from '../db';
import { eq, and, desc, isNull } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// Get lesson with enhanced context for a child
router.get('/api/lessons/:lessonId/child/:childId', isAuthenticated, async (req, res) => {
  try {
    const { lessonId, childId } = req.params;
    
    // Get lesson data
    const [lesson] = await db
      .select()
      .from(lessons)
      .where(eq(lessons.id, lessonId));
    
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }
    
    // Get child's learning context
    const [context] = await db
      .select()
      .from(learningContext)
      .where(eq(learningContext.childId, childId));
    
    // Get or create lesson session
    let [session] = await db
      .select()
      .from(lessonSessions)
      .where(
        and(
          eq(lessonSessions.childId, childId),
          eq(lessonSessions.lessonId, lessonId),
          isNull(lessonSessions.completedAt)
        )
      );
    
    if (!session) {
      // Create new session
      const sessionId = uuidv4();
      [session] = await db
        .insert(lessonSessions)
        .values({
          id: sessionId,
          childId,
          lessonId,
          sessionState: {
            currentSectionId: lesson.content?.sections?.[0]?.id,
            completedSections: [],
            sectionScores: {},
            incorrectAttempts: [],
            hintsUsed: 0,
            aiHelpsRequested: 0
          }
        })
        .returning();
    }
    
    // Get child preferences
    const [child] = await db
      .select()
      .from(children)
      .where(eq(children.id, childId));
    
    // Get recent AI interactions for this lesson
    const recentInteractions = await db
      .select()
      .from(aiInteractions)
      .where(
        and(
          eq(aiInteractions.childId, childId),
          eq(aiInteractions.lessonId, lessonId)
        )
      )
      .orderBy(desc(aiInteractions.createdAt))
      .limit(5);
    
    res.json({
      lesson,
      session,
      context,
      childPreferences: child?.aiPreferences,
      learningStyle: child?.learningStyle,
      recentInteractions: recentInteractions.map(i => ({
        type: i.interactionType,
        effectiveness: i.effectiveness,
        timestamp: i.createdAt
      }))
    });
  } catch (error) {
    console.error('Error fetching lesson with context:', error);
    res.status(500).json({ message: 'Failed to fetch lesson' });
  }
});

// Update lesson progress and session state
router.post('/api/lessons/:lessonId/child/:childId/progress', isAuthenticated, async (req, res) => {
  try {
    const { lessonId, childId } = req.params;
    const { 
      sectionId, 
      completed, 
      score, 
      timeSpent,
      incorrectAttempts,
      hintsUsed 
    } = req.body;
    
    // Update lesson session
    const [session] = await db
      .select()
      .from(lessonSessions)
      .where(
        and(
          eq(lessonSessions.childId, childId),
          eq(lessonSessions.lessonId, lessonId),
          isNull(lessonSessions.completedAt)
        )
      );
    
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }
    
    // Update session state
    const updatedState = {
      ...session.sessionState,
      currentSectionId: sectionId,
      completedSections: completed 
        ? [...(session.sessionState?.completedSections || []), sectionId]
        : session.sessionState?.completedSections,
      sectionScores: {
        ...session.sessionState?.sectionScores,
        [sectionId]: score
      },
      incorrectAttempts: [
        ...(session.sessionState?.incorrectAttempts || []),
        ...incorrectAttempts
      ],
      hintsUsed: (session.sessionState?.hintsUsed || 0) + hintsUsed
    };
    
    await db
      .update(lessonSessions)
      .set({
        sessionState: updatedState,
        totalTimeSpent: (session.totalTimeSpent || 0) + timeSpent,
        lastActiveAt: new Date()
      })
      .where(eq(lessonSessions.id, session.id));
    
    // Update learning context with patterns
    const [context] = await db
      .select()
      .from(learningContext)
      .where(eq(learningContext.childId, childId));
    
    if (context) {
      // Get lesson for subject info
      const [lessonData] = await db
        .select()
        .from(lessons)
        .where(eq(lessons.id, lessonId));
      
      const recentProgress = context.recentProgress || [];
      recentProgress.push({
        lessonId,
        subject: lessonData?.subject || 'unknown',
        completionRate: (updatedState.completedSections?.length || 0) / (lessonData?.content?.sections?.length || 1),
        performance: score || 0,
        timestamp: new Date().toISOString(),
        misconceptions: incorrectAttempts?.map((a: any) => a.question)
      });
      
      // Keep only last 10 progress entries
      if (recentProgress.length > 10) {
        recentProgress.shift();
      }
      
      await db
        .update(learningContext)
        .set({
          recentProgress,
          currentLessonId: lessonId,
          updatedAt: new Date()
        })
        .where(eq(learningContext.childId, childId));
    }
    
    res.json({ 
      success: true, 
      sessionState: updatedState 
    });
  } catch (error) {
    console.error('Error updating lesson progress:', error);
    res.status(500).json({ message: 'Failed to update progress' });
  }
});

// Get learning context for a child
router.get('/api/learning-context/:childId', isAuthenticated, async (req, res) => {
  try {
    const { childId } = req.params;
    
    let [context] = await db
      .select()
      .from(learningContext)
      .where(eq(learningContext.childId, childId));
    
    if (!context) {
      // Create initial context
      const contextId = uuidv4();
      [context] = await db
        .insert(learningContext)
        .values({
          id: contextId,
          childId,
          learningPatterns: {
            preferredDifficulty: 2,
            engagementLevel: 7
          },
          adaptiveSettings: {
            difficultyAdjustment: 'auto',
            currentDifficulty: 2,
            scaffoldingLevel: 'medium',
            hintFrequency: 'adaptive',
            explanationDepth: 'detailed'
          }
        })
        .returning();
    }
    
    // Get recent lesson sessions
    const recentSessions = await db
      .select()
      .from(lessonSessions)
      .where(eq(lessonSessions.childId, childId))
      .orderBy(desc(lessonSessions.startedAt))
      .limit(5);
    
    // Get progress statistics
    const progressStats = await db
      .select()
      .from(activityProgress)
      .where(eq(activityProgress.childId, childId));
    
    const completedCount = progressStats.filter(p => p.completed).length;
    const averageScore = progressStats
      .filter(p => p.score)
      .reduce((acc, p) => acc + Number(p.score), 0) / progressStats.length || 0;
    
    res.json({
      context,
      recentSessions,
      stats: {
        totalActivities: progressStats.length,
        completedActivities: completedCount,
        averageScore,
        completionRate: progressStats.length > 0 ? completedCount / progressStats.length : 0
      }
    });
  } catch (error) {
    console.error('Error fetching learning context:', error);
    res.status(500).json({ message: 'Failed to fetch learning context' });
  }
});

// Update adaptive settings
router.put('/api/learning-context/:childId/adaptive', isAuthenticated, async (req, res) => {
  try {
    const { childId } = req.params;
    const { adaptiveSettings } = req.body;
    
    const [context] = await db
      .select()
      .from(learningContext)
      .where(eq(learningContext.childId, childId));
    
    if (!context) {
      return res.status(404).json({ message: 'Learning context not found' });
    }
    
    await db
      .update(learningContext)
      .set({
        adaptiveSettings: {
          ...context.adaptiveSettings,
          ...adaptiveSettings
        },
        updatedAt: new Date()
      })
      .where(eq(learningContext.childId, childId));
    
    res.json({ success: true, adaptiveSettings });
  } catch (error) {
    console.error('Error updating adaptive settings:', error);
    res.status(500).json({ message: 'Failed to update adaptive settings' });
  }
});

// Complete a lesson session
router.post('/api/lessons/:lessonId/child/:childId/complete', isAuthenticated, async (req, res) => {
  try {
    const { lessonId, childId } = req.params;
    const { performanceMetrics } = req.body;
    
    const [session] = await db
      .select()
      .from(lessonSessions)
      .where(
        and(
          eq(lessonSessions.childId, childId),
          eq(lessonSessions.lessonId, lessonId),
          isNull(lessonSessions.completedAt)
        )
      );
    
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }
    
    await db
      .update(lessonSessions)
      .set({
        completedAt: new Date(),
        performanceMetrics
      })
      .where(eq(lessonSessions.id, session.id));
    
    // Update activity progress
    await db
      .update(activityProgress)
      .set({
        completed: true,
        completedAt: new Date(),
        completionStatus: 'completed',
        updatedAt: new Date()
      })
      .where(
        and(
          eq(activityProgress.childId, childId),
          eq(activityProgress.lessonId, lessonId)
        )
      );
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error completing lesson session:', error);
    res.status(500).json({ message: 'Failed to complete session' });
  }
});

export default router;