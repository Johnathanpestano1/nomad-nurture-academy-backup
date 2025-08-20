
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
