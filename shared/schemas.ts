
import { z } from 'zod';

export const IntentSchema = z.object({
  type: z.string(),
  payload: z.any(),
  locale: z.string()
});

export const ParentalPolicySchema = z.object({
  sessionLimitMin: z.number().min(0),
  dailyLimitMin: z.number().min(0),
  ageBand: z.string(),
  sensitivity: z.enum(['low', 'medium', 'high']),
  sharing: z.enum(['private', 'family', 'public'])
});

export const ProgressSchema = z.object({
  id: z.string(),
  childId: z.string(),
  activityId: z.string(),
  completed: z.boolean(),
  score: z.number().optional(),
  timeSpent: z.number().min(0),
  createdAt: z.date()
});

export const ActivitySchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  ageRange: z.string(),
  difficulty: z.number().min(1).max(5),
  duration: z.number().min(1),
  type: z.string(),
  content: z.any()
});
