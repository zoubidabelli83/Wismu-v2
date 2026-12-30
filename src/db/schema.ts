import { relations, sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

// =============================================================================
// EXISTING PHASE 9 CORE TABLES (preserved intact — additive extensions only)
// =============================================================================

// 1. Users & Profiles (synced atomically with Firebase Auth UID via `uid`)
export const users = pgTable(
  'users',
  {
    id: serial('id').primaryKey(),
    publicId: uuid('public_id').defaultRandom().notNull(),
    uid: text('uid').notNull().unique(),
    email: text('email').notNull(),
    fullName: text('full_name').notNull().default(''),
    country: text('country').notNull().default(''),
    preferredLanguage: text('preferred_language').notNull().default('en'),
    professionalRole: text('professional_role').notNull().default(''),
    experienceLevel: text('experience_level').notNull().default('intermediate'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('users_public_id_unique').on(table.publicId),
    index('users_email_idx').on(table.email),
    index('users_professional_role_idx').on(table.professionalRole),
    check(
      'users_preferred_language_check',
      sql`${table.preferredLanguage} IN ('en', 'fr', 'ar')`,
    ),
    check(
      'users_experience_level_check',
      sql`${table.experienceLevel} IN ('beginner', 'intermediate', 'advanced')`,
    ),
  ],
);

// 2. Learning Projects (core owned entity; owner_id references users.id)
export const learningProjects = pgTable(
  'learning_projects',
  {
    id: serial('id').primaryKey(),
    publicId: uuid('public_id').defaultRandom().notNull(),
    ownerId: integer('owner_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    title: text('title').notNull(),
    subject: text('subject').notNull().default(''),
    description: text('description').notNull().default(''),
    targetAudience: text('target_audience').notNull().default(''),
    educationLevel: text('education_level').notNull().default(''),
    learnerCount: integer('learner_count').notNull().default(0),
    deliveryFormat: text('delivery_format').notNull().default('blended'),
    duration: text('duration').notNull().default(''),
    instructionLanguage: text('instruction_language').notNull().default('en'),
    educationalContext: text('educational_context').notNull().default(''),
    prerequisites: text('prerequisites').notNull().default(''),
    availableResources: text('available_resources').notNull().default(''),
    learningConstraints: text('learning_constraints').notNull().default(''),
    status: text('status').notNull().default('draft'),
    progressPercent: integer('progress_percent').notNull().default(0),
    currentStage: text('current_stage').notNull().default('concept'),
    conceptData: jsonb('concept_data').$type<Record<string, unknown>>().default({}),
    needsAnalysisData: jsonb('needs_analysis_data').$type<Record<string, unknown>>().default({}),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('learning_projects_public_id_unique').on(table.publicId),
    index('learning_projects_owner_status_idx').on(table.ownerId, table.status),
    index('learning_projects_owner_updated_idx').on(table.ownerId, table.updatedAt),
    check('learning_projects_learner_count_check', sql`${table.learnerCount} >= 0`),
    check(
      'learning_projects_progress_check',
      sql`${table.progressPercent} BETWEEN 0 AND 100`,
    ),
    check(
      'learning_projects_delivery_format_check',
      sql`${table.deliveryFormat} IN ('face-to-face', 'online', 'blended')`,
    ),
    check(
      'learning_projects_status_check',
      sql`${table.status} IN ('draft', 'active', 'in-review', 'completed', 'archived')`,
    ),
  ],
);

// =============================================================================
// NEW PHASE 10 TABLES (UUID primary keys, FKs, CHECK constraints, indexes)
// =============================================================================

// 3. User Preferences (1-to-1 with users)
export const userPreferences = pgTable(
  'user_preferences',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    language: text('language').notNull().default('en'),
    theme: text('theme').notNull().default('light'),
    guidanceMode: text('guidance_mode').notNull().default('guided'),
    notificationPreferences: jsonb('notification_preferences')
      .$type<Record<string, boolean>>()
      .notNull()
      .default({}),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('user_preferences_user_unique').on(table.userId),
    check('user_preferences_language_check', sql`${table.language} IN ('en', 'fr', 'ar')`),
    check('user_preferences_theme_check', sql`${table.theme} IN ('light', 'dark', 'system')`),
    check(
      'user_preferences_guidance_check',
      sql`${table.guidanceMode} IN ('guided', 'standard', 'expert')`,
    ),
  ],
);

// 4. Needs Analyses (1-to-1 structured needs analysis per project)
export const needsAnalyses = pgTable(
  'needs_analyses',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: integer('project_id')
      .references(() => learningProjects.id, { onDelete: 'cascade' })
      .notNull(),
    ownerId: integer('owner_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    learnerProfile: text('learner_profile').notNull().default(''),
    priorKnowledge: text('prior_knowledge').notNull().default(''),
    learningGaps: text('learning_gaps').notNull().default(''),
    learningContext: text('learning_context').notNull().default(''),
    constraints: text('constraints').notNull().default(''),
    availableResources: text('available_resources').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('needs_analyses_project_unique').on(table.projectId),
    index('needs_analyses_owner_idx').on(table.ownerId),
  ],
);

// 5. Course Modules (normalized top level of structured course design)
export const courseModules = pgTable(
  'course_modules',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: integer('project_id')
      .references(() => learningProjects.id, { onDelete: 'cascade' })
      .notNull(),
    ownerId: integer('owner_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    sequenceOrder: integer('sequence_order').notNull().default(0),
    estimatedDurationMinutes: integer('estimated_duration_minutes').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('course_modules_project_seq_idx').on(table.projectId, table.sequenceOrder),
    index('course_modules_owner_idx').on(table.ownerId),
    check('course_modules_seq_check', sql`${table.sequenceOrder} >= 0`),
    check('course_modules_duration_check', sql`${table.estimatedDurationMinutes} >= 0`),
  ],
);

// 6. Course Sessions (child of course_modules; carries project_id & owner_id for isolation)
export const courseSessions = pgTable(
  'course_sessions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    moduleId: uuid('module_id')
      .references(() => courseModules.id, { onDelete: 'cascade' })
      .notNull(),
    projectId: integer('project_id')
      .references(() => learningProjects.id, { onDelete: 'cascade' })
      .notNull(),
    ownerId: integer('owner_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    learningOutcomes: jsonb('learning_outcomes').$type<string[]>().notNull().default([]),
    durationMinutes: integer('duration_minutes').notNull().default(0),
    sequenceOrder: integer('sequence_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('course_sessions_module_seq_idx').on(table.moduleId, table.sequenceOrder),
    index('course_sessions_project_idx').on(table.projectId),
    index('course_sessions_owner_idx').on(table.ownerId),
    check('course_sessions_duration_check', sql`${table.durationMinutes} >= 0`),
    check('course_sessions_seq_check', sql`${table.sequenceOrder} >= 0`),
  ],
);

// 7. Learning Contents (session-scoped structured instructional content)
export const learningContents = pgTable(
  'learning_contents',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    sessionId: uuid('session_id')
      .references(() => courseSessions.id, { onDelete: 'cascade' })
      .notNull(),
    projectId: integer('project_id')
      .references(() => learningProjects.id, { onDelete: 'cascade' })
      .notNull(),
    ownerId: integer('owner_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    title: text('title').notNull(),
    contentType: text('content_type').notNull().default('explanation'),
    contentBody: text('content_body').notNull().default(''),
    sequenceOrder: integer('sequence_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('learning_contents_session_seq_idx').on(table.sessionId, table.sequenceOrder),
    index('learning_contents_project_idx').on(table.projectId),
    index('learning_contents_owner_idx').on(table.ownerId),
    check('learning_contents_seq_check', sql`${table.sequenceOrder} >= 0`),
    check(
      'learning_contents_type_check',
      sql`${table.contentType} IN ('explanation', 'example', 'case-study', 'summary', 'reading', 'media-script', 'exercise', 'other')`,
    ),
  ],
);

// =============================================================================
// EXISTING PHASE 9 STUDIO TABLES (preserved intact + additive links & indexes)
// =============================================================================

// 8. Course Architecture Items (preserved Phase 9 generic hierarchy)
export const courseArchitectureItems = pgTable(
  'course_architecture_items',
  {
    id: serial('id').primaryKey(),
    projectId: integer('project_id')
      .references(() => learningProjects.id, { onDelete: 'cascade' })
      .notNull(),
    ownerId: integer('owner_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    parentId: integer('parent_id'),
    nodeType: text('node_type').notNull(), // module | unit | session | topic
    title: text('title').notNull(),
    outcome: text('outcome').notNull().default(''),
    durationMinutes: integer('duration_minutes').notNull().default(0),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('course_arch_project_sort_idx').on(table.projectId, table.sortOrder),
    index('course_arch_owner_idx').on(table.ownerId),
  ],
);

// 9. Learning Objectives (extended additively with public_id, session_id, title, description)
export const learningObjectives = pgTable(
  'learning_objectives',
  {
    id: serial('id').primaryKey(),
    publicId: uuid('public_id').defaultRandom().notNull(),
    projectId: integer('project_id')
      .references(() => learningProjects.id, { onDelete: 'cascade' })
      .notNull(),
    ownerId: integer('owner_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    sessionId: uuid('session_id').references(() => courseSessions.id, {
      onDelete: 'set null',
    }),
    title: text('title').notNull().default(''),
    description: text('description').notNull().default(''),
    domain: text('domain').notNull().default('cognitive'), // cognitive | affective | psychomotor
    actionVerb: text('action_verb').notNull(),
    expectedPerformance: text('expected_performance').notNull(),
    conditions: text('conditions').notNull().default(''),
    criteriaForSuccess: text('criteria_for_success').notNull().default(''),
    statement: text('statement').notNull().default(''),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('learning_objectives_public_id_unique').on(table.publicId),
    index('learning_objectives_project_sort_idx').on(table.projectId, table.sortOrder),
    index('learning_objectives_session_idx').on(table.sessionId),
    index('learning_objectives_owner_idx').on(table.ownerId),
    check(
      'learning_objectives_domain_check',
      sql`${table.domain} IN ('cognitive', 'affective', 'psychomotor')`,
    ),
  ],
);

// 10. Instructional Methodologies (1 per project)
export const instructionalMethodologies = pgTable(
  'instructional_methodologies',
  {
    id: serial('id').primaryKey(),
    projectId: integer('project_id')
      .references(() => learningProjects.id, { onDelete: 'cascade' })
      .notNull(),
    ownerId: integer('owner_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    selectedMethods: jsonb('selected_methods').$type<string[]>().notNull().default([]),
    objectiveFocus: text('objective_focus').notNull().default('application'),
    learnerLevel: text('learner_level').notNull().default('intermediate'),
    contentNature: text('content_nature').notNull().default('applied'),
    contextConstraints: text('context_constraints').notNull().default(''),
    rationale: text('rationale').notNull().default(''),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('methodology_project_unique').on(table.projectId),
    index('methodology_owner_idx').on(table.ownerId),
  ],
);

// 11. Learning Content Sections (preserved Phase 9 project-level sections)
export const learningContentSections = pgTable(
  'learning_content_sections',
  {
    id: serial('id').primaryKey(),
    projectId: integer('project_id')
      .references(() => learningProjects.id, { onDelete: 'cascade' })
      .notNull(),
    ownerId: integer('owner_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    heading: text('heading').notNull(),
    explanation: text('explanation').notNull().default(''),
    example: text('example').notNull().default(''),
    keyTakeaway: text('key_takeaway').notNull().default(''),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('content_sections_project_sort_idx').on(table.projectId, table.sortOrder),
    index('content_sections_owner_idx').on(table.ownerId),
  ],
);

// 12. Learning Activities (extended additively with public_id, session_id, resources)
export const learningActivities = pgTable(
  'learning_activities',
  {
    id: serial('id').primaryKey(),
    publicId: uuid('public_id').defaultRandom().notNull(),
    projectId: integer('project_id')
      .references(() => learningProjects.id, { onDelete: 'cascade' })
      .notNull(),
    ownerId: integer('owner_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    sessionId: uuid('session_id').references(() => courseSessions.id, {
      onDelete: 'set null',
    }),
    category: text('category').notNull().default('classroom'),
    title: text('title').notNull(),
    durationMinutes: integer('duration_minutes').notNull().default(0),
    instructions: text('instructions').notNull().default(''),
    facilitationNotes: text('facilitation_notes').notNull().default(''),
    expectedOutput: text('expected_output').notNull().default(''),
    resources: jsonb('resources').$type<string[]>().notNull().default([]),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('learning_activities_public_id_unique').on(table.publicId),
    index('learning_activities_project_sort_idx').on(table.projectId, table.sortOrder),
    index('learning_activities_session_idx').on(table.sessionId),
    index('learning_activities_owner_idx').on(table.ownerId),
    check('learning_activities_duration_check', sql`${table.durationMinutes} >= 0`),
  ],
);

// 13. Assessments (extended additively with public_id, session_id, instructions)
export const assessments = pgTable(
  'assessments',
  {
    id: serial('id').primaryKey(),
    publicId: uuid('public_id').defaultRandom().notNull(),
    projectId: integer('project_id')
      .references(() => learningProjects.id, { onDelete: 'cascade' })
      .notNull(),
    ownerId: integer('owner_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    sessionId: uuid('session_id').references(() => courseSessions.id, {
      onDelete: 'set null',
    }),
    type: text('type').notNull().default('formative'), // diagnostic | formative | summative
    title: text('title').notNull(),
    linkedOutcome: text('linked_outcome').notNull().default(''),
    timing: text('timing').notNull().default(''),
    weightPercent: integer('weight_percent').notNull().default(0),
    instructions: text('instructions').notNull().default(''),
    criteria: text('criteria').notNull().default(''),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('assessments_public_id_unique').on(table.publicId),
    index('assessments_project_sort_idx').on(table.projectId, table.sortOrder),
    index('assessments_session_idx').on(table.sessionId),
    index('assessments_owner_idx').on(table.ownerId),
    check('assessments_weight_check', sql`${table.weightPercent} BETWEEN 0 AND 100`),
    check('assessments_type_check', sql`${table.type} IN ('diagnostic', 'formative', 'summative')`),
  ],
);

// 14. Files Metadata
export const files = pgTable(
  'files',
  {
    id: serial('id').primaryKey(),
    ownerId: integer('owner_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    projectId: integer('project_id').references(() => learningProjects.id, {
      onDelete: 'set null',
    }),
    originalName: text('original_name').notNull(),
    mimeType: text('mime_type').notNull(),
    sizeBytes: integer('size_bytes').notNull().default(0),
    storageKey: text('storage_key').notNull(),
    storageProvider: text('storage_provider').notNull().default('gcs-pending'),
    visibility: text('visibility').notNull().default('private'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('files_owner_created_idx').on(table.ownerId, table.createdAt),
    index('files_project_idx').on(table.projectId),
  ],
);

// 15. Learning Resources (extended additively with public_id, file_path, content, version)
export const learningResources = pgTable(
  'learning_resources',
  {
    id: serial('id').primaryKey(),
    publicId: uuid('public_id').defaultRandom().notNull(),
    projectId: integer('project_id')
      .references(() => learningProjects.id, { onDelete: 'cascade' })
      .notNull(),
    ownerId: integer('owner_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    resourceType: text('resource_type').notNull(),
    title: text('title').notNull(),
    targetAudience: text('target_audience').notNull().default(''),
    language: text('language').notNull().default('en'),
    instructions: text('instructions').notNull().default(''),
    filePath: text('file_path').notNull().default(''),
    content: text('content').notNull().default(''),
    version: integer('version').notNull().default(1),
    status: text('status').notNull().default('draft'),
    fileId: integer('file_id').references(() => files.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('learning_resources_public_id_unique').on(table.publicId),
    index('learning_resources_project_status_idx').on(table.projectId, table.status),
    index('learning_resources_owner_idx').on(table.ownerId),
    check('learning_resources_version_check', sql`${table.version} >= 1`),
  ],
);

// 16. Quality Assurance Reviews (per-category checklist state)
export const qualityReviews = pgTable(
  'quality_reviews',
  {
    id: serial('id').primaryKey(),
    projectId: integer('project_id')
      .references(() => learningProjects.id, { onDelete: 'cascade' })
      .notNull(),
    ownerId: integer('owner_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    categoryKey: text('category_key').notNull(),
    status: text('status').notNull().default('not-reviewed'), // not-reviewed | needs-revision | meets-standard
    evidenceNotes: text('evidence_notes').notNull().default(''),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('quality_project_category_unique').on(table.projectId, table.categoryKey),
    index('quality_reviews_owner_idx').on(table.ownerId),
  ],
);

// 17. Quality Reports (NEW — structured alignment reports over time)
export const qualityReports = pgTable(
  'quality_reports',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: integer('project_id')
      .references(() => learningProjects.id, { onDelete: 'cascade' })
      .notNull(),
    ownerId: integer('owner_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    alignmentScore: integer('alignment_score').notNull().default(0),
    findings: jsonb('findings').$type<Array<Record<string, unknown>>>().notNull().default([]),
    recommendations: jsonb('recommendations')
      .$type<Array<Record<string, unknown>>>()
      .notNull()
      .default([]),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('quality_reports_project_created_idx').on(table.projectId, table.createdAt),
    index('quality_reports_owner_idx').on(table.ownerId),
    check('quality_reports_score_check', sql`${table.alignmentScore} BETWEEN 0 AND 100`),
  ],
);

// 18. Feedback, Reflections & Improvement Actions
export const improvementEntries = pgTable(
  'improvement_entries',
  {
    id: serial('id').primaryKey(),
    projectId: integer('project_id')
      .references(() => learningProjects.id, { onDelete: 'cascade' })
      .notNull(),
    ownerId: integer('owner_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    entryType: text('entry_type').notNull().default('feedback'), // feedback | improvement
    source: text('source').notNull().default('self'),
    title: text('title').notNull(),
    targetArea: text('target_area').notNull().default(''),
    priority: text('priority').notNull().default('medium'),
    status: text('status').notNull().default('planned'),
    observation: text('observation').notNull().default(''),
    reflection: text('reflection').notNull().default(''),
    decision: text('decision').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('improvement_entries_project_status_idx').on(table.projectId, table.status),
    index('improvement_entries_owner_idx').on(table.ownerId),
  ],
);

// 19. AI Request Audit Log (preserved Phase 9 log)
export const aiRequests = pgTable(
  'ai_requests',
  {
    id: serial('id').primaryKey(),
    ownerId: integer('owner_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    projectId: integer('project_id').references(() => learningProjects.id, {
      onDelete: 'set null',
    }),
    studio: text('studio').notNull(),
    promptSummary: text('prompt_summary').notNull().default(''),
    status: text('status').notNull().default('pending'),
    model: text('model').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('ai_requests_owner_created_idx').on(table.ownerId, table.createdAt),
    index('ai_requests_project_idx').on(table.projectId),
  ],
);

// 20. AI Interactions (NEW — UUID-keyed request/response summaries for AI history)
export const aiInteractions = pgTable(
  'ai_interactions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    projectId: integer('project_id').references(() => learningProjects.id, {
      onDelete: 'set null',
    }),
    interactionType: text('interaction_type').notNull(),
    studio: text('studio').notNull().default(''),
    model: text('model').notNull().default(''),
    status: text('status').notNull().default('completed'),
    requestSummary: text('request_summary').notNull().default(''),
    responseSummary: text('response_summary').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('ai_interactions_user_created_idx').on(table.userId, table.createdAt),
    index('ai_interactions_project_created_idx').on(table.projectId, table.createdAt),
    check(
      'ai_interactions_status_check',
      sql`${table.status} IN ('pending', 'completed', 'failed', 'unavailable')`,
    ),
  ],
);

// 21. User Progress (preserved Phase 9 generic progress tracker)
export const userProgress = pgTable(
  'user_progress',
  {
    id: serial('id').primaryKey(),
    ownerId: integer('owner_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    projectId: integer('project_id').references(() => learningProjects.id, {
      onDelete: 'cascade',
    }),
    domain: text('domain').notNull(), // project-stage | presence-module
    itemKey: text('item_key').notNull(),
    completedStages: jsonb('completed_stages').$type<string[]>().notNull().default([]),
    checklistState: jsonb('checklist_state').$type<Record<string, boolean>>().notNull().default({}),
    practiceNotes: text('practice_notes').notNull().default(''),
    feedbackNote: text('feedback_note').notNull().default(''),
    improvementGoal: text('improvement_goal').notNull().default(''),
    percentComplete: integer('percent_complete').notNull().default(0),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('progress_owner_domain_key_unique').on(table.ownerId, table.domain, table.itemKey),
    index('user_progress_project_idx').on(table.projectId),
  ],
);

// 22. Version History Snapshots (preserved Phase 9 table)
export const versionHistory = pgTable(
  'version_history',
  {
    id: serial('id').primaryKey(),
    projectId: integer('project_id')
      .references(() => learningProjects.id, { onDelete: 'cascade' })
      .notNull(),
    ownerId: integer('owner_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    versionNumber: integer('version_number').notNull(),
    label: text('label').notNull().default(''),
    snapshot: jsonb('snapshot').$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('version_history_project_version_unique').on(table.projectId, table.versionNumber),
    index('version_history_owner_idx').on(table.ownerId),
  ],
);

// 23. Project Versions (NEW — UUID-keyed structured versioning with change_description)
export const projectVersions = pgTable(
  'project_versions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: integer('project_id')
      .references(() => learningProjects.id, { onDelete: 'cascade' })
      .notNull(),
    ownerId: integer('owner_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    versionNumber: integer('version_number').notNull(),
    snapshot: jsonb('snapshot').$type<Record<string, unknown>>().notNull().default({}),
    changeDescription: text('change_description').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('project_versions_project_number_unique').on(table.projectId, table.versionNumber),
    index('project_versions_project_created_idx').on(table.projectId, table.createdAt),
    index('project_versions_owner_idx').on(table.ownerId),
    check('project_versions_number_check', sql`${table.versionNumber} >= 1`),
  ],
);

// 24. WISMU PRESENCE Modules Catalog (NEW — UUID-keyed normalized catalog)
export const presenceModules = pgTable(
  'presence_modules',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    moduleKey: text('module_key').notNull(),
    pathway: text('pathway').notNull(),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    learningObjectives: jsonb('learning_objectives').$type<string[]>().notNull().default([]),
    sequenceOrder: integer('sequence_order').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('presence_modules_key_unique').on(table.moduleKey),
    uniqueIndex('presence_modules_pathway_seq_unique').on(table.pathway, table.sequenceOrder),
    check('presence_modules_pathway_check', sql`${table.pathway} IN ('teaching', 'public-speaking')`),
    check('presence_modules_seq_check', sql`${table.sequenceOrder} >= 1`),
  ],
);

// 25. WISMU PRESENCE User Progress (NEW — UUID-keyed relational progress)
export const presenceProgress = pgTable(
  'presence_progress',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    moduleId: uuid('module_id')
      .references(() => presenceModules.id, { onDelete: 'cascade' })
      .notNull(),
    completionStatus: text('completion_status').notNull().default('not-started'),
    practiceNotes: text('practice_notes').notNull().default(''),
    feedback: text('feedback').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('presence_progress_user_module_unique').on(table.userId, table.moduleId),
    index('presence_progress_user_status_idx').on(table.userId, table.completionStatus),
    check(
      'presence_progress_status_check',
      sql`${table.completionStatus} IN ('not-started', 'in-progress', 'completed')`,
    ),
  ],
);

// =============================================================================
// RELATIONS
// =============================================================================

export const usersRelations = relations(users, ({ one, many }) => ({
  preferences: one(userPreferences, {
    fields: [users.id],
    references: [userPreferences.userId],
  }),
  projects: many(learningProjects),
  files: many(files),
  progress: many(userProgress),
  presenceProgress: many(presenceProgress),
  aiInteractions: many(aiInteractions),
}));

export const learningProjectsRelations = relations(learningProjects, ({ one, many }) => ({
  owner: one(users, {
    fields: [learningProjects.ownerId],
    references: [users.id],
  }),
  needsAnalysis: one(needsAnalyses, {
    fields: [learningProjects.id],
    references: [needsAnalyses.projectId],
  }),
  modules: many(courseModules),
  sessions: many(courseSessions),
  contents: many(learningContents),
  architectureItems: many(courseArchitectureItems),
  objectives: many(learningObjectives),
  contentSections: many(learningContentSections),
  activities: many(learningActivities),
  assessments: many(assessments),
  resources: many(learningResources),
  qualityReviews: many(qualityReviews),
  qualityReports: many(qualityReports),
  improvementEntries: many(improvementEntries),
  versions: many(versionHistory),
  projectVersions: many(projectVersions),
  aiInteractions: many(aiInteractions),
}));

export const courseModulesRelations = relations(courseModules, ({ one, many }) => ({
  project: one(learningProjects, {
    fields: [courseModules.projectId],
    references: [learningProjects.id],
  }),
  sessions: many(courseSessions),
}));

export const courseSessionsRelations = relations(courseSessions, ({ one, many }) => ({
  module: one(courseModules, {
    fields: [courseSessions.moduleId],
    references: [courseModules.id],
  }),
  project: one(learningProjects, {
    fields: [courseSessions.projectId],
    references: [learningProjects.id],
  }),
  contents: many(learningContents),
  objectives: many(learningObjectives),
  activities: many(learningActivities),
  assessments: many(assessments),
}));

export const presenceModulesRelations = relations(presenceModules, ({ many }) => ({
  progress: many(presenceProgress),
}));
