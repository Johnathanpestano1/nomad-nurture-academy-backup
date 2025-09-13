-- Migration 0003: Fix curriculum data integrity constraints

-- First, add the missing age field to the existing constraint
-- Need to drop old constraint and create comprehensive ones
ALTER TABLE curriculum_weeks DROP CONSTRAINT IF EXISTS curriculum_weeks_age_group_week_number_subject_key;

-- Add comprehensive unique constraint including age field
ALTER TABLE curriculum_weeks ADD CONSTRAINT curriculum_weeks_unique_age_week_subject 
  UNIQUE(age, subject, week_number);

-- Add missing unique constraint for daily activities
ALTER TABLE daily_activities ADD CONSTRAINT daily_activities_unique_week_day 
  UNIQUE(week_id, day_number);

-- Add constraint to ensure day_number is 1-5 (5 activities per week)
ALTER TABLE daily_activities DROP CONSTRAINT IF EXISTS daily_activities_day_number_check;
ALTER TABLE daily_activities ADD CONSTRAINT daily_activities_day_number_check 
  CHECK (day_number BETWEEN 1 AND 5);

-- Create additional indexes for improved query performance with the new constraints
CREATE INDEX IF NOT EXISTS idx_curriculum_age_subject_week ON curriculum_weeks (age, subject, week_number);
CREATE INDEX IF NOT EXISTS idx_activities_week_day_unique ON daily_activities (week_id, day_number);

-- Ensure data integrity for existing records
-- Remove any duplicate weeks (keep the most recent)
DELETE FROM curriculum_weeks 
WHERE id NOT IN (
  SELECT DISTINCT ON (age, subject, week_number) id 
  FROM curriculum_weeks 
  ORDER BY age, subject, week_number, created_at DESC
);

-- Remove any duplicate activities (keep the most recent)  
DELETE FROM daily_activities 
WHERE id NOT IN (
  SELECT DISTINCT ON (week_id, day_number) id 
  FROM daily_activities 
  ORDER BY week_id, day_number, created_at DESC
);