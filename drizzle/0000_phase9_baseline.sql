-- WISMU Migration 0000: Phase 9 Baseline (already applied to Cloud SQL)
-- Documents the initial 15 serial-PK tables created in Phase 9:
--   users, learning_projects, course_architecture_items, learning_objectives,
--   instructional_methodologies, learning_content_sections, learning_activities,
--   assessments, files, learning_resources, quality_reviews, improvement_entries,
--   ai_requests, user_progress, version_history.
--
-- Non-destructive marker: this baseline is already applied in Cloud SQL and is
-- preserved intact by migration 0001_phase10_additive_schema.sql.
SELECT 1;
