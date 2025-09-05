import { Router } from 'express';
import { z } from 'zod';
import { db } from '../../db';
import { sql } from 'drizzle-orm';
import { withAuth } from '../../auth';

const router = Router();

// Validation schemas
const CONSENT_TYPES = ['voiceInteraction', 'dataProcessing', 'safetyMonitoring'] as const;

const revokeConsentSchema = z.object({
  familyId: z.string().uuid('Invalid family ID format'),
  childId: z.string().uuid('Invalid child ID format'),
  consentType: z.enum(CONSENT_TYPES)
});

const deleteConsentSchema = z.object({
  familyId: z.string().uuid('Invalid family ID format'),
  childId: z.string().uuid('Invalid child ID format'),
  consentTypes: z.array(z.enum(CONSENT_TYPES)).min(1, 'At least one consent type required')
});

// Helper function to get client IP address
const getClientIP = (req: any): string => {
  return req.ip || req.connection.remoteAddress || req.socket.remoteAddress || 
    (req.connection.socket ? req.connection.socket.remoteAddress : null) || 'unknown';
};

// Helper function to get user agent
const getUserAgent = (req: any): string => {
  return req.get('User-Agent') || 'unknown';
};

// PATCH /api/consent/grant - Revoke consent by setting granted=false and revoked_at=NOW()
router.patch('/grant', withAuth(async (req: any, res: any) => {
  try {
    console.log('[Consent API] PATCH /grant - Request received:', req.body);

    // Validate request body
    const validation = revokeConsentSchema.safeParse(req.body);
    if (!validation.success) {
      console.error('[Consent API] PATCH validation failed:', validation.error.issues);
      return res.status(400).json({
        success: false,
        error: 'Invalid request data',
        details: validation.error.issues
      });
    }

    const { familyId, childId, consentType } = validation.data;
    const currentTime = new Date();
    const ipAddress = getClientIP(req);
    const userAgent = getUserAgent(req);

    console.log(`[Consent API] Revoking consent for family: ${familyId}, child: ${childId}, type: ${consentType}`);

    // Update consent record to revoke it
    const updateResult = await db.execute(sql`
      UPDATE parental_consent 
      SET 
        granted = false,
        revoked_at = ${currentTime.toISOString()},
        updated_at = ${currentTime.toISOString()},
        metadata = jsonb_set(
          COALESCE(metadata, '{}'),
          '{revocation}',
          json_build_object(
            'revoked_by', 'parent',
            'revoked_at', ${currentTime.toISOString()},
            'ip_address', ${ipAddress},
            'user_agent', ${userAgent}
          )::jsonb
        )
      WHERE family_id = ${familyId} 
        AND child_id = ${childId} 
        AND consent_type = ${consentType}
        AND granted = true
        AND revoked_at IS NULL
    `);

    console.log('[Consent API] PATCH consent revoked successfully for', consentType);

    // Fetch updated consent state via GET
    const updatedConsents = await db.execute(sql`
      SELECT 
        id, family_id, child_id, consent_type, granted, 
        granted_at, revoked_at, expires_at, 
        created_at, updated_at, metadata
      FROM parental_consent 
      WHERE family_id = ${familyId} AND child_id = ${childId}
      ORDER BY consent_type, created_at DESC
    `);

    console.log('[Consent API] PATCH operation completed - returning updated state');

    res.json({
      success: true,
      data: {
        familyId,
        childId,
        consentType,
        revoked: true,
        revokedAt: currentTime.toISOString(),
        consents: updatedConsents.rows,
        message: `Consent ${consentType} revoked successfully`
      }
    });

  } catch (error) {
    console.error('[Consent API] PATCH /grant error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error occurred'
    });
  }
}));

// DELETE /api/consent/grant - Remove parental consent record(s) by keys
router.delete('/grant', withAuth(async (req: any, res: any) => {
  try {
    console.log('[Consent API] DELETE /grant - Request received:', req.body);

    // Validate request body
    const validation = deleteConsentSchema.safeParse(req.body);
    if (!validation.success) {
      console.error('[Consent API] DELETE validation failed:', validation.error.issues);
      return res.status(400).json({
        success: false,
        error: 'Invalid request data',
        details: validation.error.issues
      });
    }

    const { familyId, childId, consentTypes } = validation.data;
    const currentTime = new Date();
    const results = [];

    console.log(`[Consent API] Deleting consent records for family: ${familyId}, child: ${childId}`);

    // Process each consent type for deletion
    for (const consentType of consentTypes) {
      // First, check if record exists
      const existingRecord = await db.execute(sql`
        SELECT id, consent_type, granted, granted_at, created_at
        FROM parental_consent 
        WHERE family_id = ${familyId} 
          AND child_id = ${childId} 
          AND consent_type = ${consentType}
        LIMIT 1
      `);

      if (existingRecord.rows.length > 0) {
        const consentRecord = existingRecord.rows[0];

        // Delete the record
        await db.execute(sql`
          DELETE FROM parental_consent 
          WHERE family_id = ${familyId} 
            AND child_id = ${childId} 
            AND consent_type = ${consentType}
        `);

        console.log(`[Consent API] Deleted consent record for ${consentType}`);

        results.push({
          consentType,
          deleted: true,
          deletedAt: currentTime.toISOString(),
          previousRecord: {
            granted: consentRecord.granted,
            grantedAt: consentRecord.granted_at,
            createdAt: consentRecord.created_at
          }
        });
      } else {
        console.log(`[Consent API] No consent record found to delete for ${consentType}`);
        results.push({
          consentType,
          deleted: false,
          deletedAt: null,
          message: 'No consent record found to delete'
        });
      }
    }

    // Fetch remaining consent state via GET
    const remainingConsents = await db.execute(sql`
      SELECT 
        id, family_id, child_id, consent_type, granted, 
        granted_at, revoked_at, expires_at, 
        created_at, updated_at, metadata
      FROM parental_consent 
      WHERE family_id = ${familyId} AND child_id = ${childId}
      ORDER BY consent_type, created_at DESC
    `);

    console.log('[Consent API] All consent deletions processed successfully');

    res.json({
      success: true,
      data: {
        familyId,
        childId,
        deletions: results,
        remainingConsents: remainingConsents.rows,
        message: 'Consent deletions processed successfully'
      }
    });

  } catch (error) {
    console.error('[Consent API] DELETE /grant error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error occurred'
    });
  }
}));

// GET /api/consent/grant - Retrieve current consent state for validation
router.get('/grant', withAuth(async (req: any, res: any) => {
  try {
    const { familyId, childId } = req.query;

    if (!familyId || !childId) {
      return res.status(400).json({
        success: false,
        error: 'familyId and childId are required'
      });
    }

    console.log(`[Consent API] GET /grant - Fetching consents for family: ${familyId}, child: ${childId}`);

    const consents = await db.execute(sql`
      SELECT 
        id, family_id, child_id, consent_type, granted, 
        granted_at, revoked_at, expires_at, 
        created_at, updated_at, metadata
      FROM parental_consent 
      WHERE family_id = ${familyId} AND child_id = ${childId}
      ORDER BY consent_type, created_at DESC
    `);

    res.json({
      success: true,
      data: {
        familyId,
        childId,
        consents: consents.rows,
        message: 'Consent data retrieved successfully'
      }
    });

  } catch (error) {
    console.error('[Consent API] GET /grant error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error occurred'
    });
  }
}));

export default router;
export { router as consentTestRoutes };