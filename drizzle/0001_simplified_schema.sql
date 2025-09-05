-- Migration to simplify schema for MVP focus
-- Drop community and location tables not needed for MVP
DROP TABLE IF EXISTS user_locations;
DROP TABLE IF EXISTS destinations;
DROP TABLE IF EXISTS local_events;
DROP TABLE IF EXISTS forum_posts;
DROP TABLE IF EXISTS forum_categories;

-- Simplify child_profiles table
ALTER TABLE child_profiles 
DROP COLUMN IF EXISTS learning_style,
DROP COLUMN IF EXISTS interests,
DROP COLUMN IF EXISTS current_location;

-- Simplify learning_modules table  
ALTER TABLE learning_modules
DROP COLUMN IF EXISTS difficulty,
DROP COLUMN IF EXISTS prerequisites,
DROP COLUMN IF EXISTS learning_objectives,
DROP COLUMN IF EXISTS cultural_context,
DROP COLUMN IF EXISTS offline_available;

-- Create parental_consent table for COPPA compliance and consent management
CREATE TABLE IF NOT EXISTS parental_consent (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id UUID NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  consent_type VARCHAR(50) NOT NULL,  -- 'data_collection', 'educational_content', 'communication', 'photos_videos', 'location_sharing'
  granted BOOLEAN NOT NULL DEFAULT false,
  granted_at TIMESTAMP WITH TIME ZONE,
  revoked_at TIMESTAMP WITH TIME ZONE,  -- Added for PATCH method revocation tracking
  expires_at TIMESTAMP WITH TIME ZONE,
  ip_address INET,
  user_agent TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create safety_incidents table for tracking and managing safety concerns
CREATE TABLE IF NOT EXISTS safety_incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id UUID REFERENCES child_profiles(id) ON DELETE CASCADE,
  reporter_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  incident_type VARCHAR(50) NOT NULL,  -- 'inappropriate_content', 'unsafe_interaction', 'technical_issue', 'privacy_concern', 'other'
  severity VARCHAR(20) NOT NULL DEFAULT 'medium',  -- 'low', 'medium', 'high', 'critical'
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',  -- 'pending', 'investigating', 'resolved', 'closed'
  priority VARCHAR(20) NOT NULL DEFAULT 'normal',  -- 'low', 'normal', 'high', 'urgent'
  assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  resolved_at TIMESTAMP WITH TIME ZONE,
  metadata JSONB DEFAULT '{}',  -- Store additional context, screenshots, logs, etc.
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create indexes for parental_consent table
CREATE INDEX IF NOT EXISTS idx_parental_consent_child_id ON parental_consent(child_id);
CREATE INDEX IF NOT EXISTS idx_parental_consent_consent_type ON parental_consent(consent_type);
CREATE INDEX IF NOT EXISTS idx_parental_consent_granted ON parental_consent(granted);
CREATE INDEX IF NOT EXISTS idx_parental_consent_family_id ON parental_consent(family_id);
CREATE INDEX IF NOT EXISTS idx_parental_consent_expires_at ON parental_consent(expires_at);
CREATE INDEX IF NOT EXISTS idx_parental_consent_revoked_at ON parental_consent(revoked_at);

-- Create indexes for safety_incidents table
CREATE INDEX IF NOT EXISTS idx_safety_incidents_child_id ON safety_incidents(child_id);
CREATE INDEX IF NOT EXISTS idx_safety_incidents_family_id ON safety_incidents(family_id);
CREATE INDEX IF NOT EXISTS idx_safety_incidents_status ON safety_incidents(status);
CREATE INDEX IF NOT EXISTS idx_safety_incidents_severity ON safety_incidents(severity);
CREATE INDEX IF NOT EXISTS idx_safety_incidents_incident_type ON safety_incidents(incident_type);
CREATE INDEX IF NOT EXISTS idx_safety_incidents_reviewed_at ON safety_incidents(reviewed_at);
CREATE INDEX IF NOT EXISTS idx_safety_incidents_reviewed_at_null ON safety_incidents(reviewed_at) WHERE reviewed_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_safety_incidents_assigned_to ON safety_incidents(assigned_to);
CREATE INDEX IF NOT EXISTS idx_safety_incidents_created_at ON safety_incidents(created_at);

-- Add comment documentation
COMMENT ON TABLE parental_consent IS 'Stores parental consent records for COPPA compliance and data protection';
COMMENT ON TABLE safety_incidents IS 'Tracks safety incidents, concerns, and their resolution status';
COMMENT ON COLUMN parental_consent.consent_type IS 'Type of consent: data_collection, educational_content, communication, photos_videos, location_sharing';
COMMENT ON COLUMN parental_consent.metadata IS 'Additional consent context and audit trail information';
COMMENT ON COLUMN parental_consent.revoked_at IS 'Timestamp when consent was revoked (for PATCH method tracking)';
COMMENT ON COLUMN safety_incidents.incident_type IS 'Type of incident: inappropriate_content, unsafe_interaction, technical_issue, privacy_concern, other';
COMMENT ON COLUMN safety_incidents.metadata IS 'Additional incident context, screenshots, logs, evidence, etc.';

-- Migration script to add revoked_at column to existing table
ALTER TABLE parental_consent ADD COLUMN IF NOT EXISTS revoked_at TIMESTAMP WITH TIME ZONE;