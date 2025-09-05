-- Create new migration file: 0002_curriculum_system.sql

-- Core Curriculum Structure Tables
CREATE TABLE curriculum_weeks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  age_group VARCHAR(10) NOT NULL CHECK (age_group IN ('2-4', '5-7', '8-10', '11-12')),
  week_number INTEGER NOT NULL CHECK (week_number BETWEEN 1 AND 52),
  subject VARCHAR(50) NOT NULL,
  theme VARCHAR(200) NOT NULL,
  learning_objectives JSONB NOT NULL DEFAULT '[]',
  country_standards JSONB NOT NULL DEFAULT '{}', -- AU/UK/US standards alignment
  is_offline_ready BOOLEAN DEFAULT TRUE,
  content_pack_size_bytes INTEGER DEFAULT 0,
  pack_priority INTEGER DEFAULT 1, -- 1=critical, 5=optional for download order
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),

  -- Constraints
  UNIQUE(age_group, week_number, subject)
);

-- Create indexes for curriculum_weeks table
CREATE INDEX idx_curriculum_age_subject ON curriculum_weeks (age_group, subject);
CREATE INDEX idx_curriculum_offline ON curriculum_weeks (is_offline_ready, pack_priority);
CREATE INDEX idx_curriculum_week ON curriculum_weeks (age_group, week_number);

-- Daily Activity Details
CREATE TABLE daily_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  week_id UUID REFERENCES curriculum_weeks(id) ON DELETE CASCADE,
  day_number INTEGER NOT NULL CHECK (day_number BETWEEN 1 AND 7),
  activity_title VARCHAR(200) NOT NULL,
  activity_description TEXT NOT NULL,

  -- Activity Structure
  materials_needed JSONB NOT NULL DEFAULT '[]', -- Required supplies
  step_by_step_instructions JSONB NOT NULL DEFAULT '[]',
  learning_objectives JSONB NOT NULL DEFAULT '[]',
  assessment_criteria TEXT,
  success_indicators JSONB NOT NULL DEFAULT '[]',

  -- Logistics
  estimated_time_minutes INTEGER NOT NULL DEFAULT 30,
  difficulty_level INTEGER CHECK (difficulty_level BETWEEN 1 AND 5) DEFAULT 2,
  requires_adult_supervision BOOLEAN DEFAULT FALSE,

  -- Offline & Sync Management  
  offline_pack_id VARCHAR(100), -- Groups activities into downloadable packs
  is_offline_capable BOOLEAN DEFAULT TRUE,
  multimedia_assets JSONB DEFAULT '[]', -- Audio files, images for offline

  -- Gamification
  completion_points INTEGER DEFAULT 10,
  bonus_challenges JSONB DEFAULT '[]',

  -- Travel & Location
  location_types JSONB DEFAULT '[]', -- indoor, outdoor, hotel, transport
  cultural_adaptations JSONB DEFAULT '{}', -- Location-specific variations

  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for daily_activities table
CREATE INDEX idx_activities_week_day ON daily_activities (week_id, day_number);
CREATE INDEX idx_activities_offline_pack ON daily_activities (offline_pack_id);
CREATE INDEX idx_activities_difficulty ON daily_activities (difficulty_level);
CREATE INDEX idx_activities_time ON daily_activities (estimated_time_minutes);

-- Child Progress & Activity Tracking
CREATE TABLE child_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID REFERENCES users(id) ON DELETE CASCADE, -- Updated to reference users table
  activity_id UUID REFERENCES daily_activities(id) ON DELETE CASCADE,

  -- Completion Details
  started_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP,
  completion_status VARCHAR(20) DEFAULT 'not_started' CHECK (completion_status IN (
    'not_started', 'in_progress', 'completed', 'needs_review', 'skipped'
  )),

  -- Quality & Engagement
  child_rating INTEGER CHECK (child_rating BETWEEN 1 AND 5), -- How much child liked it
  parent_rating INTEGER CHECK (parent_rating BETWEEN 1 AND 5), -- Parent assessment
  time_spent_minutes INTEGER,
  engagement_level VARCHAR(20) CHECK (engagement_level IN ('high', 'medium', 'low')),

  -- Evidence & Documentation
  completion_evidence JSONB DEFAULT '{}', -- Photos, recordings, notes
  child_reflection TEXT, -- What child learned/thought
  parent_notes TEXT,
  challenges_encountered JSONB DEFAULT '[]',

  -- Gamification Results
  points_earned INTEGER DEFAULT 0,
  badges_unlocked JSONB DEFAULT '[]',

  -- Offline Sync Management
  sync_status VARCHAR(20) DEFAULT 'pending' CHECK (sync_status IN ('pending', 'synced', 'conflict')),
  last_sync_attempt TIMESTAMP,
  offline_data JSONB, -- Cached for offline mode

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),

  -- Constraints
  UNIQUE(child_id, activity_id) -- Each child can only complete each activity once
);

-- Create indexes for child_progress table
CREATE INDEX idx_progress_child_status ON child_progress (child_id, completion_status);
CREATE INDEX idx_progress_sync ON child_progress (sync_status, last_sync_attempt);
CREATE INDEX idx_progress_completed ON child_progress (child_id, completed_at DESC);
CREATE INDEX idx_progress_engagement ON child_progress (child_id, engagement_level);
CREATE INDEX idx_progress_offline ON child_progress (child_id, sync_status) WHERE sync_status = 'pending';

-- Enhanced Child Statistics for Analytics
CREATE TABLE child_statistics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE, -- Updated to reference users table

  -- Activity Counts
  total_activities_completed INTEGER DEFAULT 0,
  activities_this_week INTEGER DEFAULT 0,
  activities_this_month INTEGER DEFAULT 0,

  -- Streak Tracking
  current_learning_streak INTEGER DEFAULT 0,
  longest_learning_streak INTEGER DEFAULT 0,
  last_activity_date DATE,
  streak_freeze_days_available INTEGER DEFAULT 3, -- Travel accommodation

  -- Subject Performance
  favorite_subject VARCHAR(50),
  subject_distribution JSONB DEFAULT '{}', -- Track time in each subject
  difficulty_preference INTEGER DEFAULT 2, -- Preferred challenge level

  -- Engagement Metrics
  average_session_time_minutes INTEGER DEFAULT 30,
  preferred_time_of_day VARCHAR(20), -- morning/afternoon/evening
  completion_rate_percentage INTEGER DEFAULT 0,

  -- Gamification Stats
  total_points_earned INTEGER DEFAULT 0,
  current_level INTEGER DEFAULT 1,
  badges_earned INTEGER DEFAULT 0,
  achievements_unlocked JSONB DEFAULT '[]',

  -- Learning Analytics
  learning_velocity_score DECIMAL(3,2) DEFAULT 0, -- Rate of skill acquisition
  engagement_trend VARCHAR(20) DEFAULT 'stable', -- improving/stable/declining
  areas_of_strength JSONB DEFAULT '[]',
  areas_needing_support JSONB DEFAULT '[]',

  -- Family Context
  family_involvement_level VARCHAR(20) DEFAULT 'medium',
  parent_satisfaction_rating DECIMAL(3,2),

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for child_statistics table
CREATE INDEX idx_stats_child ON child_statistics (child_id);
CREATE INDEX idx_stats_streak ON child_statistics (current_learning_streak DESC);
CREATE INDEX idx_stats_engagement ON child_statistics (completion_rate_percentage DESC);
CREATE INDEX idx_stats_level ON child_statistics (current_level DESC);

-- Offline Pack Management
CREATE TABLE offline_content_packs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pack_id VARCHAR(100) UNIQUE NOT NULL, -- e.g., "math-5-7-week1-5" 

  -- Pack Description
  pack_name VARCHAR(200) NOT NULL,
  age_group VARCHAR(10) NOT NULL,
  subject_focus VARCHAR(50),
  week_range VARCHAR(20), -- "1-4", "5-8", etc.

  -- Content Details
  total_activities INTEGER NOT NULL,
  estimated_size_mb INTEGER NOT NULL,
  download_priority INTEGER DEFAULT 3, -- 1=critical, 5=optional

  -- Requirements & Compatibility
  requires_internet_activities INTEGER DEFAULT 0,
  offline_percentage INTEGER DEFAULT 100,
  device_requirements JSONB DEFAULT '{}',

  -- Content Manifest
  included_activities JSONB NOT NULL, -- Array of activity IDs
  multimedia_files JSONB DEFAULT '[]', -- Audio, images, videos
  dependency_packs JSONB DEFAULT '[]', -- Other packs needed first

  -- Status & Analytics
  download_count INTEGER DEFAULT 0,
  average_completion_rate DECIMAL(3,2) DEFAULT 0,
  parent_rating DECIMAL(3,2),

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for offline_content_packs table
CREATE INDEX idx_packs_age_subject ON offline_content_packs (age_group, subject_focus);
CREATE INDEX idx_packs_priority ON offline_content_packs (download_priority, estimated_size_mb);
CREATE INDEX idx_packs_offline ON offline_content_packs (offline_percentage DESC);

-- Track Downloaded Packs Per Child
CREATE TABLE child_offline_packs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID REFERENCES users(id) ON DELETE CASCADE, -- Updated to reference users table
  pack_id UUID REFERENCES offline_content_packs(id) ON DELETE CASCADE,

  -- Download Status
  download_status VARCHAR(20) DEFAULT 'available' CHECK (download_status IN (
    'available', 'downloading', 'downloaded', 'expired', 'error'
  )),
  downloaded_at TIMESTAMP,
  last_used_at TIMESTAMP,
  expires_at TIMESTAMP, -- For space management

  -- Usage Analytics
  activities_completed_from_pack INTEGER DEFAULT 0,
  total_time_spent_minutes INTEGER DEFAULT 0,
  offline_usage_percentage INTEGER DEFAULT 0,

  -- Storage Management
  local_storage_path TEXT,
  actual_size_mb INTEGER,

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),

  UNIQUE(child_id, pack_id)
);

-- Create indexes for child_offline_packs table
CREATE INDEX idx_child_packs_status ON child_offline_packs (child_id, download_status);
CREATE INDEX idx_child_packs_usage ON child_offline_packs (child_id, last_used_at DESC);
