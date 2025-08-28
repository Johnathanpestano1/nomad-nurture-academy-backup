import { Router } from 'express';
import { contentGeneration } from '../services/content-generation';
import { db } from '../db';
import { 
  contentDrafts, 
  contentTemplates,
  approvalWorkflows,
  contentGenerationJobs,
  contentLocalizations,
  lessons
} from '@shared/schema';
import { eq, and, desc, or, like } from 'drizzle-orm';
import { z } from 'zod';

const router = Router();

// ==================== Content Generation ====================

/**
 * Generate a new lesson
 */
router.post('/generate/lesson', async (req: any, res) => {
  try {
    const schema = z.object({
      title: z.string(),
      subject: z.string(),
      ageGroup: z.string(),
      countryCurriculum: z.string(),
      learningObjectives: z.array(z.string()).optional(),
      templateId: z.number().optional()
    });

    const params = schema.parse(req.body);
    
    const draftId = await contentGeneration.generateLesson({
      ...params,
      userId: req.user?.claims?.sub || 'system'
    });

    res.json({ 
      success: true, 
      draftId,
      message: 'Lesson generated successfully' 
    });
  } catch (error: any) {
    console.error('Error generating lesson:', error);
    res.status(500).json({ 
      error: 'Failed to generate lesson', 
      details: error.message 
    });
  }
});

/**
 * Generate assessment questions
 */
router.post('/generate/assessment', async (req: any, res) => {
  try {
    const schema = z.object({
      subject: z.string(),
      topic: z.string(),
      ageGroup: z.string(),
      countryCurriculum: z.string(),
      questionCount: z.number().min(1).max(50),
      questionTypes: z.array(z.string())
    });

    const params = schema.parse(req.body);
    
    const draftId = await contentGeneration.generateAssessment({
      ...params,
      userId: req.user?.claims?.sub || 'system'
    });

    res.json({ 
      success: true, 
      draftId,
      message: 'Assessment generated successfully' 
    });
  } catch (error: any) {
    console.error('Error generating assessment:', error);
    res.status(500).json({ 
      error: 'Failed to generate assessment', 
      details: error.message 
    });
  }
});

/**
 * Generate interactive activity
 */
router.post('/generate/activity', async (req: any, res) => {
  try {
    const schema = z.object({
      subject: z.string(),
      topic: z.string(),
      ageGroup: z.string(),
      activityType: z.string(),
      duration: z.number().min(5).max(60)
    });

    const params = schema.parse(req.body);
    
    const draftId = await contentGeneration.generateActivity({
      ...params,
      userId: req.user?.claims?.sub || 'system'
    });

    res.json({ 
      success: true, 
      draftId,
      message: 'Activity generated successfully' 
    });
  } catch (error: any) {
    console.error('Error generating activity:', error);
    res.status(500).json({ 
      error: 'Failed to generate activity', 
      details: error.message 
    });
  }
});

/**
 * Bulk generate content
 */
router.post('/generate/bulk', async (req: any, res) => {
  try {
    const schema = z.object({
      type: z.enum(['lessons', 'assessments', 'activities']),
      subjects: z.array(z.string()),
      ageGroups: z.array(z.string()),
      countries: z.array(z.string()),
      count: z.number().min(1).max(100)
    });

    const params = schema.parse(req.body);
    
    const batchId = await contentGeneration.bulkGenerate({
      ...params,
      userId: req.user?.claims?.sub || 'system'
    });

    res.json({ 
      success: true, 
      batchId,
      message: 'Bulk generation started' 
    });
  } catch (error: any) {
    console.error('Error starting bulk generation:', error);
    res.status(500).json({ 
      error: 'Failed to start bulk generation', 
      details: error.message 
    });
  }
});

// ==================== Content Management ====================

/**
 * Get all content drafts with filters
 */
router.get('/drafts', async (req: any, res) => {
  try {
    const { status, type, subject, ageGroup, search, page = 1, limit = 20 } = req.query;
    
    const conditions = [];
    
    if (status) conditions.push(eq(contentDrafts.status, status));
    if (type) conditions.push(eq(contentDrafts.type, type));
    if (subject) conditions.push(eq(contentDrafts.subject, subject));
    if (ageGroup) conditions.push(eq(contentDrafts.ageGroup, ageGroup));
    if (search) {
      conditions.push(
        or(
          like(contentDrafts.title, `%${search}%`),
          like(contentDrafts.subject, `%${search}%`)
        )
      );
    }

    const offset = (Number(page) - 1) * Number(limit);

    const drafts = await db.select()
      .from(contentDrafts)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(contentDrafts.createdAt))
      .limit(Number(limit))
      .offset(offset);

    const [{ count }] = await db.select({ 
      count: db.count() 
    }).from(contentDrafts)
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    res.json({
      drafts,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: count,
        totalPages: Math.ceil(count / Number(limit))
      }
    });
  } catch (error: any) {
    console.error('Error fetching drafts:', error);
    res.status(500).json({ error: 'Failed to fetch drafts' });
  }
});

/**
 * Get single draft with approval workflow
 */
router.get('/drafts/:id', async (req: any, res) => {
  try {
    const draftId = Number(req.params.id);
    
    const [draft] = await db.select()
      .from(contentDrafts)
      .where(eq(contentDrafts.id, draftId));

    if (!draft) {
      return res.status(404).json({ error: 'Draft not found' });
    }

    const [workflow] = await db.select()
      .from(approvalWorkflows)
      .where(eq(approvalWorkflows.contentDraftId, draftId));

    res.json({ draft, workflow });
  } catch (error: any) {
    console.error('Error fetching draft:', error);
    res.status(500).json({ error: 'Failed to fetch draft' });
  }
});

/**
 * Update draft status
 */
router.patch('/drafts/:id/status', async (req: any, res) => {
  try {
    const draftId = Number(req.params.id);
    const { status, reviewNotes } = req.body;

    await db.update(contentDrafts)
      .set({
        status,
        reviewNotes,
        reviewedBy: req.user?.claims?.sub,
        reviewedAt: new Date()
      })
      .where(eq(contentDrafts.id, draftId));

    res.json({ success: true, message: 'Status updated' });
  } catch (error: any) {
    console.error('Error updating draft status:', error);
    res.status(500).json({ error: 'Failed to update status' });
  }
});

/**
 * Validate content quality
 */
router.post('/drafts/:id/validate', async (req: any, res) => {
  try {
    const draftId = Number(req.params.id);
    const validation = await contentGeneration.validateContent(draftId);
    
    res.json(validation);
  } catch (error: any) {
    console.error('Error validating content:', error);
    res.status(500).json({ error: 'Failed to validate content' });
  }
});

/**
 * Publish draft to lessons
 */
router.post('/drafts/:id/publish', async (req: any, res) => {
  try {
    const draftId = Number(req.params.id);
    
    const [draft] = await db.select()
      .from(contentDrafts)
      .where(eq(contentDrafts.id, draftId));

    if (!draft) {
      return res.status(404).json({ error: 'Draft not found' });
    }

    if (draft.status !== 'approved') {
      return res.status(400).json({ error: 'Only approved drafts can be published' });
    }

    // Create published lesson
    const [lesson] = await db.insert(lessons).values({
      title: draft.title,
      subject: draft.subject,
      ageGroup: draft.ageGroup,
      countryCurriculum: draft.countryCurriculum,
      content: draft.content,
      duration: 30, // Default duration
      difficulty: 'medium',
      learningObjectives: draft.content.introduction?.objectives || [],
      isPublished: true
    }).returning();

    // Update draft with published ID
    await db.update(contentDrafts)
      .set({
        status: 'published',
        publishedLessonId: lesson.id
      })
      .where(eq(contentDrafts.id, draftId));

    res.json({ 
      success: true, 
      lessonId: lesson.id,
      message: 'Content published successfully' 
    });
  } catch (error: any) {
    console.error('Error publishing draft:', error);
    res.status(500).json({ error: 'Failed to publish draft' });
  }
});

// ==================== Approval Workflow ====================

/**
 * Update approval workflow stage
 */
router.patch('/workflows/:id/stage', async (req: any, res) => {
  try {
    const workflowId = Number(req.params.id);
    const { stage, status, comments } = req.body;

    const [workflow] = await db.select()
      .from(approvalWorkflows)
      .where(eq(approvalWorkflows.id, workflowId));

    if (!workflow) {
      return res.status(404).json({ error: 'Workflow not found' });
    }

    // Update stage in stages array
    const updatedStages = workflow.stages.map((s: any) => {
      if (s.stage === stage) {
        return {
          ...s,
          status,
          reviewer: req.user?.claims?.sub,
          reviewedAt: new Date().toISOString(),
          comments
        };
      }
      return s;
    });

    // Determine next stage
    const stageOrder = ['quality_check', 'educational_review', 'final_approval'];
    const currentIndex = stageOrder.indexOf(stage);
    const nextStage = currentIndex < stageOrder.length - 1 
      ? stageOrder[currentIndex + 1] 
      : null;

    await db.update(approvalWorkflows)
      .set({
        stages: updatedStages,
        currentStage: status === 'approved' && nextStage ? nextStage : workflow.currentStage,
        completedAt: status === 'approved' && !nextStage ? new Date() : null
      })
      .where(eq(approvalWorkflows.id, workflowId));

    // Update draft status if workflow is complete
    if (status === 'approved' && !nextStage) {
      await db.update(contentDrafts)
        .set({ status: 'approved' })
        .where(eq(contentDrafts.id, workflow.contentDraftId));
    }

    res.json({ success: true, message: 'Workflow updated' });
  } catch (error: any) {
    console.error('Error updating workflow:', error);
    res.status(500).json({ error: 'Failed to update workflow' });
  }
});

// ==================== Templates ====================

/**
 * Get all templates
 */
router.get('/templates', async (req: any, res) => {
  try {
    const templates = await db.select()
      .from(contentTemplates)
      .where(eq(contentTemplates.isActive, true))
      .orderBy(desc(contentTemplates.usageCount));

    res.json(templates);
  } catch (error: any) {
    console.error('Error fetching templates:', error);
    res.status(500).json({ error: 'Failed to fetch templates' });
  }
});

/**
 * Create new template
 */
router.post('/templates', async (req: any, res) => {
  try {
    const schema = z.object({
      name: z.string(),
      type: z.string(),
      subject: z.string().optional(),
      ageGroup: z.string().optional(),
      countryCurriculum: z.string().optional(),
      structure: z.object({
        sections: z.array(z.object({
          title: z.string(),
          prompt: z.string(),
          required: z.boolean(),
          maxTokens: z.number().optional()
        })),
        variables: z.record(z.any()).optional(),
        constraints: z.array(z.string()).optional()
      })
    });

    const params = schema.parse(req.body);
    
    const [template] = await db.insert(contentTemplates).values({
      ...params,
      createdBy: req.user?.claims?.sub
    }).returning();

    res.json({ success: true, template });
  } catch (error: any) {
    console.error('Error creating template:', error);
    res.status(500).json({ error: 'Failed to create template' });
  }
});

// ==================== Localization ====================

/**
 * Create localization for a draft
 */
router.post('/drafts/:id/localize', async (req: any, res) => {
  try {
    const draftId = Number(req.params.id);
    const { targetCountry } = req.body;

    const localizationId = await contentGeneration.localizeContent(
      draftId, 
      targetCountry
    );

    res.json({ 
      success: true, 
      localizationId,
      message: `Content localized for ${targetCountry}` 
    });
  } catch (error: any) {
    console.error('Error localizing content:', error);
    res.status(500).json({ error: 'Failed to localize content' });
  }
});

/**
 * Get localizations for a draft
 */
router.get('/drafts/:id/localizations', async (req: any, res) => {
  try {
    const draftId = Number(req.params.id);
    
    const localizations = await db.select()
      .from(contentLocalizations)
      .where(eq(contentLocalizations.sourceDraftId, draftId));

    res.json(localizations);
  } catch (error: any) {
    console.error('Error fetching localizations:', error);
    res.status(500).json({ error: 'Failed to fetch localizations' });
  }
});

// ==================== Jobs ====================

/**
 * Get generation jobs
 */
router.get('/jobs', async (req: any, res) => {
  try {
    const jobs = await db.select()
      .from(contentGenerationJobs)
      .orderBy(desc(contentGenerationJobs.createdAt))
      .limit(50);

    res.json(jobs);
  } catch (error: any) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
});

/**
 * Get job details
 */
router.get('/jobs/:batchId', async (req: any, res) => {
  try {
    const { batchId } = req.params;
    
    const [job] = await db.select()
      .from(contentGenerationJobs)
      .where(eq(contentGenerationJobs.batchId, batchId));

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Get generated drafts
    const drafts = await db.select()
      .from(contentDrafts)
      .where(eq(contentDrafts.batchId, batchId));

    res.json({ job, drafts });
  } catch (error: any) {
    console.error('Error fetching job:', error);
    res.status(500).json({ error: 'Failed to fetch job' });
  }
});

export default router;