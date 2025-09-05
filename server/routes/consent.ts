import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db';
import { sql } from 'drizzle-orm';
import { isAuthenticated } from '../replitAuth';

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
  return req.ip || req.connection?.remoteAddress || req.socket?.remoteAddress || 'unknown';
};

// Helper function to get user agent
const getUserAgent = (req: any): string => {
  return req.get('User-Agent') || 'unknown';
};

// POST /api/consent/grant - Grant or update parental consent
router.post('/grant', isAuthenticated, async (req: any, res: any) => {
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

        try {
          await db.execute(
            sql`INSERT INTO parental_consent (
              family_id, child_id, consent_type, granted, granted_at, expires_at, 
              ip_address, user_agent, created_at, updated_at
            ) VALUES (
              ${familyId}, ${childId}, ${consentType}, ${granted}, 
              ${granted ? currentTime.toISOString() : null}, 
              ${granted ? expiresAt.toISOString() : null},
              ${ipAddress}, ${userAgent}, ${currentTime.toISOString()}, ${currentTime.toISOString()}
            ) 
            ON CONFLICT (family_id, child_id, consent_type) 
            DO UPDATE SET 
              granted = EXCLUDED.granted,
              granted_at = EXCLUDED.granted_at,
              expires_at = EXCLUDED.expires_at,
              ip_address = EXCLUDED.ip_address,
              user_agent = EXCLUDED.user_agent,
              updated_at = EXCLUDED.updated_at`
          );
          
          console.log(`[Consent API] ${consentType} consent updated successfully`);
        } catch (dbError) {
          console.error(`[Consent API] Database error for ${consentType}:`, dbError);
          throw new Error(`Failed to update ${consentType} consent`);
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
});

// GET /api/consent/grant - Retrieve current consent status
router.get('/grant', isAuthenticated, async (req: any, res: any) => {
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
      sql`SELECT consent_type, granted, granted_at, expires_at, created_at, updated_at
          FROM parental_consent 
          WHERE family_id = ${familyId} AND child_id = ${childId}
          ORDER BY consent_type`
    );

    const consentData = (consents.rows || []).reduce((acc: any, row: any) => {
      acc[row.consent_type] = {
        granted: row.granted,
        grantedAt: row.granted_at,
        expiresAt: row.expires_at,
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
});

// POST /api/consent/revoke - Revoke specific consent types
router.post('/revoke', isAuthenticated, async (req: any, res: any) => {
  try {
    console.log('[Consent API] POST /revoke - Request received:', req.body);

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
      console.log(`[Consent API] Revoking ${consentType}`);

      try {
        const result = await db.execute(
          sql`UPDATE parental_consent 
              SET granted = false, 
                  granted_at = null, 
                  expires_at = null,
                  ip_address = ${ipAddress},
                  user_agent = ${userAgent},
                  updated_at = ${currentTime.toISOString()}
              WHERE family_id = ${familyId} 
                AND child_id = ${childId} 
                AND consent_type = ${consentType}`
        );
        
        console.log(`[Consent API] ${consentType} consent revoked successfully`);
        
        results.push({
          consentType,
          granted: false,
          grantedAt: null,
          expiresAt: null,
          revokedAt: currentTime.toISOString()
        });
      } catch (dbError) {
        console.error(`[Consent API] Database error for ${consentType}:`, dbError);
        throw new Error(`Failed to revoke ${consentType} consent`);
      }
    }

    console.log('[Consent API] All consent revocations processed successfully');
    res.json({
      success: true,
      data: {
        familyId,
        childId,
        revokedConsents: results,
        message: 'Consent preferences revoked successfully'
      }
    });

  } catch (error) {
    console.error('[Consent API] POST /revoke error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error occurred'
    });
  }
});

export default router;