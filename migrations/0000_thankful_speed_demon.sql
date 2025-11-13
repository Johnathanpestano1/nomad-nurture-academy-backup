CREATE TABLE "achievements" (
	"id" varchar PRIMARY KEY NOT NULL,
	"name" varchar,
	"title" varchar NOT NULL,
	"description" text,
	"age_band" varchar NOT NULL,
	"category" varchar NOT NULL,
	"requirements" jsonb,
	"badge_design" jsonb,
	"celebration_message" text,
	"metadata" jsonb,
	"icon_url" varchar,
	"reward_stars" integer DEFAULT 0,
	"badge_url" varchar,
	"criteria" jsonb,
	"xp_reward" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "activities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"age" integer NOT NULL,
	"subject" text NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "activity_completions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"child_id" varchar,
	"activity_id" uuid,
	"completed_at" timestamp DEFAULT now(),
	"evidence" jsonb,
	"parent_reflection" text,
	"child_reflection" text,
	"points" integer DEFAULT 0,
	"badges" jsonb,
	"location" jsonb,
	"is_offline" boolean DEFAULT false,
	"time_spent" integer,
	"engagement_level" text,
	"cultural_connections" jsonb,
	"mode" text
);
--> statement-breakpoint
CREATE TABLE "activity_concepts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"activity_id" uuid,
	"concept_id" uuid,
	"mastery_level" integer
);
--> statement-breakpoint
CREATE TABLE "activity_progress" (
	"id" serial PRIMARY KEY NOT NULL,
	"child_id" varchar NOT NULL,
	"activity_id" varchar NOT NULL,
	"lesson_id" varchar,
	"session_id" varchar,
	"status" varchar(20) DEFAULT 'not_started' NOT NULL,
	"started_at" timestamp,
	"completed_at" timestamp,
	"time_spent" integer DEFAULT 0,
	"attempts" integer DEFAULT 0,
	"score" integer,
	"correct_answers" integer,
	"incorrect_answers" integer,
	"hints_used" integer DEFAULT 0,
	"ai_assistance_requested" integer DEFAULT 0,
	"evidence_data" jsonb,
	"feedback" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "activity_standards" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"activity_id" uuid,
	"standard_id" uuid
);
--> statement-breakpoint
CREATE TABLE "age_grade_mappings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"age" integer NOT NULL,
	"grade_level" varchar NOT NULL,
	"framework" varchar NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ai_interactions" (
	"id" serial PRIMARY KEY NOT NULL,
	"child_id" varchar NOT NULL,
	"lesson_id" varchar,
	"session_id" varchar,
	"interaction_type" varchar(50) NOT NULL,
	"user_message" text,
	"ai_response" text,
	"context" jsonb,
	"effectiveness" varchar(20),
	"helpfulness_rating" integer,
	"timestamp" timestamp DEFAULT now(),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "ai_learning_analysis" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"upload_id" uuid,
	"analysis" jsonb,
	"confidence" numeric,
	"analyzed_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "assessment_attempts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"assessment_id" varchar,
	"child_id" varchar,
	"responses" jsonb,
	"score" integer,
	"passed" boolean,
	"time_spent" integer,
	"started_at" timestamp DEFAULT now(),
	"completed_at" timestamp,
	"feedback" jsonb,
	"metadata" jsonb
);
--> statement-breakpoint
CREATE TABLE "assessments" (
	"id" varchar PRIMARY KEY NOT NULL,
	"title" varchar NOT NULL,
	"description" text,
	"subject" varchar NOT NULL,
	"age_band" varchar NOT NULL,
	"questions" jsonb,
	"passing_score" integer DEFAULT 70,
	"time_limit" integer,
	"instructions" text,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "child_achievements" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid()::text NOT NULL,
	"child_id" varchar,
	"achievement_id" varchar,
	"earned_at" timestamp DEFAULT now(),
	"evidence" jsonb,
	"parent_notes" text,
	"child_reflection" text,
	"location" jsonb,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "child_mastery" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"child_id" varchar,
	"concept_id" uuid,
	"mastery_level" integer DEFAULT 1,
	"last_assessed" timestamp
);
--> statement-breakpoint
CREATE TABLE "child_offline_packs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"child_id" varchar,
	"pack_id" uuid,
	"downloaded_at" timestamp DEFAULT now(),
	"is_available" boolean DEFAULT true
);
--> statement-breakpoint
CREATE TABLE "child_progress" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"child_id" varchar,
	"activity_id" uuid,
	"progress" numeric NOT NULL,
	"completed_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "child_statistics" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"child_id" varchar,
	"subject" text NOT NULL,
	"skill_level" integer DEFAULT 1,
	"total_activities" integer DEFAULT 0,
	"average_score" numeric
);
--> statement-breakpoint
CREATE TABLE "children" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid()::text NOT NULL,
	"parent_id" varchar,
	"name" varchar NOT NULL,
	"birth_date" date,
	"age" integer NOT NULL,
	"gender" varchar,
	"grade_level" varchar,
	"grade" varchar,
	"preferred_curriculum" text,
	"electives" jsonb DEFAULT '[]',
	"learning_preferences" jsonb DEFAULT '{}',
	"interests" jsonb DEFAULT '[]',
	"learning_style" varchar,
	"avatar_url" varchar,
	"home_country" varchar DEFAULT 'US',
	"current_location" jsonb DEFAULT '{"country": "US"}',
	"location_history" jsonb,
	"cultural_interests" jsonb,
	"language_preferences" jsonb,
	"ai_preferences" jsonb DEFAULT '{}',
	"screen_time_limit" integer,
	"wellbeing_settings" jsonb,
	"archived" boolean DEFAULT false,
	"archived_at" timestamp,
	"primary_language" varchar,
	"learning_goals" text,
	"weekly_goal" text,
	"learning_needs" jsonb DEFAULT '{}',
	"family_context" jsonb DEFAULT '{}',
	"assessment_preferences" jsonb DEFAULT '{}',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "concepts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"subject" text NOT NULL,
	"description" text,
	"age_group" varchar NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contact_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"subject" text NOT NULL,
	"message" text NOT NULL,
	"ip_address" text,
	"country" text,
	"country_code" text,
	"flag" text,
	"created_at" timestamp DEFAULT now(),
	"status" text,
	"company_organization" text,
	"role_title" text,
	"inquiry_type" text NOT NULL,
	"contact_preference" text NOT NULL,
	"timeline" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "curriculum_content" (
	"id" serial PRIMARY KEY NOT NULL,
	"age_group" varchar(10) NOT NULL,
	"academic_week" integer NOT NULL,
	"lesson_day" integer NOT NULL,
	"theme" varchar(200) NOT NULL,
	"location_context" varchar(100),
	"curriculum_standard" varchar(10) DEFAULT 'AU',
	"total_duration_minutes" integer DEFAULT 180 NOT NULL,
	"mathematics_content" jsonb NOT NULL,
	"literacy_content" jsonb NOT NULL,
	"science_content" jsonb NOT NULL,
	"social_studies_content" jsonb NOT NULL,
	"creative_arts_content" jsonb NOT NULL,
	"climate_change_content" jsonb NOT NULL,
	"nutrition_health_content" jsonb NOT NULL,
	"financial_literacy_content" jsonb NOT NULL,
	"daily_assessment" jsonb NOT NULL,
	"ai_tutor_prompts" jsonb NOT NULL,
	"voice_instructions" jsonb NOT NULL,
	"parent_notes" text NOT NULL,
	"extension_activities" jsonb,
	"worldschooling_connections" jsonb,
	"required_materials" jsonb,
	"preparation_time" integer DEFAULT 10,
	"safety_considerations" text,
	"content_quality_score" integer DEFAULT 85,
	"educational_alignment_verified" boolean DEFAULT false,
	"cultural_sensitivity_reviewed" boolean DEFAULT false,
	"created_by" varchar(100) DEFAULT 'Enhanced_AI_Generator_v2.0',
	"version" integer DEFAULT 1,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "curriculum_modules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"age_band" varchar NOT NULL,
	"subject" text NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "curriculum_weeks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"module_id" uuid,
	"week_number" integer NOT NULL,
	"title" text NOT NULL,
	"learning_objectives" jsonb
);
--> statement-breakpoint
CREATE TABLE "daily_inspiration" (
	"id" serial PRIMARY KEY NOT NULL,
	"content_date" date NOT NULL,
	"age_group" varchar(10) NOT NULL,
	"affirmation_text" text NOT NULL,
	"affirmation_voice_instruction" text,
	"affirmation_activity" text,
	"affirmation_reflection_prompt" text,
	"quote_text" text NOT NULL,
	"quote_explanation" text NOT NULL,
	"quote_discussion_prompt" text,
	"quote_author" varchar(100),
	"quote_source" varchar(200),
	"cultural_connection" text,
	"location_context" varchar(100),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "daily_activities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"week_id" uuid,
	"day_number" integer NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"materials" jsonb
);
--> statement-breakpoint
CREATE TABLE "destination_activities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"activity_id" uuid,
	"destination" text NOT NULL,
	"local_adaptations" jsonb
);
--> statement-breakpoint
CREATE TABLE "elective_subjects" (
	"id" serial PRIMARY KEY NOT NULL,
	"subject_code" varchar(50) NOT NULL,
	"subject_name" varchar(100) NOT NULL,
	"subject_description" text,
	"subject_icon" varchar(50),
	"subject_color" varchar(20),
	"is_core_elective" boolean DEFAULT false,
	"age_groups" jsonb NOT NULL,
	"prerequisites" jsonb,
	"learning_outcomes" jsonb,
	"assessment_criteria" jsonb,
	"weekly_progression" jsonb,
	"daily_duration_minutes" jsonb,
	"required_materials" jsonb,
	"requires_premium" boolean DEFAULT true,
	"launch_date" date,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "elective_subjects_subject_code_unique" UNIQUE("subject_code")
);
--> statement-breakpoint
CREATE TABLE "enhanced_child_progress" (
	"id" serial PRIMARY KEY NOT NULL,
	"child_id" varchar NOT NULL,
	"curriculum_content_id" integer NOT NULL,
	"started_at" timestamp,
	"completed_at" timestamp,
	"time_spent_minutes" integer DEFAULT 0,
	"mathematics_completed" boolean DEFAULT false,
	"mathematics_score" integer,
	"literacy_completed" boolean DEFAULT false,
	"literacy_score" integer,
	"science_completed" boolean DEFAULT false,
	"science_score" integer,
	"social_studies_completed" boolean DEFAULT false,
	"social_studies_score" integer,
	"creative_arts_completed" boolean DEFAULT false,
	"creative_arts_score" integer,
	"climate_change_completed" boolean DEFAULT false,
	"climate_change_score" integer,
	"nutrition_completed" boolean DEFAULT false,
	"nutrition_score" integer,
	"financial_literacy_completed" boolean DEFAULT false,
	"financial_literacy_score" integer,
	"affirmation_engaged" boolean DEFAULT false,
	"quote_discussed" boolean DEFAULT false,
	"overall_completion_percentage" integer DEFAULT 0,
	"stars_earned" integer DEFAULT 0,
	"ai_tutor_interactions" integer DEFAULT 0,
	"voice_interactions" integer DEFAULT 0,
	"help_requests" integer DEFAULT 0,
	"struggling_subjects" jsonb,
	"mastered_subjects" jsonb,
	"engagement_level" varchar(20) DEFAULT 'medium',
	"parent_notes" text,
	"parent_rating" integer,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "evidence_collection" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"child_id" varchar,
	"activity_id" uuid,
	"evidence_type" varchar NOT NULL,
	"evidence_url" text,
	"description" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "learning_context" (
	"id" serial PRIMARY KEY NOT NULL,
	"child_id" varchar NOT NULL,
	"current_location" jsonb,
	"recent_destinations" jsonb,
	"cultural_interests" jsonb,
	"language_background" jsonb,
	"learning_preferences" jsonb,
	"known_concepts" jsonb,
	"struggling_concepts" jsonb,
	"preferred_learning_style" varchar(50),
	"attention_span" integer,
	"optimal_session_length" integer,
	"best_time_of_day" varchar(20),
	"motivational_factors" jsonb,
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "learning_uploads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"child_id" varchar,
	"filename" text NOT NULL,
	"url" text NOT NULL,
	"processing_status" varchar DEFAULT 'pending',
	"destination" text,
	"activity_number" integer,
	"activity_title" text,
	"description" text,
	"parent_notes" text,
	"uploaded_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "lesson_sessions" (
	"id" varchar PRIMARY KEY NOT NULL,
	"child_id" varchar NOT NULL,
	"lesson_id" varchar NOT NULL,
	"started_at" timestamp DEFAULT now(),
	"completed_at" timestamp,
	"session_state" jsonb NOT NULL,
	"total_time_spent" integer DEFAULT 0,
	"pause_count" integer DEFAULT 0,
	"score" integer,
	"feedback" jsonb,
	"completion_percentage" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "lessons" (
	"id" varchar PRIMARY KEY NOT NULL,
	"title" varchar(200) NOT NULL,
	"subject" varchar(50) NOT NULL,
	"age_group" varchar(10) NOT NULL,
	"grade_level" varchar(20),
	"curriculum_standard" varchar(10),
	"learning_objectives" jsonb NOT NULL,
	"content" jsonb NOT NULL,
	"estimated_duration" integer NOT NULL,
	"difficulty" varchar(20),
	"materials" jsonb,
	"prerequisites" jsonb,
	"voice_enabled" boolean DEFAULT true,
	"ai_tutor_enabled" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "offline_content_packs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"age_group" varchar NOT NULL,
	"download_size" integer,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "offline_learning_packs" (
	"id" serial PRIMARY KEY NOT NULL,
	"pack_name" varchar(200) NOT NULL,
	"age_group" varchar(10) NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date NOT NULL,
	"duration_days" integer DEFAULT 30 NOT NULL,
	"curriculum_standard" varchar(10) DEFAULT 'AU',
	"location_context" varchar(100),
	"includes_electives" boolean DEFAULT true,
	"includes_inspiration" boolean DEFAULT true,
	"lesson_ids" jsonb NOT NULL,
	"total_activities" integer NOT NULL,
	"total_subjects" integer DEFAULT 8,
	"pdf_generated" boolean DEFAULT false,
	"pdf_file_path" text,
	"html_generated" boolean DEFAULT false,
	"html_file_path" text,
	"mobile_generated" boolean DEFAULT false,
	"mobile_file_path" text,
	"download_count" integer DEFAULT 0,
	"last_downloaded" timestamp,
	"generation_status" varchar(50) DEFAULT 'pending',
	"generation_started_at" timestamp,
	"generation_completed_at" timestamp,
	"created_for_child_id" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "performance_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"child_id" varchar,
	"activity_id" uuid,
	"score" numeric,
	"time_spent" integer,
	"completed_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "portfolio_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"child_id" varchar,
	"title" text NOT NULL,
	"description" text,
	"evidence_url" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "progress" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"child_id" varchar,
	"subject" text NOT NULL,
	"skill_level" integer DEFAULT 1,
	"completed_activities" integer DEFAULT 0,
	"total_time_minutes" integer DEFAULT 0,
	"last_active_date" timestamp,
	"streak_days" integer DEFAULT 0,
	"average_engagement" numeric,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "recommendations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"child_id" varchar,
	"activity_id" uuid,
	"reason" text,
	"priority" integer DEFAULT 1,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "screen_free_activities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"activity_id" uuid,
	"materials" jsonb,
	"instructions" text
);
--> statement-breakpoint
CREATE TABLE "standards" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"framework_id" uuid,
	"code" varchar NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"grade_level" varchar
);
--> statement-breakpoint
CREATE TABLE "standards_frameworks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" varchar NOT NULL,
	"name" text NOT NULL,
	"description" text
);
--> statement-breakpoint
CREATE TABLE "support_tickets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ticket_number" text NOT NULL,
	"user_name" text NOT NULL,
	"user_email" text NOT NULL,
	"subject" text NOT NULL,
	"category" text NOT NULL,
	"priority" text NOT NULL,
	"description" text NOT NULL,
	"subscription_tier" text,
	"child_name" text,
	"child_age" integer,
	"contact_preference" text NOT NULL,
	"country" text,
	"country_code" text,
	"flag" text,
	"ip_address" text,
	"ticket_id" text NOT NULL,
	"status" text DEFAULT 'open',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "usage_quotas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar,
	"tier" varchar NOT NULL,
	"quota_limit" integer NOT NULL,
	"current_usage" integer DEFAULT 0,
	"reset_date" timestamp
);
--> statement-breakpoint
CREATE TABLE "user_subscriptions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"stripe_customer_id" varchar,
	"stripe_subscription_id" varchar,
	"plan_id" varchar,
	"tier" varchar DEFAULT 'explorer' NOT NULL,
	"status" varchar DEFAULT 'active' NOT NULL,
	"current_period_start" timestamp,
	"current_period_end" timestamp,
	"cancel_at_period_end" boolean DEFAULT false,
	"trial_end" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" varchar PRIMARY KEY NOT NULL,
	"email" varchar NOT NULL,
	"name" varchar NOT NULL,
	"role" varchar NOT NULL,
	"stripe_customer_id" varchar,
	"family_type" varchar,
	"subscription_status" varchar,
	"billing_info" jsonb,
	"current_location" jsonb,
	"travel_plans" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "worldschooling_activities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"age" integer NOT NULL,
	"subject" text NOT NULL,
	"curriculum" text,
	"standards" jsonb,
	"destination" text,
	"location_adaptations" jsonb,
	"materials" jsonb,
	"step_by_step" jsonb,
	"is_offline_capable" boolean DEFAULT true,
	"screen_free_alternative" jsonb,
	"gamification" jsonb,
	"duration" integer,
	"difficulty" integer,
	"extensions" jsonb,
	"cultural_context" jsonb,
	"local_resources" jsonb,
	"week" integer,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "activity_completions" ADD CONSTRAINT "activity_completions_child_id_children_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."children"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_completions" ADD CONSTRAINT "activity_completions_activity_id_worldschooling_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."worldschooling_activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_concepts" ADD CONSTRAINT "activity_concepts_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_concepts" ADD CONSTRAINT "activity_concepts_concept_id_concepts_id_fk" FOREIGN KEY ("concept_id") REFERENCES "public"."concepts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_progress" ADD CONSTRAINT "activity_progress_child_id_children_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."children"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_progress" ADD CONSTRAINT "activity_progress_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_progress" ADD CONSTRAINT "activity_progress_session_id_lesson_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."lesson_sessions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_standards" ADD CONSTRAINT "activity_standards_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_standards" ADD CONSTRAINT "activity_standards_standard_id_standards_id_fk" FOREIGN KEY ("standard_id") REFERENCES "public"."standards"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_interactions" ADD CONSTRAINT "ai_interactions_child_id_children_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."children"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_interactions" ADD CONSTRAINT "ai_interactions_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_interactions" ADD CONSTRAINT "ai_interactions_session_id_lesson_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."lesson_sessions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_learning_analysis" ADD CONSTRAINT "ai_learning_analysis_upload_id_learning_uploads_id_fk" FOREIGN KEY ("upload_id") REFERENCES "public"."learning_uploads"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_attempts" ADD CONSTRAINT "assessment_attempts_assessment_id_assessments_id_fk" FOREIGN KEY ("assessment_id") REFERENCES "public"."assessments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_attempts" ADD CONSTRAINT "assessment_attempts_child_id_children_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."children"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "child_achievements" ADD CONSTRAINT "child_achievements_child_id_children_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."children"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "child_achievements" ADD CONSTRAINT "child_achievements_achievement_id_achievements_id_fk" FOREIGN KEY ("achievement_id") REFERENCES "public"."achievements"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "child_mastery" ADD CONSTRAINT "child_mastery_child_id_children_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."children"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "child_mastery" ADD CONSTRAINT "child_mastery_concept_id_concepts_id_fk" FOREIGN KEY ("concept_id") REFERENCES "public"."concepts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "child_offline_packs" ADD CONSTRAINT "child_offline_packs_child_id_children_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."children"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "child_offline_packs" ADD CONSTRAINT "child_offline_packs_pack_id_offline_content_packs_id_fk" FOREIGN KEY ("pack_id") REFERENCES "public"."offline_content_packs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "child_progress" ADD CONSTRAINT "child_progress_child_id_children_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."children"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "child_statistics" ADD CONSTRAINT "child_statistics_child_id_children_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."children"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "children" ADD CONSTRAINT "children_parent_id_users_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum_weeks" ADD CONSTRAINT "curriculum_weeks_module_id_curriculum_modules_id_fk" FOREIGN KEY ("module_id") REFERENCES "public"."curriculum_modules"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "daily_activities" ADD CONSTRAINT "daily_activities_week_id_curriculum_weeks_id_fk" FOREIGN KEY ("week_id") REFERENCES "public"."curriculum_weeks"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "destination_activities" ADD CONSTRAINT "destination_activities_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enhanced_child_progress" ADD CONSTRAINT "enhanced_child_progress_child_id_children_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."children"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enhanced_child_progress" ADD CONSTRAINT "enhanced_child_progress_curriculum_content_id_curriculum_content_id_fk" FOREIGN KEY ("curriculum_content_id") REFERENCES "public"."curriculum_content"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evidence_collection" ADD CONSTRAINT "evidence_collection_child_id_children_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."children"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_context" ADD CONSTRAINT "learning_context_child_id_children_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."children"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_uploads" ADD CONSTRAINT "learning_uploads_child_id_children_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."children"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_sessions" ADD CONSTRAINT "lesson_sessions_child_id_children_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."children"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_sessions" ADD CONSTRAINT "lesson_sessions_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "performance_log" ADD CONSTRAINT "performance_log_child_id_children_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."children"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolio_entries" ADD CONSTRAINT "portfolio_entries_child_id_children_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."children"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "progress" ADD CONSTRAINT "progress_child_id_children_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."children"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recommendations" ADD CONSTRAINT "recommendations_child_id_children_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."children"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "screen_free_activities" ADD CONSTRAINT "screen_free_activities_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "standards" ADD CONSTRAINT "standards_framework_id_standards_frameworks_id_fk" FOREIGN KEY ("framework_id") REFERENCES "public"."standards_frameworks"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "usage_quotas" ADD CONSTRAINT "usage_quotas_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_subscriptions" ADD CONSTRAINT "user_subscriptions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;