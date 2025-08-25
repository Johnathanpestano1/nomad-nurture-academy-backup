
import { Router } from 'express';
import { z } from 'zod';
import { ParentalPolicySchema } from '../../shared/schemas';
import { db } from '../db';
import { parentalPolicies } from '@shared/schema';
import { eq } from 'drizzle-orm';

const router = Router();

// Get parental policies for a child
router.get('/:childId', async (req, res) => {
  try {
    const { childId } = req.params;
    
    // TODO: Add authentication middleware to verify parent access
    
    const policies = await db.select().from(parentalPolicies).where(eq(parentalPolicies.childId, childId)).limit(1);
    
    if (policies.length === 0) {
      // Return default policies if none exist
      const defaultPolicies = {
        sessionLimitMin: 30,
        dailyLimitMin: 120,
        ageBand: '5-7',
        sensitivity: 'medium' as const,
        sharing: 'private' as const
      };
      
      res.json(defaultPolicies);
      return;
    }
    
    res.json(policies[0]);
  } catch (error) {
    console.error('Get policies error:', error);
    res.status(500).json({ error: 'Failed to get parental policies' });
  }
});

// Update parental policies
router.patch('/:childId', async (req, res) => {
  try {
    const { childId } = req.params;
    const updates = req.body;
    
    // Validate the updates
    const partialSchema = ParentalPolicySchema.partial();
    const validatedUpdates = partialSchema.parse(updates);
    
    // TODO: Add authentication middleware to verify parent access
    
    const existing = await db.select().from(parentalPolicies).where(eq(parentalPolicies.childId, childId)).limit(1);
    
    if (existing.length === 0) {
      // Create new policies
      const newPolicies = {
        childId,
        sessionLimitMin: validatedUpdates.sessionLimitMin || 30,
        dailyLimitMin: validatedUpdates.dailyLimitMin || 120,
        ageBand: validatedUpdates.ageBand || '5-7',
        sensitivity: validatedUpdates.sensitivity || 'medium',
        sharing: validatedUpdates.sharing || 'private',
        updatedAt: new Date()
      };
      
      await db.insert(parentalPolicies).values(newPolicies);
      res.json(newPolicies);
    } else {
      // Update existing policies
      const updated = await db
        .update(parentalPolicies)
        .set({ ...validatedUpdates, updatedAt: new Date() })
        .where(eq(parentalPolicies.childId, childId))
        .returning();
      
      res.json(updated[0]);
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid policy data', details: error.errors });
    } else {
      console.error('Update policies error:', error);
      res.status(500).json({ error: 'Failed to update parental policies' });
    }
  }
});

// Get session status for a child
router.get('/:childId/session', async (req, res) => {
  try {
    const { childId } = req.params;
    
    // This would typically track active sessions
    // For now, return a mock response
    res.json({
      isActive: false,
      remainingTime: 0,
      dailyUsage: 0
    });
  } catch (error) {
    console.error('Get session error:', error);
    res.status(500).json({ error: 'Failed to get session status' });
  }
});

export { router as parentalPoliciesRoutes };
