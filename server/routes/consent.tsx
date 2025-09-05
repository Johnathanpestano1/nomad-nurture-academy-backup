import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db';
import { sql } from 'drizzle-orm';
import { withAuth } from '../auth';

const router = Router();

// Validation schemas
const CONSENT_TYPES = ['voiceInteraction', 'dataProcessing', 'safetyMonitoring'] as const;

const grantConsentSchema = z.object({
  familyId: z.string().uuid('Invalid family ID format'),
  childId: z.string().uuid('Invalid child ID format'),
  consents: z.object({
    voiceInteraction: z.boolean().optional(),
    dataProcessing: z.boolean().optional(),
    safetyMonitoring: z.boolean().optional()
  })
});

const revokeConsentSchema = z.object({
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

// POST /api/consent/grant - Grant or update parental consent
router.post('/grant', withAuth(async (req: any, res: any) => {
  try {
    console.log('[Consent API] POST /grant - Request received:', req.body);

    // Validate request body
    const validation = grantConsentSchema.safeParse(req.body);
    if (!validation.success) {
      console.error('[Consent API] Validation failed:', validation.error.issues);
      return res.status(400).json({
        success: false,
        error: 'Invalid request data',
        details: validation.error.issues
      });
    }

    const { familyId, childId, consents } = validation.data;
    const currentTime = new Date();
    const expiresAt = new Date(currentTime.getTime() + (365 * 24 * 60 * 60 * 1000)); // 1 year from now
    const ipAddress = getClientIP(req);
    const userAgent = getUserAgent(req);

    console.log(`[Consent API] Processing consents for family: ${familyId}, child: ${childId}`);

    const results = [];
    for (const [consentType, granted] of Object.entries(consents)) {
      if (granted !== undefined) {
        console.log(`[Consent API] Processing ${consentType}: ${granted}`);

        // Check if consent record already exists
        const existingConsent = await db.execute(
          sql`SELECT id FROM parental_consent 
              WHERE family_id = ${familyId} AND child_id = ${childId} AND consent_type = ${consentType}`
        );

        if (existingConsent.rows && existingConsent.rows.length > 0) {
          // Update existing consent
          await db.execute(
            sql`UPDATE parental_consent 
                SET granted = ${granted}, 
                    granted_at = ${granted ? currentTime.toISOString() : null},
                    expires_at = ${granted ? expiresAt.toISOString() : null},
                    ip_address = ${ipAddress},
                    user_agent = ${userAgent},
                    updated_at = ${currentTime.toISOString()},
                    metadata = jsonb_set(COALESCE(metadata, '{}'), '{updated_by}', '"system"')
                WHERE family_id = ${familyId} AND child_id = ${childId} AND consent_type = ${consentType}`
          );
          console.log(`[Consent API] Updated existing consent for ${consentType}`);
        } else {
          // Create new consent record
          await db.execute(
            sql`INSERT INTO parental_consent 
                (family_id, child_id, consent_type, granted, granted_at, expires_at, ip_address, user_agent, metadata)
                VALUES (${familyId}, ${childId}, ${consentType}, ${granted}, 
                        ${granted ? currentTime.toISOString() : null}, 
                        ${granted ? expiresAt.toISOString() : null}, 
                        ${ipAddress}, ${userAgent}, 
                        '{"created_by": "system", "action": "grant"}')`
          );
          console.log(`[Consent API] Created new consent for ${consentType}`);
        }

        results.push({
          consentType,
          granted,
          grantedAt: granted ? currentTime.toISOString() : null,
          expiresAt: granted ? expiresAt.toISOString() : null
        });
      }
    }

    console.log('[Consent API] All consents processed successfully');
    res.json({
      success: true,
      data: {
        familyId,
        childId,
        consents: results,
        message: 'Consent preferences updated successfully'
      }
    });

  } catch (error) {
    console.error('[Consent API] POST /grant error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error occurred'
    });
  }
}));

// GET /api/consent/grant - Retrieve current consent status (bonus endpoint)
router.get('/grant', withAuth(async (req: any, res: any) => {
  try {
    const { familyId, childId } = req.query;

    if (!familyId || !childId) {
      return res.status(400).json({
        success: false,
        error: 'familyId and childId are required'
      });
    }

    console.log(`[Consent API] GET /grant - Retrieving consents for family: ${familyId}, child: ${childId}`);

    const consents = await db.execute(
      sql`SELECT consent_type, granted, granted_at, expires_at, metadata, created_at, updated_at
          FROM parental_consent 
          WHERE family_id = ${familyId} AND child_id = ${childId}
          ORDER BY consent_type`
    );

    const consentData = (consents.rows || []).reduce((acc: any, row: any) => {
      acc[row.consent_type] = {
        granted: row.granted,
        grantedAt: row.granted_at,
        expiresAt: row.expires_at,
        metadata: row.metadata,
        createdAt: row.created_at,
        updatedAt: row.updated_at
      };
      return acc;
    }, {});

    res.json({
      success: true,
      data: {
        familyId,
        childId,
        consents: consentData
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

// PATCH /api/consent/grant - Revoke consent by updating granted=false and adding revoked_at timestamp
router.patch('/grant', withAuth(async (req: any, res: any) => {
  try {
    console.log('[Consent API] PATCH /grant - Request received:', req.body);

    // Validate request body
    const validation = revokeConsentSchema.safeParse(req.body);
    if (!validation.success) {
      console.error('[Consent API] Validation failed:', validation.error.issues);
      return res.status(400).json({
        success: false,
        error: 'Invalid request data',
        details: validation.error.issues
      });
    }

    const { familyId, childId, consentTypes } = validation.data;
    const currentTime = new Date();
    const ipAddress = getClientIP(req);
    const userAgent = getUserAgent(req);

    console.log(`[Consent API] Revoking consents for family: ${familyId}, child: ${childId}, types: ${consentTypes.join(', ')}`);

    const results = [];
    for (const consentType of consentTypes) {
      // Check if consent record exists
      const existingConsent = await db.execute(
        sql`SELECT id, granted FROM parental_consent 
            WHERE family_id = ${familyId} AND child_id = ${childId} AND consent_type = ${consentType}`
      );

      if (existingConsent.rows && existingConsent.rows.length > 0) {
        // Update existing consent to revoked status
        await db.execute(
          sql`UPDATE parental_consent 
              SET granted = false, 
                  granted_at = null,
                  expires_at = null,
                  ip_address = ${ipAddress},
                  user_agent = ${userAgent},
                  updated_at = ${currentTime.toISOString()},
                  metadata = jsonb_set(
                    jsonb_set(COALESCE(metadata, '{}'), '{revoked_at}', ${'"' + currentTime.toISOString() + '"'}),
                    '{action}', '"revoke"'
                  )
              WHERE family_id = ${familyId} AND child_id = ${childId} AND consent_type = ${consentType}`
        );

        console.log(`[Consent API] Revoked consent for ${consentType}`);
        results.push({
          consentType,
          granted: false,
          revokedAt: currentTime.toISOString(),
          previouslyGranted: existingConsent.rows[0].granted
        });
      } else {
        console.log(`[Consent API] No existing consent found for ${consentType}`);
        results.push({
          consentType,
          granted: false,
          revokedAt: null,
          previouslyGranted: false,
          message: 'No existing consent to revoke'
        });
      }
    }

    console.log('[Consent API] All consent revocations processed successfully');
    res.json({
      success: true,
      data: {
        familyId,
        childId,
        revocations: results,
        message: 'Consent revocations processed successfully'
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

// DELETE /api/consent/grant - Remove consent records by consent type
router.delete('/grant', withAuth(async (req: any, res: any) => {
  try {
    console.log('[Consent API] DELETE /grant - Request received:', req.body);

    // Validate request body (same schema as PATCH for consistency)
    const validation = revokeConsentSchema.safeParse(req.body);
    if (!validation.success) {
      console.error('[Consent API] Validation failed:', validation.error.issues);
      return res.status(400).json({
        success: false,
        error: 'Invalid request data',
        details: validation.error.issues
      });
    }

    const { familyId, childId, consentTypes } = validation.data;
    const currentTime = new Date();

    console.log(`[Consent API] Deleting consents for family: ${familyId}, child: ${childId}, types: ${consentTypes.join(', ')}`);

    const results = [];
    for (const consentType of consentTypes) {
      // Check if consent record exists before deletion
      const existingConsent = await db.execute(
        sql`SELECT id, granted, granted_at, created_at FROM parental_consent 
            WHERE family_id = ${familyId} AND child_id = ${childId} AND consent_type = ${consentType}`
      );

      if (existingConsent.rows && existingConsent.rows.length > 0) {
        const consentRecord = existingConsent.rows[0];

        // Delete the consent record
        const deleteResult = await db.execute(
          sql`DELETE FROM parental_consent 
              WHERE family_id = ${familyId} AND child_id = ${childId} AND consent_type = ${consentType}`
        );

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

    console.log('[Consent API] All consent deletions processed successfully');
    res.json({
      success: true,
      data: {
        familyId,
        childId,
        deletions: results,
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

export default router;
export { router as consentRoutes };
