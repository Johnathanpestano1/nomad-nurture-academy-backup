import type { Express, Request, Response } from "express";
import { db } from "../db";
import { curriculumContent, dailyInspiration, enhancedChildProgress, children } from "@shared/schema";
import { eq, and, sql } from "drizzle-orm";
import { z } from "zod";
import { isAuthenticated, getUserId, AuthenticatedRequest } from "../replitAuth";
import { enhancedCurriculumGenerator } from "../services/enhanced-curriculum-generator";
import { inspirationGenerator } from "../services/inspiration-generator";

// Validation schemas
const ageGroupSchema = z.enum(['4-5', '5-6', '6-7', '7-8', '8-9', '9-10', '10-11', '11-12']);

const generateCurriculumSchema = z.object({
  ageGroup: ageGroupSchema,
  startWeek: z.number().min(1).max(40),
  endWeek: z.number().min(1).max(40),
  locationContext: z.string().optional(),
  curriculumStandard: z.enum(['AU', 'US', 'UK', 'IB']).optional()
});

export function setupEnhancedCurriculumRoutes(app: Express) {
  /**
   * GET /api/curriculum/daily/:childId/:date
   * Get complete daily curriculum for a child (all 8 subjects)
   */
  app.get('/api/curriculum/daily/:childId/:date', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { childId, date } = req.params;
      const userId = getUserId(req);

      if (!userId) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      // Verify child belongs to user
      const child = await db
        .select()
        .from(children)
        .where(and(
          eq(children.id, childId),
          eq(children.parentId, userId)
        ))
        .limit(1);

      if (child.length === 0) {
        return res.status(404).json({ message: 'Child not found' });
      }

      const childData = child[0];
      const requestedDate = new Date(date);

      // Determine age group from child's age
      const age = childData.age;
      let ageGroup: string;
      if (age >= 4 && age <= 5) ageGroup = '4-5';
      else if (age >= 6 && age <= 7) ageGroup = '6-7';
      else if (age >= 8 && age <= 9) ageGroup = '8-9';
      else if (age >= 10 && age <= 11) ageGroup = '10-11';
      else if (age >= 12) ageGroup = '11-12';
      else {
        return res.status(400).json({ message: 'Child age not supported for curriculum system' });
      }

      // Calculate academic week and day
      const startOfYear = new Date(requestedDate.getFullYear(), 0, 1);
      const dayOfYear = Math.floor((requestedDate.getTime() - startOfYear.getTime()) / 86400000) + 1;
      const academicWeek = Math.ceil(dayOfYear / 7);
      const dayOfWeek = requestedDate.getDay(); // 0 = Sunday, 1 = Monday, etc.

      // Convert to lesson day (1-5 for Monday-Friday)
      let lessonDay = dayOfWeek === 0 ? 0 : dayOfWeek; // 0 for weekend
      if (lessonDay === 6 || lessonDay === 0) {
        return res.status(400).json({
          message: 'No curriculum scheduled for weekends',
          isWeekend: true
        });
      }

      // Get curriculum content
      const curriculum = await db
        .select()
        .from(curriculumContent)
        .where(
          and(
            eq(curriculumContent.ageGroup, ageGroup),
            eq(curriculumContent.academicWeek, Math.min(academicWeek, 40)),
            eq(curriculumContent.lessonDay, lessonDay)
          )
        )
        .limit(1);

      if (curriculum.length === 0) {
        return res.status(404).json({
          message: 'Curriculum not yet generated for this date',
          ageGroup,
          academicWeek: Math.min(academicWeek, 40),
          lessonDay,
          suggestion: 'Please generate curriculum content first'
        });
      }

      // Get daily inspiration
      const inspiration = await inspirationGenerator.getInspiration(
        ageGroup as any,
        requestedDate
      );

      // Get child's progress for this lesson
      const progress = await db
        .select()
        .from(enhancedChildProgress)
        .where(
          and(
            eq(enhancedChildProgress.childId, childId),
            eq(enhancedChildProgress.curriculumContentId, curriculum[0].id)
          )
        )
        .limit(1);

      res.json({
        curriculum: curriculum[0],
        inspiration,
        progress: progress[0] || null,
        child: {
          id: childData.id,
          name: childData.name,
          age: childData.age,
          ageGroup
        }
      });
    } catch (error) {
      console.error('Error fetching daily curriculum:', error);
      res.status(500).json({ message: 'Failed to fetch curriculum' });
    }
  });

  /**
   * GET /api/curriculum/week/:childId/:week
   * Get full week of curriculum (5 days)
   */
  app.get('/api/curriculum/week/:childId/:week', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { childId, week } = req.params;
      const userId = getUserId(req);

      if (!userId) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      const weekNumber = parseInt(week);
      if (isNaN(weekNumber) || weekNumber < 1 || weekNumber > 40) {
        return res.status(400).json({ message: 'Invalid week number. Must be 1-40' });
      }

      // Verify child belongs to user
      const child = await db
        .select()
        .from(children)
        .where(and(
          eq(children.id, childId),
          eq(children.parentId, userId)
        ))
        .limit(1);

      if (child.length === 0) {
        return res.status(404).json({ message: 'Child not found' });
      }

      const childData = child[0];
      const age = childData.age;

      // Determine age group
      let ageGroup: string;
      if (age >= 4 && age <= 5) ageGroup = '4-5';
      else if (age >= 6 && age <= 7) ageGroup = '6-7';
      else if (age >= 8 && age <= 9) ageGroup = '8-9';
      else if (age >= 10 && age <= 11) ageGroup = '10-11';
      else if (age >= 12) ageGroup = '11-12';
      else {
        return res.status(400).json({ message: 'Child age not supported' });
      }

      // Get all 5 days for this week
      const weekCurriculum = await db
        .select()
        .from(curriculumContent)
        .where(
          and(
            eq(curriculumContent.ageGroup, ageGroup),
            eq(curriculumContent.academicWeek, weekNumber)
          )
        );

      if (weekCurriculum.length === 0) {
        return res.status(404).json({
          message: 'Curriculum not yet generated for this week',
          ageGroup,
          academicWeek: weekNumber
        });
      }

      // Get progress for all lessons this week
      const curriculumIds = weekCurriculum.map(c => c.id);
      const progressData = await db
        .select()
        .from(enhancedChildProgress)
        .where(
          and(
            eq(enhancedChildProgress.childId, childId),
            sql`${enhancedChildProgress.curriculumContentId} IN ${curriculumIds}`
          )
        );

      // Combine curriculum with progress
      const weekData = weekCurriculum.map(lesson => {
        const lessonProgress = progressData.find(p => p.curriculumContentId === lesson.id);
        return {
          ...lesson,
          progress: lessonProgress || null
        };
      });

      res.json({
        week: weekNumber,
        ageGroup,
        child: {
          id: childData.id,
          name: childData.name,
          age: childData.age
        },
        lessons: weekData
      });
    } catch (error) {
      console.error('Error fetching weekly curriculum:', error);
      res.status(500).json({ message: 'Failed to fetch weekly curriculum' });
    }
  });

  /**
   * GET /api/inspiration/daily/:ageGroup/:date
   * Get daily inspiration for an age group
   */
  app.get('/api/inspiration/daily/:ageGroup/:date', async (req: Request, res: Response) => {
    try {
      const { ageGroup, date } = req.params;

      // Validate age group
      const validatedAgeGroup = ageGroupSchema.parse(ageGroup);
      const requestedDate = new Date(date);

      const inspiration = await inspirationGenerator.getInspiration(
        validatedAgeGroup,
        requestedDate
      );

      if (!inspiration) {
        return res.status(404).json({
          message: 'Inspiration not yet generated for this date',
          ageGroup: validatedAgeGroup,
          date: requestedDate.toISOString().split('T')[0]
        });
      }

      res.json(inspiration);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Invalid age group', errors: error.errors });
      }
      console.error('Error fetching daily inspiration:', error);
      res.status(500).json({ message: 'Failed to fetch inspiration' });
    }
  });

  /**
   * POST /api/curriculum/progress
   * Update child's progress for a specific lesson
   */
  app.post('/api/curriculum/progress', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      const {
        childId,
        curriculumContentId,
        subjectProgress // { mathematics: { completed: true, score: 85 }, literacy: {...}, ... }
      } = req.body;

      // Verify child belongs to user
      const child = await db
        .select()
        .from(children)
        .where(and(
          eq(children.id, childId),
          eq(children.parentId, userId)
        ))
        .limit(1);

      if (child.length === 0) {
        return res.status(404).json({ message: 'Child not found' });
      }

      // Check if progress record exists
      const existing = await db
        .select()
        .from(enhancedChildProgress)
        .where(
          and(
            eq(enhancedChildProgress.childId, childId),
            eq(enhancedChildProgress.curriculumContentId, curriculumContentId)
          )
        )
        .limit(1);

      // Calculate overall completion percentage
      const subjects = ['mathematics', 'literacy', 'science', 'socialStudies', 'creativeArts',
                       'climateChange', 'nutritionHealth', 'financialLiteracy'];
      const completedCount = subjects.filter(s => subjectProgress[s]?.completed).length;
      const completionPercentage = Math.round((completedCount / subjects.length) * 100);

      const progressData = {
        childId,
        curriculumContentId,
        // Map subject progress to database fields
        mathematicsCompleted: subjectProgress.mathematics?.completed || false,
        mathematicsScore: subjectProgress.mathematics?.score || null,
        literacyCompleted: subjectProgress.literacy?.completed || false,
        literacyScore: subjectProgress.literacy?.score || null,
        scienceCompleted: subjectProgress.science?.completed || false,
        scienceScore: subjectProgress.science?.score || null,
        socialStudiesCompleted: subjectProgress.socialStudies?.completed || false,
        socialStudiesScore: subjectProgress.socialStudies?.score || null,
        creativeArtsCompleted: subjectProgress.creativeArts?.completed || false,
        creativeArtsScore: subjectProgress.creativeArts?.score || null,
        climateChangeCompleted: subjectProgress.climateChange?.completed || false,
        climateChangeScore: subjectProgress.climateChange?.score || null,
        nutritionHealthCompleted: subjectProgress.nutritionHealth?.completed || false,
        nutritionHealthScore: subjectProgress.nutritionHealth?.score || null,
        financialLiteracyCompleted: subjectProgress.financialLiteracy?.completed || false,
        financialLiteracyScore: subjectProgress.financialLiteracy?.score || null,
        overallCompletionPercentage: completionPercentage,
        starsEarned: Math.floor(completionPercentage / 12.5), // 0-8 stars
        completedAt: new Date()
      };

      let result;
      if (existing.length > 0) {
        // Update existing progress
        result = await db
          .update(enhancedChildProgress)
          .set(progressData)
          .where(eq(enhancedChildProgress.id, existing[0].id))
          .returning();
      } else {
        // Insert new progress
        result = await db
          .insert(enhancedChildProgress)
          .values(progressData)
          .returning();
      }

      res.json({
        message: 'Progress updated successfully',
        progress: result[0]
      });
    } catch (error) {
      console.error('Error updating curriculum progress:', error);
      res.status(500).json({ message: 'Failed to update progress' });
    }
  });

  /**
   * POST /api/curriculum/generate (Admin only - for development)
   * Trigger curriculum generation
   */
  app.post('/api/curriculum/generate', async (req: Request, res: Response) => {
    try {
      const validation = generateCurriculumSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({
          message: 'Invalid request body',
          errors: validation.error.errors
        });
      }

      const config = validation.data;

      // Check if curriculum already exists
      const existing = await enhancedCurriculumGenerator.checkExistingCurriculum(
        config.ageGroup,
        config.startWeek,
        1
      );

      if (existing) {
        return res.status(400).json({
          message: 'Curriculum already exists for this range',
          suggestion: 'Delete existing curriculum first or choose different weeks'
        });
      }

      // Start generation in background (don't wait for completion)
      enhancedCurriculumGenerator.generateCurriculum(config)
        .then(() => {
          console.log(`✅ Curriculum generation complete for ${config.ageGroup}, weeks ${config.startWeek}-${config.endWeek}`);
        })
        .catch(error => {
          console.error('❌ Curriculum generation failed:', error);
        });

      res.json({
        message: 'Curriculum generation started',
        config,
        estimatedTime: `${(config.endWeek - config.startWeek + 1) * 5} minutes`,
        checkProgress: 'Monitor server logs for progress'
      });
    } catch (error) {
      console.error('Error starting curriculum generation:', error);
      res.status(500).json({ message: 'Failed to start generation' });
    }
  });

  /**
   * POST /api/inspiration/generate (Admin only - for development)
   * Trigger daily inspiration generation
   */
  app.post('/api/inspiration/generate', async (req: Request, res: Response) => {
    try {
      const { startDate, endDate } = req.body;

      if (!startDate || !endDate) {
        return res.status(400).json({ message: 'startDate and endDate are required' });
      }

      const start = new Date(startDate);
      const end = new Date(endDate);

      if (start > end) {
        return res.status(400).json({ message: 'startDate must be before endDate' });
      }

      // Start generation in background
      inspirationGenerator.generateBulkInspiration(start, end)
        .then(() => {
          console.log(`✅ Inspiration generation complete for ${startDate} to ${endDate}`);
        })
        .catch(error => {
          console.error('❌ Inspiration generation failed:', error);
        });

      const dayCount = Math.ceil((end.getTime() - start.getTime()) / 86400000) + 1;

      res.json({
        message: 'Inspiration generation started',
        startDate,
        endDate,
        totalDays: dayCount,
        totalEntries: dayCount * 8, // 8 age groups
        estimatedTime: `${dayCount * 2} minutes`
      });
    } catch (error) {
      console.error('Error starting inspiration generation:', error);
      res.status(500).json({ message: 'Failed to start generation' });
    }
  });

  console.log('✅ Enhanced curriculum routes configured');
}
