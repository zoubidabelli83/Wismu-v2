-- WISMU Migration 0001: Phase 10 Additive Relational Schema
-- Strictly additive & idempotent:
--   * Zero DROP TABLE / DROP COLUMN / TRUNCATE / RENAME statements.
--   * Preserves all 15 Phase 9 tables and existing data intact.
--   * Adds 10 UUID-keyed relational entities required by Phase 10.
--   * Adds external UUID public_id columns, optional session FKs, CHECK
--     constraints, unique indexes, and foreign-key performance indexes.
-- Note: Applied to Cloud SQL via Drizzle ORM (`cloudsql.UpdateSchema` /
--       `drizzle-kit push --config=src/db/drizzle.config.ts`).

-- 1. Additive UUID public_id & indexes on existing core tables
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "public_id" uuid DEFAULT gen_random_uuid() NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "users_public_id_unique" ON "users" ("public_id");
CREATE INDEX IF NOT EXISTS "users_email_idx" ON "users" ("email");
CREATE INDEX IF NOT EXISTS "users_professional_role_idx" ON "users" ("professional_role");

ALTER TABLE "learning_projects" ADD COLUMN IF NOT EXISTS "public_id" uuid DEFAULT gen_random_uuid() NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "learning_projects_public_id_unique" ON "learning_projects" ("public_id");
CREATE INDEX IF NOT EXISTS "learning_projects_owner_status_idx" ON "learning_projects" ("owner_id", "status");
CREATE INDEX IF NOT EXISTS "learning_projects_owner_updated_idx" ON "learning_projects" ("owner_id", "updated_at");

-- 2. New UUID-keyed Phase 10 tables
CREATE TABLE IF NOT EXISTS "user_preferences" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "language" text DEFAULT 'en' NOT NULL CHECK ("language" IN ('en', 'fr', 'ar')),
  "theme" text DEFAULT 'light' NOT NULL CHECK ("theme" IN ('light', 'dark', 'system')),
  "guidance_mode" text DEFAULT 'guided' NOT NULL CHECK ("guidance_mode" IN ('guided', 'standard', 'expert')),
  "notification_preferences" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "user_preferences_user_unique" ON "user_preferences" ("user_id");

CREATE TABLE IF NOT EXISTS "needs_analyses" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "project_id" integer NOT NULL REFERENCES "learning_projects"("id") ON DELETE CASCADE,
  "owner_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "learner_profile" text DEFAULT '' NOT NULL,
  "prior_knowledge" text DEFAULT '' NOT NULL,
  "learning_gaps" text DEFAULT '' NOT NULL,
  "learning_context" text DEFAULT '' NOT NULL,
  "constraints" text DEFAULT '' NOT NULL,
  "available_resources" text DEFAULT '' NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "needs_analyses_project_unique" ON "needs_analyses" ("project_id");
CREATE INDEX IF NOT EXISTS "needs_analyses_owner_idx" ON "needs_analyses" ("owner_id");

CREATE TABLE IF NOT EXISTS "course_modules" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "project_id" integer NOT NULL REFERENCES "learning_projects"("id") ON DELETE CASCADE,
  "owner_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "title" text NOT NULL,
  "description" text DEFAULT '' NOT NULL,
  "sequence_order" integer DEFAULT 0 NOT NULL CHECK ("sequence_order" >= 0),
  "estimated_duration_minutes" integer DEFAULT 0 NOT NULL CHECK ("estimated_duration_minutes" >= 0),
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "course_modules_project_seq_idx" ON "course_modules" ("project_id", "sequence_order");
CREATE INDEX IF NOT EXISTS "course_modules_owner_idx" ON "course_modules" ("owner_id");

CREATE TABLE IF NOT EXISTS "course_sessions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "module_id" uuid NOT NULL REFERENCES "course_modules"("id") ON DELETE CASCADE,
  "project_id" integer NOT NULL REFERENCES "learning_projects"("id") ON DELETE CASCADE,
  "owner_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "title" text NOT NULL,
  "description" text DEFAULT '' NOT NULL,
  "learning_outcomes" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "duration_minutes" integer DEFAULT 0 NOT NULL CHECK ("duration_minutes" >= 0),
  "sequence_order" integer DEFAULT 0 NOT NULL CHECK ("sequence_order" >= 0),
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "course_sessions_module_seq_idx" ON "course_sessions" ("module_id", "sequence_order");
CREATE INDEX IF NOT EXISTS "course_sessions_project_idx" ON "course_sessions" ("project_id");
CREATE INDEX IF NOT EXISTS "course_sessions_owner_idx" ON "course_sessions" ("owner_id");

CREATE TABLE IF NOT EXISTS "learning_contents" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "session_id" uuid NOT NULL REFERENCES "course_sessions"("id") ON DELETE CASCADE,
  "project_id" integer NOT NULL REFERENCES "learning_projects"("id") ON DELETE CASCADE,
  "owner_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "title" text NOT NULL,
  "content_type" text DEFAULT 'explanation' NOT NULL CHECK ("content_type" IN ('explanation', 'example', 'case-study', 'summary', 'reading', 'media-script', 'exercise', 'other')),
  "content_body" text DEFAULT '' NOT NULL,
  "sequence_order" integer DEFAULT 0 NOT NULL CHECK ("sequence_order" >= 0),
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "learning_contents_session_seq_idx" ON "learning_contents" ("session_id", "sequence_order");
CREATE INDEX IF NOT EXISTS "learning_contents_project_idx" ON "learning_contents" ("project_id");
CREATE INDEX IF NOT EXISTS "learning_contents_owner_idx" ON "learning_contents" ("owner_id");

-- 3. Additive extensions on overlapping Phase 9 studio tables
ALTER TABLE "learning_objectives" ADD COLUMN IF NOT EXISTS "public_id" uuid DEFAULT gen_random_uuid() NOT NULL;
ALTER TABLE "learning_objectives" ADD COLUMN IF NOT EXISTS "session_id" uuid REFERENCES "course_sessions"("id") ON DELETE SET NULL;
ALTER TABLE "learning_objectives" ADD COLUMN IF NOT EXISTS "title" text DEFAULT '' NOT NULL;
ALTER TABLE "learning_objectives" ADD COLUMN IF NOT EXISTS "description" text DEFAULT '' NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "learning_objectives_public_id_unique" ON "learning_objectives" ("public_id");
CREATE INDEX IF NOT EXISTS "learning_objectives_project_sort_idx" ON "learning_objectives" ("project_id", "sort_order");
CREATE INDEX IF NOT EXISTS "learning_objectives_session_idx" ON "learning_objectives" ("session_id");
CREATE INDEX IF NOT EXISTS "learning_objectives_owner_idx" ON "learning_objectives" ("owner_id");

ALTER TABLE "learning_activities" ADD COLUMN IF NOT EXISTS "public_id" uuid DEFAULT gen_random_uuid() NOT NULL;
ALTER TABLE "learning_activities" ADD COLUMN IF NOT EXISTS "session_id" uuid REFERENCES "course_sessions"("id") ON DELETE SET NULL;
ALTER TABLE "learning_activities" ADD COLUMN IF NOT EXISTS "resources" jsonb DEFAULT '[]'::jsonb NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "learning_activities_public_id_unique" ON "learning_activities" ("public_id");
CREATE INDEX IF NOT EXISTS "learning_activities_project_sort_idx" ON "learning_activities" ("project_id", "sort_order");
CREATE INDEX IF NOT EXISTS "learning_activities_session_idx" ON "learning_activities" ("session_id");
CREATE INDEX IF NOT EXISTS "learning_activities_owner_idx" ON "learning_activities" ("owner_id");

ALTER TABLE "assessments" ADD COLUMN IF NOT EXISTS "public_id" uuid DEFAULT gen_random_uuid() NOT NULL;
ALTER TABLE "assessments" ADD COLUMN IF NOT EXISTS "session_id" uuid REFERENCES "course_sessions"("id") ON DELETE SET NULL;
ALTER TABLE "assessments" ADD COLUMN IF NOT EXISTS "instructions" text DEFAULT '' NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "assessments_public_id_unique" ON "assessments" ("public_id");
CREATE INDEX IF NOT EXISTS "assessments_project_sort_idx" ON "assessments" ("project_id", "sort_order");
CREATE INDEX IF NOT EXISTS "assessments_session_idx" ON "assessments" ("session_id");
CREATE INDEX IF NOT EXISTS "assessments_owner_idx" ON "assessments" ("owner_id");

ALTER TABLE "learning_resources" ADD COLUMN IF NOT EXISTS "public_id" uuid DEFAULT gen_random_uuid() NOT NULL;
ALTER TABLE "learning_resources" ADD COLUMN IF NOT EXISTS "file_path" text DEFAULT '' NOT NULL;
ALTER TABLE "learning_resources" ADD COLUMN IF NOT EXISTS "content" text DEFAULT '' NOT NULL;
ALTER TABLE "learning_resources" ADD COLUMN IF NOT EXISTS "version" integer DEFAULT 1 NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "learning_resources_public_id_unique" ON "learning_resources" ("public_id");
CREATE INDEX IF NOT EXISTS "learning_resources_project_status_idx" ON "learning_resources" ("project_id", "status");
CREATE INDEX IF NOT EXISTS "learning_resources_owner_idx" ON "learning_resources" ("owner_id");

-- 4. Remaining new UUID-keyed Phase 10 tables
CREATE TABLE IF NOT EXISTS "quality_reports" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "project_id" integer NOT NULL REFERENCES "learning_projects"("id") ON DELETE CASCADE,
  "owner_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "alignment_score" integer DEFAULT 0 NOT NULL CHECK ("alignment_score" BETWEEN 0 AND 100),
  "findings" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "recommendations" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "quality_reports_project_created_idx" ON "quality_reports" ("project_id", "created_at");
CREATE INDEX IF NOT EXISTS "quality_reports_owner_idx" ON "quality_reports" ("owner_id");

CREATE TABLE IF NOT EXISTS "project_versions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "project_id" integer NOT NULL REFERENCES "learning_projects"("id") ON DELETE CASCADE,
  "owner_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "version_number" integer NOT NULL CHECK ("version_number" >= 1),
  "snapshot" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "change_description" text DEFAULT '' NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "project_versions_project_number_unique" ON "project_versions" ("project_id", "version_number");
CREATE INDEX IF NOT EXISTS "project_versions_project_created_idx" ON "project_versions" ("project_id", "created_at");
CREATE INDEX IF NOT EXISTS "project_versions_owner_idx" ON "project_versions" ("owner_id");

CREATE TABLE IF NOT EXISTS "ai_interactions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "project_id" integer REFERENCES "learning_projects"("id") ON DELETE SET NULL,
  "interaction_type" text NOT NULL,
  "studio" text DEFAULT '' NOT NULL,
  "model" text DEFAULT '' NOT NULL,
  "status" text DEFAULT 'completed' NOT NULL CHECK ("status" IN ('pending', 'completed', 'failed', 'unavailable')),
  "request_summary" text DEFAULT '' NOT NULL,
  "response_summary" text DEFAULT '' NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "ai_interactions_user_created_idx" ON "ai_interactions" ("user_id", "created_at");
CREATE INDEX IF NOT EXISTS "ai_interactions_project_created_idx" ON "ai_interactions" ("project_id", "created_at");

CREATE TABLE IF NOT EXISTS "presence_modules" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "module_key" text NOT NULL,
  "pathway" text NOT NULL CHECK ("pathway" IN ('teaching', 'public-speaking')),
  "title" text NOT NULL,
  "description" text DEFAULT '' NOT NULL,
  "learning_objectives" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "sequence_order" integer NOT NULL CHECK ("sequence_order" >= 1),
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "presence_modules_key_unique" ON "presence_modules" ("module_key");
CREATE UNIQUE INDEX IF NOT EXISTS "presence_modules_pathway_seq_unique" ON "presence_modules" ("pathway", "sequence_order");

CREATE TABLE IF NOT EXISTS "presence_progress" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "module_id" uuid NOT NULL REFERENCES "presence_modules"("id") ON DELETE CASCADE,
  "completion_status" text DEFAULT 'not-started' NOT NULL CHECK ("completion_status" IN ('not-started', 'in-progress', 'completed')),
  "practice_notes" text DEFAULT '' NOT NULL,
  "feedback" text DEFAULT '' NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "presence_progress_user_module_unique" ON "presence_progress" ("user_id", "module_id");
CREATE INDEX IF NOT EXISTS "presence_progress_user_status_idx" ON "presence_progress" ("user_id", "completion_status");

-- 5. Foreign-key indexes on remaining Phase 9 tables
CREATE INDEX IF NOT EXISTS "course_arch_project_sort_idx" ON "course_architecture_items" ("project_id", "sort_order");
CREATE INDEX IF NOT EXISTS "course_arch_owner_idx" ON "course_architecture_items" ("owner_id");
CREATE INDEX IF NOT EXISTS "methodology_owner_idx" ON "instructional_methodologies" ("owner_id");
CREATE INDEX IF NOT EXISTS "content_sections_project_sort_idx" ON "learning_content_sections" ("project_id", "sort_order");
CREATE INDEX IF NOT EXISTS "content_sections_owner_idx" ON "learning_content_sections" ("owner_id");
CREATE INDEX IF NOT EXISTS "files_owner_created_idx" ON "files" ("owner_id", "created_at");
CREATE INDEX IF NOT EXISTS "files_project_idx" ON "files" ("project_id");
CREATE INDEX IF NOT EXISTS "quality_reviews_owner_idx" ON "quality_reviews" ("owner_id");
CREATE INDEX IF NOT EXISTS "improvement_entries_project_status_idx" ON "improvement_entries" ("project_id", "status");
CREATE INDEX IF NOT EXISTS "improvement_entries_owner_idx" ON "improvement_entries" ("owner_id");
CREATE INDEX IF NOT EXISTS "ai_requests_owner_created_idx" ON "ai_requests" ("owner_id", "created_at");
CREATE INDEX IF NOT EXISTS "ai_requests_project_idx" ON "ai_requests" ("project_id");
CREATE INDEX IF NOT EXISTS "user_progress_project_idx" ON "user_progress" ("project_id");
CREATE UNIQUE INDEX IF NOT EXISTS "version_history_project_version_unique" ON "version_history" ("project_id", "version_number");
CREATE INDEX IF NOT EXISTS "version_history_owner_idx" ON "version_history" ("owner_id");
