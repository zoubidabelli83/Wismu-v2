var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/db/schema.ts
var schema_exports = {};
__export(schema_exports, {
  aiInteractions: () => aiInteractions,
  aiRequests: () => aiRequests,
  assessments: () => assessments,
  courseArchitectureItems: () => courseArchitectureItems,
  courseModules: () => courseModules,
  courseModulesRelations: () => courseModulesRelations,
  courseSessions: () => courseSessions,
  courseSessionsRelations: () => courseSessionsRelations,
  files: () => files,
  improvementEntries: () => improvementEntries,
  instructionalMethodologies: () => instructionalMethodologies,
  learningActivities: () => learningActivities,
  learningContentSections: () => learningContentSections,
  learningContents: () => learningContents,
  learningObjectives: () => learningObjectives,
  learningProjects: () => learningProjects,
  learningProjectsRelations: () => learningProjectsRelations,
  learningResources: () => learningResources,
  needsAnalyses: () => needsAnalyses,
  presenceModules: () => presenceModules,
  presenceModulesRelations: () => presenceModulesRelations,
  presenceProgress: () => presenceProgress,
  projectVersions: () => projectVersions,
  qualityReports: () => qualityReports,
  qualityReviews: () => qualityReviews,
  userPreferences: () => userPreferences,
  userProgress: () => userProgress,
  users: () => users,
  usersRelations: () => usersRelations,
  versionHistory: () => versionHistory
});
import { relations, sql } from "drizzle-orm";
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
  uuid
} from "drizzle-orm/pg-core";
var users, learningProjects, userPreferences, needsAnalyses, courseModules, courseSessions, learningContents, courseArchitectureItems, learningObjectives, instructionalMethodologies, learningContentSections, learningActivities, assessments, files, learningResources, qualityReviews, qualityReports, improvementEntries, aiRequests, aiInteractions, userProgress, versionHistory, projectVersions, presenceModules, presenceProgress, usersRelations, learningProjectsRelations, courseModulesRelations, courseSessionsRelations, presenceModulesRelations;
var init_schema = __esm({
  "src/db/schema.ts"() {
    users = pgTable(
      "users",
      {
        id: serial("id").primaryKey(),
        publicId: uuid("public_id").defaultRandom().notNull(),
        uid: text("uid").notNull().unique(),
        email: text("email").notNull(),
        fullName: text("full_name").notNull().default(""),
        country: text("country").notNull().default(""),
        preferredLanguage: text("preferred_language").notNull().default("en"),
        professionalRole: text("professional_role").notNull().default(""),
        experienceLevel: text("experience_level").notNull().default("intermediate"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => [
        uniqueIndex("users_public_id_unique").on(table.publicId),
        index("users_email_idx").on(table.email),
        index("users_professional_role_idx").on(table.professionalRole),
        check(
          "users_preferred_language_check",
          sql`${table.preferredLanguage} IN ('en', 'fr', 'ar')`
        ),
        check(
          "users_experience_level_check",
          sql`${table.experienceLevel} IN ('beginner', 'intermediate', 'advanced')`
        )
      ]
    );
    learningProjects = pgTable(
      "learning_projects",
      {
        id: serial("id").primaryKey(),
        publicId: uuid("public_id").defaultRandom().notNull(),
        ownerId: integer("owner_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
        title: text("title").notNull(),
        subject: text("subject").notNull().default(""),
        description: text("description").notNull().default(""),
        targetAudience: text("target_audience").notNull().default(""),
        educationLevel: text("education_level").notNull().default(""),
        learnerCount: integer("learner_count").notNull().default(0),
        deliveryFormat: text("delivery_format").notNull().default("blended"),
        duration: text("duration").notNull().default(""),
        instructionLanguage: text("instruction_language").notNull().default("en"),
        educationalContext: text("educational_context").notNull().default(""),
        prerequisites: text("prerequisites").notNull().default(""),
        availableResources: text("available_resources").notNull().default(""),
        learningConstraints: text("learning_constraints").notNull().default(""),
        status: text("status").notNull().default("draft"),
        progressPercent: integer("progress_percent").notNull().default(0),
        currentStage: text("current_stage").notNull().default("concept"),
        conceptData: jsonb("concept_data").$type().default({}),
        needsAnalysisData: jsonb("needs_analysis_data").$type().default({}),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => [
        uniqueIndex("learning_projects_public_id_unique").on(table.publicId),
        index("learning_projects_owner_status_idx").on(table.ownerId, table.status),
        index("learning_projects_owner_updated_idx").on(table.ownerId, table.updatedAt),
        check("learning_projects_learner_count_check", sql`${table.learnerCount} >= 0`),
        check(
          "learning_projects_progress_check",
          sql`${table.progressPercent} BETWEEN 0 AND 100`
        ),
        check(
          "learning_projects_delivery_format_check",
          sql`${table.deliveryFormat} IN ('face-to-face', 'online', 'blended')`
        ),
        check(
          "learning_projects_status_check",
          sql`${table.status} IN ('draft', 'active', 'in-review', 'completed', 'archived')`
        )
      ]
    );
    userPreferences = pgTable(
      "user_preferences",
      {
        id: uuid("id").defaultRandom().primaryKey(),
        userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
        language: text("language").notNull().default("en"),
        theme: text("theme").notNull().default("light"),
        guidanceMode: text("guidance_mode").notNull().default("guided"),
        notificationPreferences: jsonb("notification_preferences").$type().notNull().default({}),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => [
        uniqueIndex("user_preferences_user_unique").on(table.userId),
        check("user_preferences_language_check", sql`${table.language} IN ('en', 'fr', 'ar')`),
        check("user_preferences_theme_check", sql`${table.theme} IN ('light', 'dark', 'system')`),
        check(
          "user_preferences_guidance_check",
          sql`${table.guidanceMode} IN ('guided', 'standard', 'expert')`
        )
      ]
    );
    needsAnalyses = pgTable(
      "needs_analyses",
      {
        id: uuid("id").defaultRandom().primaryKey(),
        projectId: integer("project_id").references(() => learningProjects.id, { onDelete: "cascade" }).notNull(),
        ownerId: integer("owner_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
        learnerProfile: text("learner_profile").notNull().default(""),
        priorKnowledge: text("prior_knowledge").notNull().default(""),
        learningGaps: text("learning_gaps").notNull().default(""),
        learningContext: text("learning_context").notNull().default(""),
        constraints: text("constraints").notNull().default(""),
        availableResources: text("available_resources").notNull().default(""),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => [
        uniqueIndex("needs_analyses_project_unique").on(table.projectId),
        index("needs_analyses_owner_idx").on(table.ownerId)
      ]
    );
    courseModules = pgTable(
      "course_modules",
      {
        id: uuid("id").defaultRandom().primaryKey(),
        projectId: integer("project_id").references(() => learningProjects.id, { onDelete: "cascade" }).notNull(),
        ownerId: integer("owner_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
        title: text("title").notNull(),
        description: text("description").notNull().default(""),
        sequenceOrder: integer("sequence_order").notNull().default(0),
        estimatedDurationMinutes: integer("estimated_duration_minutes").notNull().default(0),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => [
        index("course_modules_project_seq_idx").on(table.projectId, table.sequenceOrder),
        index("course_modules_owner_idx").on(table.ownerId),
        check("course_modules_seq_check", sql`${table.sequenceOrder} >= 0`),
        check("course_modules_duration_check", sql`${table.estimatedDurationMinutes} >= 0`)
      ]
    );
    courseSessions = pgTable(
      "course_sessions",
      {
        id: uuid("id").defaultRandom().primaryKey(),
        moduleId: uuid("module_id").references(() => courseModules.id, { onDelete: "cascade" }).notNull(),
        projectId: integer("project_id").references(() => learningProjects.id, { onDelete: "cascade" }).notNull(),
        ownerId: integer("owner_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
        title: text("title").notNull(),
        description: text("description").notNull().default(""),
        learningOutcomes: jsonb("learning_outcomes").$type().notNull().default([]),
        durationMinutes: integer("duration_minutes").notNull().default(0),
        sequenceOrder: integer("sequence_order").notNull().default(0),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => [
        index("course_sessions_module_seq_idx").on(table.moduleId, table.sequenceOrder),
        index("course_sessions_project_idx").on(table.projectId),
        index("course_sessions_owner_idx").on(table.ownerId),
        check("course_sessions_duration_check", sql`${table.durationMinutes} >= 0`),
        check("course_sessions_seq_check", sql`${table.sequenceOrder} >= 0`)
      ]
    );
    learningContents = pgTable(
      "learning_contents",
      {
        id: uuid("id").defaultRandom().primaryKey(),
        sessionId: uuid("session_id").references(() => courseSessions.id, { onDelete: "cascade" }).notNull(),
        projectId: integer("project_id").references(() => learningProjects.id, { onDelete: "cascade" }).notNull(),
        ownerId: integer("owner_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
        title: text("title").notNull(),
        contentType: text("content_type").notNull().default("explanation"),
        contentBody: text("content_body").notNull().default(""),
        sequenceOrder: integer("sequence_order").notNull().default(0),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => [
        index("learning_contents_session_seq_idx").on(table.sessionId, table.sequenceOrder),
        index("learning_contents_project_idx").on(table.projectId),
        index("learning_contents_owner_idx").on(table.ownerId),
        check("learning_contents_seq_check", sql`${table.sequenceOrder} >= 0`),
        check(
          "learning_contents_type_check",
          sql`${table.contentType} IN ('explanation', 'example', 'case-study', 'summary', 'reading', 'media-script', 'exercise', 'other')`
        )
      ]
    );
    courseArchitectureItems = pgTable(
      "course_architecture_items",
      {
        id: serial("id").primaryKey(),
        projectId: integer("project_id").references(() => learningProjects.id, { onDelete: "cascade" }).notNull(),
        ownerId: integer("owner_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
        parentId: integer("parent_id"),
        nodeType: text("node_type").notNull(),
        // module | unit | session | topic
        title: text("title").notNull(),
        outcome: text("outcome").notNull().default(""),
        durationMinutes: integer("duration_minutes").notNull().default(0),
        sortOrder: integer("sort_order").notNull().default(0),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => [
        index("course_arch_project_sort_idx").on(table.projectId, table.sortOrder),
        index("course_arch_owner_idx").on(table.ownerId)
      ]
    );
    learningObjectives = pgTable(
      "learning_objectives",
      {
        id: serial("id").primaryKey(),
        publicId: uuid("public_id").defaultRandom().notNull(),
        projectId: integer("project_id").references(() => learningProjects.id, { onDelete: "cascade" }).notNull(),
        ownerId: integer("owner_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
        sessionId: uuid("session_id").references(() => courseSessions.id, {
          onDelete: "set null"
        }),
        title: text("title").notNull().default(""),
        description: text("description").notNull().default(""),
        domain: text("domain").notNull().default("cognitive"),
        // cognitive | affective | psychomotor
        actionVerb: text("action_verb").notNull(),
        expectedPerformance: text("expected_performance").notNull(),
        conditions: text("conditions").notNull().default(""),
        criteriaForSuccess: text("criteria_for_success").notNull().default(""),
        statement: text("statement").notNull().default(""),
        sortOrder: integer("sort_order").notNull().default(0),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => [
        uniqueIndex("learning_objectives_public_id_unique").on(table.publicId),
        index("learning_objectives_project_sort_idx").on(table.projectId, table.sortOrder),
        index("learning_objectives_session_idx").on(table.sessionId),
        index("learning_objectives_owner_idx").on(table.ownerId),
        check(
          "learning_objectives_domain_check",
          sql`${table.domain} IN ('cognitive', 'affective', 'psychomotor')`
        )
      ]
    );
    instructionalMethodologies = pgTable(
      "instructional_methodologies",
      {
        id: serial("id").primaryKey(),
        projectId: integer("project_id").references(() => learningProjects.id, { onDelete: "cascade" }).notNull(),
        ownerId: integer("owner_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
        selectedMethods: jsonb("selected_methods").$type().notNull().default([]),
        objectiveFocus: text("objective_focus").notNull().default("application"),
        learnerLevel: text("learner_level").notNull().default("intermediate"),
        contentNature: text("content_nature").notNull().default("applied"),
        contextConstraints: text("context_constraints").notNull().default(""),
        rationale: text("rationale").notNull().default(""),
        updatedAt: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => [
        uniqueIndex("methodology_project_unique").on(table.projectId),
        index("methodology_owner_idx").on(table.ownerId)
      ]
    );
    learningContentSections = pgTable(
      "learning_content_sections",
      {
        id: serial("id").primaryKey(),
        projectId: integer("project_id").references(() => learningProjects.id, { onDelete: "cascade" }).notNull(),
        ownerId: integer("owner_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
        heading: text("heading").notNull(),
        explanation: text("explanation").notNull().default(""),
        example: text("example").notNull().default(""),
        keyTakeaway: text("key_takeaway").notNull().default(""),
        sortOrder: integer("sort_order").notNull().default(0),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => [
        index("content_sections_project_sort_idx").on(table.projectId, table.sortOrder),
        index("content_sections_owner_idx").on(table.ownerId)
      ]
    );
    learningActivities = pgTable(
      "learning_activities",
      {
        id: serial("id").primaryKey(),
        publicId: uuid("public_id").defaultRandom().notNull(),
        projectId: integer("project_id").references(() => learningProjects.id, { onDelete: "cascade" }).notNull(),
        ownerId: integer("owner_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
        sessionId: uuid("session_id").references(() => courseSessions.id, {
          onDelete: "set null"
        }),
        category: text("category").notNull().default("classroom"),
        title: text("title").notNull(),
        durationMinutes: integer("duration_minutes").notNull().default(0),
        instructions: text("instructions").notNull().default(""),
        facilitationNotes: text("facilitation_notes").notNull().default(""),
        expectedOutput: text("expected_output").notNull().default(""),
        resources: jsonb("resources").$type().notNull().default([]),
        sortOrder: integer("sort_order").notNull().default(0),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => [
        uniqueIndex("learning_activities_public_id_unique").on(table.publicId),
        index("learning_activities_project_sort_idx").on(table.projectId, table.sortOrder),
        index("learning_activities_session_idx").on(table.sessionId),
        index("learning_activities_owner_idx").on(table.ownerId),
        check("learning_activities_duration_check", sql`${table.durationMinutes} >= 0`)
      ]
    );
    assessments = pgTable(
      "assessments",
      {
        id: serial("id").primaryKey(),
        publicId: uuid("public_id").defaultRandom().notNull(),
        projectId: integer("project_id").references(() => learningProjects.id, { onDelete: "cascade" }).notNull(),
        ownerId: integer("owner_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
        sessionId: uuid("session_id").references(() => courseSessions.id, {
          onDelete: "set null"
        }),
        type: text("type").notNull().default("formative"),
        // diagnostic | formative | summative
        title: text("title").notNull(),
        linkedOutcome: text("linked_outcome").notNull().default(""),
        timing: text("timing").notNull().default(""),
        weightPercent: integer("weight_percent").notNull().default(0),
        instructions: text("instructions").notNull().default(""),
        criteria: text("criteria").notNull().default(""),
        sortOrder: integer("sort_order").notNull().default(0),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => [
        uniqueIndex("assessments_public_id_unique").on(table.publicId),
        index("assessments_project_sort_idx").on(table.projectId, table.sortOrder),
        index("assessments_session_idx").on(table.sessionId),
        index("assessments_owner_idx").on(table.ownerId),
        check("assessments_weight_check", sql`${table.weightPercent} BETWEEN 0 AND 100`),
        check("assessments_type_check", sql`${table.type} IN ('diagnostic', 'formative', 'summative')`)
      ]
    );
    files = pgTable(
      "files",
      {
        id: serial("id").primaryKey(),
        ownerId: integer("owner_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
        projectId: integer("project_id").references(() => learningProjects.id, {
          onDelete: "set null"
        }),
        originalName: text("original_name").notNull(),
        mimeType: text("mime_type").notNull(),
        sizeBytes: integer("size_bytes").notNull().default(0),
        storageKey: text("storage_key").notNull(),
        storageProvider: text("storage_provider").notNull().default("gcs-pending"),
        visibility: text("visibility").notNull().default("private"),
        createdAt: timestamp("created_at").defaultNow().notNull()
      },
      (table) => [
        index("files_owner_created_idx").on(table.ownerId, table.createdAt),
        index("files_project_idx").on(table.projectId)
      ]
    );
    learningResources = pgTable(
      "learning_resources",
      {
        id: serial("id").primaryKey(),
        publicId: uuid("public_id").defaultRandom().notNull(),
        projectId: integer("project_id").references(() => learningProjects.id, { onDelete: "cascade" }).notNull(),
        ownerId: integer("owner_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
        resourceType: text("resource_type").notNull(),
        title: text("title").notNull(),
        targetAudience: text("target_audience").notNull().default(""),
        language: text("language").notNull().default("en"),
        instructions: text("instructions").notNull().default(""),
        filePath: text("file_path").notNull().default(""),
        content: text("content").notNull().default(""),
        version: integer("version").notNull().default(1),
        status: text("status").notNull().default("draft"),
        fileId: integer("file_id").references(() => files.id, { onDelete: "set null" }),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => [
        uniqueIndex("learning_resources_public_id_unique").on(table.publicId),
        index("learning_resources_project_status_idx").on(table.projectId, table.status),
        index("learning_resources_owner_idx").on(table.ownerId),
        check("learning_resources_version_check", sql`${table.version} >= 1`)
      ]
    );
    qualityReviews = pgTable(
      "quality_reviews",
      {
        id: serial("id").primaryKey(),
        projectId: integer("project_id").references(() => learningProjects.id, { onDelete: "cascade" }).notNull(),
        ownerId: integer("owner_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
        categoryKey: text("category_key").notNull(),
        status: text("status").notNull().default("not-reviewed"),
        // not-reviewed | needs-revision | meets-standard
        evidenceNotes: text("evidence_notes").notNull().default(""),
        updatedAt: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => [
        uniqueIndex("quality_project_category_unique").on(table.projectId, table.categoryKey),
        index("quality_reviews_owner_idx").on(table.ownerId)
      ]
    );
    qualityReports = pgTable(
      "quality_reports",
      {
        id: uuid("id").defaultRandom().primaryKey(),
        projectId: integer("project_id").references(() => learningProjects.id, { onDelete: "cascade" }).notNull(),
        ownerId: integer("owner_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
        alignmentScore: integer("alignment_score").notNull().default(0),
        findings: jsonb("findings").$type().notNull().default([]),
        recommendations: jsonb("recommendations").$type().notNull().default([]),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => [
        index("quality_reports_project_created_idx").on(table.projectId, table.createdAt),
        index("quality_reports_owner_idx").on(table.ownerId),
        check("quality_reports_score_check", sql`${table.alignmentScore} BETWEEN 0 AND 100`)
      ]
    );
    improvementEntries = pgTable(
      "improvement_entries",
      {
        id: serial("id").primaryKey(),
        projectId: integer("project_id").references(() => learningProjects.id, { onDelete: "cascade" }).notNull(),
        ownerId: integer("owner_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
        entryType: text("entry_type").notNull().default("feedback"),
        // feedback | improvement
        source: text("source").notNull().default("self"),
        title: text("title").notNull(),
        targetArea: text("target_area").notNull().default(""),
        priority: text("priority").notNull().default("medium"),
        status: text("status").notNull().default("planned"),
        observation: text("observation").notNull().default(""),
        reflection: text("reflection").notNull().default(""),
        decision: text("decision").notNull().default(""),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => [
        index("improvement_entries_project_status_idx").on(table.projectId, table.status),
        index("improvement_entries_owner_idx").on(table.ownerId)
      ]
    );
    aiRequests = pgTable(
      "ai_requests",
      {
        id: serial("id").primaryKey(),
        ownerId: integer("owner_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
        projectId: integer("project_id").references(() => learningProjects.id, {
          onDelete: "set null"
        }),
        studio: text("studio").notNull(),
        promptSummary: text("prompt_summary").notNull().default(""),
        status: text("status").notNull().default("pending"),
        model: text("model").notNull().default(""),
        createdAt: timestamp("created_at").defaultNow().notNull()
      },
      (table) => [
        index("ai_requests_owner_created_idx").on(table.ownerId, table.createdAt),
        index("ai_requests_project_idx").on(table.projectId)
      ]
    );
    aiInteractions = pgTable(
      "ai_interactions",
      {
        id: uuid("id").defaultRandom().primaryKey(),
        userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
        projectId: integer("project_id").references(() => learningProjects.id, {
          onDelete: "set null"
        }),
        interactionType: text("interaction_type").notNull(),
        studio: text("studio").notNull().default(""),
        model: text("model").notNull().default(""),
        status: text("status").notNull().default("completed"),
        requestSummary: text("request_summary").notNull().default(""),
        responseSummary: text("response_summary").notNull().default(""),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => [
        index("ai_interactions_user_created_idx").on(table.userId, table.createdAt),
        index("ai_interactions_project_created_idx").on(table.projectId, table.createdAt),
        check(
          "ai_interactions_status_check",
          sql`${table.status} IN ('pending', 'completed', 'failed', 'unavailable')`
        )
      ]
    );
    userProgress = pgTable(
      "user_progress",
      {
        id: serial("id").primaryKey(),
        ownerId: integer("owner_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
        projectId: integer("project_id").references(() => learningProjects.id, {
          onDelete: "cascade"
        }),
        domain: text("domain").notNull(),
        // project-stage | presence-module
        itemKey: text("item_key").notNull(),
        completedStages: jsonb("completed_stages").$type().notNull().default([]),
        checklistState: jsonb("checklist_state").$type().notNull().default({}),
        practiceNotes: text("practice_notes").notNull().default(""),
        feedbackNote: text("feedback_note").notNull().default(""),
        improvementGoal: text("improvement_goal").notNull().default(""),
        percentComplete: integer("percent_complete").notNull().default(0),
        updatedAt: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => [
        uniqueIndex("progress_owner_domain_key_unique").on(table.ownerId, table.domain, table.itemKey),
        index("user_progress_project_idx").on(table.projectId)
      ]
    );
    versionHistory = pgTable(
      "version_history",
      {
        id: serial("id").primaryKey(),
        projectId: integer("project_id").references(() => learningProjects.id, { onDelete: "cascade" }).notNull(),
        ownerId: integer("owner_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
        versionNumber: integer("version_number").notNull(),
        label: text("label").notNull().default(""),
        snapshot: jsonb("snapshot").$type().notNull().default({}),
        createdAt: timestamp("created_at").defaultNow().notNull()
      },
      (table) => [
        uniqueIndex("version_history_project_version_unique").on(table.projectId, table.versionNumber),
        index("version_history_owner_idx").on(table.ownerId)
      ]
    );
    projectVersions = pgTable(
      "project_versions",
      {
        id: uuid("id").defaultRandom().primaryKey(),
        projectId: integer("project_id").references(() => learningProjects.id, { onDelete: "cascade" }).notNull(),
        ownerId: integer("owner_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
        versionNumber: integer("version_number").notNull(),
        snapshot: jsonb("snapshot").$type().notNull().default({}),
        changeDescription: text("change_description").notNull().default(""),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => [
        uniqueIndex("project_versions_project_number_unique").on(table.projectId, table.versionNumber),
        index("project_versions_project_created_idx").on(table.projectId, table.createdAt),
        index("project_versions_owner_idx").on(table.ownerId),
        check("project_versions_number_check", sql`${table.versionNumber} >= 1`)
      ]
    );
    presenceModules = pgTable(
      "presence_modules",
      {
        id: uuid("id").defaultRandom().primaryKey(),
        moduleKey: text("module_key").notNull(),
        pathway: text("pathway").notNull(),
        title: text("title").notNull(),
        description: text("description").notNull().default(""),
        learningObjectives: jsonb("learning_objectives").$type().notNull().default([]),
        sequenceOrder: integer("sequence_order").notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => [
        uniqueIndex("presence_modules_key_unique").on(table.moduleKey),
        uniqueIndex("presence_modules_pathway_seq_unique").on(table.pathway, table.sequenceOrder),
        check("presence_modules_pathway_check", sql`${table.pathway} IN ('teaching', 'public-speaking')`),
        check("presence_modules_seq_check", sql`${table.sequenceOrder} >= 1`)
      ]
    );
    presenceProgress = pgTable(
      "presence_progress",
      {
        id: uuid("id").defaultRandom().primaryKey(),
        userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
        moduleId: uuid("module_id").references(() => presenceModules.id, { onDelete: "cascade" }).notNull(),
        completionStatus: text("completion_status").notNull().default("not-started"),
        practiceNotes: text("practice_notes").notNull().default(""),
        feedback: text("feedback").notNull().default(""),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => [
        uniqueIndex("presence_progress_user_module_unique").on(table.userId, table.moduleId),
        index("presence_progress_user_status_idx").on(table.userId, table.completionStatus),
        check(
          "presence_progress_status_check",
          sql`${table.completionStatus} IN ('not-started', 'in-progress', 'completed')`
        )
      ]
    );
    usersRelations = relations(users, ({ one, many }) => ({
      preferences: one(userPreferences, {
        fields: [users.id],
        references: [userPreferences.userId]
      }),
      projects: many(learningProjects),
      files: many(files),
      progress: many(userProgress),
      presenceProgress: many(presenceProgress),
      aiInteractions: many(aiInteractions)
    }));
    learningProjectsRelations = relations(learningProjects, ({ one, many }) => ({
      owner: one(users, {
        fields: [learningProjects.ownerId],
        references: [users.id]
      }),
      needsAnalysis: one(needsAnalyses, {
        fields: [learningProjects.id],
        references: [needsAnalyses.projectId]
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
      aiInteractions: many(aiInteractions)
    }));
    courseModulesRelations = relations(courseModules, ({ one, many }) => ({
      project: one(learningProjects, {
        fields: [courseModules.projectId],
        references: [learningProjects.id]
      }),
      sessions: many(courseSessions)
    }));
    courseSessionsRelations = relations(courseSessions, ({ one, many }) => ({
      module: one(courseModules, {
        fields: [courseSessions.moduleId],
        references: [courseModules.id]
      }),
      project: one(learningProjects, {
        fields: [courseSessions.projectId],
        references: [learningProjects.id]
      }),
      contents: many(learningContents),
      objectives: many(learningObjectives),
      activities: many(learningActivities),
      assessments: many(assessments)
    }));
    presenceModulesRelations = relations(presenceModules, ({ many }) => ({
      progress: many(presenceProgress)
    }));
  }
});

// src/db/index.ts
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
function createDatabaseConfigError(message) {
  const err = new Error(message);
  err.name = "DatabaseConfigError";
  err.code = "DB_INVALID_CONFIG";
  return err;
}
function getDatabaseConfigIssue() {
  if (!process.env["SQL_HOST"]?.trim()) return "MISSING_HOST";
  if (!process.env["SQL_USER"]?.trim()) return "MISSING_USER";
  if (!process.env["SQL_DB_NAME"]?.trim()) return "MISSING_DB_NAME";
  return null;
}
function isDatabaseConfigured() {
  return getDatabaseConfigIssue() === null;
}
function isUnixSocketHost(host) {
  return Boolean(host && host.trim().startsWith("/"));
}
function parseDatabasePort(raw) {
  if (!raw || !raw.trim()) return DEFAULT_SQL_PORT;
  const trimmed = raw.trim();
  if (!STRICT_POSITIVE_INT_PATTERN.test(trimmed)) {
    throw createDatabaseConfigError("SQL_PORT must be an integer between 1 and 65535.");
  }
  const num = Number(trimmed);
  if (!Number.isInteger(num) || num < 1 || num > 65535) {
    throw createDatabaseConfigError("SQL_PORT must be an integer between 1 and 65535.");
  }
  return num;
}
function parseDatabasePoolMax(raw) {
  if (!raw || !raw.trim()) return DEFAULT_SQL_POOL_MAX;
  const trimmed = raw.trim();
  if (!STRICT_POSITIVE_INT_PATTERN.test(trimmed)) {
    throw createDatabaseConfigError(
      `SQL_POOL_MAX must be an integer between 1 and ${MAX_SQL_POOL_MAX}.`
    );
  }
  const num = Number(trimmed);
  if (!Number.isInteger(num) || num < 1 || num > MAX_SQL_POOL_MAX) {
    throw createDatabaseConfigError(
      `SQL_POOL_MAX must be an integer between 1 and ${MAX_SQL_POOL_MAX}.`
    );
  }
  return num;
}
function normalizeSslCaCertificate(rawCa) {
  if (!rawCa || !rawCa.trim()) return void 0;
  const normalized = rawCa.trim().replace(/\\n/g, "\n");
  if (!normalized.includes("-----BEGIN CERTIFICATE-----") || !normalized.includes("-----END CERTIFICATE-----")) {
    throw createDatabaseConfigError("SQL_SSL_CA must be a valid PEM-encoded certificate.");
  }
  return normalized;
}
function resolveDatabaseSslConfig(host, rawSsl, rawCa) {
  if (isUnixSocketHost(host)) return void 0;
  const mode = (rawSsl ?? "").trim().toLowerCase();
  const hasRawCa = Boolean(rawCa && rawCa.trim());
  if (!mode) {
    if (hasRawCa) {
      throw createDatabaseConfigError("SQL_SSL must be enabled when SQL_SSL_CA is provided.");
    }
    return void 0;
  }
  if (mode === "disable" || mode === "false" || mode === "0") {
    if (hasRawCa) {
      throw createDatabaseConfigError("SQL_SSL_CA cannot be used when SQL_SSL is disabled.");
    }
    return false;
  }
  if (mode === "verify-ca") {
    const ca = normalizeSslCaCertificate(rawCa);
    if (!ca) {
      throw createDatabaseConfigError("SQL_SSL_CA is required when SQL_SSL=verify-ca.");
    }
    return { rejectUnauthorized: true, ca };
  }
  if (mode === "require" || mode === "true" || mode === "1" || mode === "verify-full") {
    const ca = normalizeSslCaCertificate(rawCa);
    return ca ? { rejectUnauthorized: true, ca } : { rejectUnauthorized: true };
  }
  throw createDatabaseConfigError(
    "Invalid SQL_SSL value. Supported values are: require, verify-ca, verify-full, disable."
  );
}
function getDatabasePoolConfig() {
  const host = process.env["SQL_HOST"]?.trim();
  const unixSocket = isUnixSocketHost(host);
  const ssl = resolveDatabaseSslConfig(
    host,
    process.env["SQL_SSL"],
    process.env["SQL_SSL_CA"]
  );
  return {
    host,
    ...!unixSocket ? { port: parseDatabasePort(process.env["SQL_PORT"]) } : {},
    user: process.env["SQL_USER"]?.trim(),
    password: process.env["SQL_PASSWORD"],
    database: process.env["SQL_DB_NAME"]?.trim(),
    ...ssl !== void 0 ? { ssl } : {},
    max: parseDatabasePoolMax(process.env["SQL_POOL_MAX"]),
    connectionTimeoutMillis: 15e3,
    idleTimeoutMillis: 3e4
  };
}
function createDatabaseNotConfiguredError(issue) {
  const err = new Error("Database connection is not configured.");
  err.name = "DatabaseNotConfiguredError";
  err.code = "DB_NOT_CONFIGURED";
  err.configIssue = issue;
  return err;
}
function createRejectedPool(error) {
  const rejectWithError = () => Promise.reject(error);
  return {
    query: rejectWithError,
    connect: rejectWithError,
    end: async () => void 0,
    on: () => void 0
  };
}
function createPool() {
  const issue = getDatabaseConfigIssue();
  if (issue) {
    return createRejectedPool(createDatabaseNotConfiguredError(issue));
  }
  if (!global._postgresPool) {
    let config;
    try {
      config = getDatabasePoolConfig();
    } catch (err) {
      const safeError = err instanceof Error ? err : createDatabaseConfigError("Invalid database connection configuration.");
      return createRejectedPool(safeError);
    }
    global._postgresPool = new Pool(config);
    global._postgresPool.on("error", (err) => {
      console.error(
        JSON.stringify({
          level: "error",
          event: "pg_pool_idle_error",
          errorName: err.name,
          timestamp: (/* @__PURE__ */ new Date()).toISOString()
        })
      );
    });
  }
  return global._postgresPool;
}
var DEFAULT_SQL_PORT, DEFAULT_SQL_POOL_MAX, MAX_SQL_POOL_MAX, STRICT_POSITIVE_INT_PATTERN, pool, db;
var init_db = __esm({
  "src/db/index.ts"() {
    init_schema();
    DEFAULT_SQL_PORT = 5432;
    DEFAULT_SQL_POOL_MAX = 3;
    MAX_SQL_POOL_MAX = 50;
    STRICT_POSITIVE_INT_PATTERN = /^\d+$/;
    pool = createPool();
    db = drizzle(pool, { schema: schema_exports });
  }
});

// server/utils/errors.ts
function badRequest(message, details) {
  return new AppError(400, "BAD_REQUEST", message, { details });
}
function unauthorized(message = "Authentication is required.") {
  return new AppError(401, "UNAUTHORIZED", message);
}
function notFound(message = "The requested resource was not found.") {
  return new AppError(404, "NOT_FOUND", message);
}
function conflict(message) {
  return new AppError(409, "CONFLICT", message);
}
function serviceUnavailable(message, code = "SERVICE_UNAVAILABLE") {
  return new AppError(503, code, message);
}
function internalError(message = "An internal server error occurred.", cause) {
  return new AppError(500, "INTERNAL_ERROR", message, { cause });
}
var AppError;
var init_errors = __esm({
  "server/utils/errors.ts"() {
    AppError = class extends Error {
      constructor(statusCode, code, message, options) {
        super(message, options?.cause !== void 0 ? { cause: options.cause } : void 0);
        this.name = "AppError";
        this.statusCode = statusCode;
        this.code = code;
        this.details = options?.details;
      }
    };
  }
});

// server/utils/logger.ts
function redactValue(value, depth = 0) {
  if (depth > 4 || value === null || value === void 0) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.slice(0, 25).map((item) => redactValue(item, depth + 1));
  }
  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message
    };
  }
  if (typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (REDACTED_KEYS.has(k.toLowerCase())) {
        out[k] = "[REDACTED]";
      } else {
        out[k] = redactValue(v, depth + 1);
      }
    }
    return out;
  }
  return value;
}
function writeLog(level, event, meta) {
  const payload = {
    level,
    service: "wismu-api",
    event,
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    ...meta ? redactValue(meta) : {}
  };
  const line = JSON.stringify(payload);
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
}
var REDACTED_KEYS, logger;
var init_logger = __esm({
  "server/utils/logger.ts"() {
    REDACTED_KEYS = /* @__PURE__ */ new Set([
      "authorization",
      "cookie",
      "set-cookie",
      "password",
      "sql_password",
      "sql_admin_password",
      "gemini_api_key",
      "token",
      "idtoken",
      "secret",
      "apikey",
      "api_key"
    ]);
    logger = {
      debug: (event, meta) => writeLog("debug", event, meta),
      info: (event, meta) => writeLog("info", event, meta),
      warn: (event, meta) => writeLog("warn", event, meta),
      error: (event, meta) => writeLog("error", event, meta)
    };
  }
});

// server/database/client.ts
function isPgSocketError(err, visited = /* @__PURE__ */ new Set()) {
  if (!err || typeof err !== "object" || visited.has(err)) return false;
  visited.add(err);
  const shaped = err;
  if (typeof shaped.code === "string" && SOCKET_ERROR_CODES.has(shaped.code) && (shaped.syscall === "connect" || typeof shaped.path === "string" && shaped.path.includes(".s.PGSQL."))) {
    return true;
  }
  if (Array.isArray(shaped.errors)) {
    if (shaped.errors.some((inner) => isPgSocketError(inner, visited))) return true;
  }
  if (shaped.cause) {
    return isPgSocketError(shaped.cause, visited);
  }
  return false;
}
function collectErrorCodes(err, visited = /* @__PURE__ */ new Set()) {
  if (!err || typeof err !== "object" || visited.has(err)) return [];
  visited.add(err);
  const shaped = err;
  const codes = [];
  if (typeof shaped.code === "string" && shaped.code.length > 0) {
    codes.push(shaped.code);
  }
  if (Array.isArray(shaped.errors)) {
    for (const inner of shaped.errors) {
      codes.push(...collectErrorCodes(inner, visited));
    }
  }
  if (shaped.cause) {
    codes.push(...collectErrorCodes(shaped.cause, visited));
  }
  return codes;
}
function getPgCode(err) {
  return collectErrorCodes(err)[0];
}
function isUnixSocketHost2(host) {
  return Boolean(host && host.trim().startsWith("/"));
}
function classifyDbUnavailableReason(err) {
  const codes = collectErrorCodes(err);
  if (codes.some((code) => DB_NOT_CONFIGURED_CODES.has(code))) {
    return "not_configured";
  }
  if (err && typeof err === "object" && "name" in err && err.name === "DatabaseNotConfiguredError") {
    return "not_configured";
  }
  if (codes.some((code) => DB_INVALID_CONFIG_CODES.has(code))) {
    return "invalid_config";
  }
  if (err && typeof err === "object" && "name" in err && err.name === "DatabaseConfigError") {
    return "invalid_config";
  }
  if (codes.some((code) => DB_AUTH_CODES.has(code))) {
    const host = process.env["SQL_HOST"]?.trim();
    const hasPassword = Boolean(process.env["SQL_PASSWORD"]);
    if (host && !isUnixSocketHost2(host) && !hasPassword) {
      return "missing_tcp_password";
    }
    return "auth_failed";
  }
  if (codes.some((code) => DB_CONNECTION_CODES.has(code)) || isPgSocketError(err)) {
    return "connection_failed";
  }
  return null;
}
function createDatabaseUnavailableError() {
  return new AppError(
    503,
    "DATABASE_UNAVAILABLE",
    "Database service is currently unavailable. Please configure or reconnect PostgreSQL to load and save workspace records."
  );
}
function handleDbError(context, err) {
  if (err instanceof AppError) {
    throw err;
  }
  const pgCode = getPgCode(err);
  const unavailableReason = classifyDbUnavailableReason(err);
  logger.error("database_error", {
    context,
    pgCode,
    unavailableReason: unavailableReason ?? void 0,
    configIssue: getDatabaseConfigIssue() ?? void 0,
    errorName: err instanceof Error ? err.name : typeof err,
    databaseConfigured: isDatabaseConfigured()
  });
  if (pgCode === "23505") {
    throw conflict("A record with these unique values already exists.");
  }
  if (pgCode === "23503") {
    throw new AppError(400, "INVALID_REFERENCE", "A referenced record does not exist.");
  }
  if (pgCode === "23514") {
    throw new AppError(400, "CONSTRAINT_VIOLATION", "One or more values violate data integrity rules.");
  }
  if (pgCode === "22P02") {
    throw new AppError(400, "INVALID_INPUT", "One or more values have an invalid format.");
  }
  if (unavailableReason !== null) {
    throw createDatabaseUnavailableError();
  }
  throw internalError("A database error occurred while processing your request.", err);
}
async function withTransaction(context, fn) {
  try {
    return await db.transaction(async (tx) => fn(tx));
  } catch (err) {
    handleDbError(context, err);
  }
}
var DB_NOT_CONFIGURED_CODES, DB_INVALID_CONFIG_CODES, DB_AUTH_CODES, DB_CONNECTION_CODES, SOCKET_ERROR_CODES;
var init_client = __esm({
  "server/database/client.ts"() {
    init_db();
    init_schema();
    init_errors();
    init_logger();
    DB_NOT_CONFIGURED_CODES = /* @__PURE__ */ new Set(["DB_NOT_CONFIGURED"]);
    DB_INVALID_CONFIG_CODES = /* @__PURE__ */ new Set(["DB_INVALID_CONFIG"]);
    DB_AUTH_CODES = /* @__PURE__ */ new Set(["28P01", "28000"]);
    DB_CONNECTION_CODES = /* @__PURE__ */ new Set([
      "ECONNREFUSED",
      "ENOTFOUND",
      "ECONNRESET",
      "ETIMEDOUT",
      "EHOSTUNREACH",
      "ENETUNREACH",
      "57P01",
      "57P02",
      "57P03",
      "08000",
      "08001",
      "08003",
      "08004",
      "08006",
      "53300"
    ]);
    SOCKET_ERROR_CODES = /* @__PURE__ */ new Set(["ENOENT", "EACCES"]);
  }
});

// server/services/projectService.ts
import { and as and2, asc, count as count2, desc, eq as eq3 } from "drizzle-orm";
async function assertProjectOwner(projectId, ownerId) {
  try {
    const [project] = await db.select().from(schema_exports.learningProjects).where(
      and2(eq3(schema_exports.learningProjects.id, projectId), eq3(schema_exports.learningProjects.ownerId, ownerId))
    ).limit(1);
    if (!project) {
      throw notFound("Learning project not found.");
    }
    return project;
  } catch (err) {
    handleDbError("projectService.assertProjectOwner", err);
  }
}
async function listProjects(ownerId, options) {
  try {
    const whereClause = options.status ? and2(
      eq3(schema_exports.learningProjects.ownerId, ownerId),
      eq3(schema_exports.learningProjects.status, options.status)
    ) : eq3(schema_exports.learningProjects.ownerId, ownerId);
    const [projects, totalRows] = await Promise.all([
      db.select().from(schema_exports.learningProjects).where(whereClause).orderBy(desc(schema_exports.learningProjects.updatedAt)).limit(options.limit).offset(options.offset),
      db.select({ total: count2() }).from(schema_exports.learningProjects).where(whereClause)
    ]);
    return {
      projects,
      total: Number(totalRows[0]?.total ?? 0)
    };
  } catch (err) {
    handleDbError("projectService.listProjects", err);
  }
}
async function getProjectById(projectId, ownerId) {
  return assertProjectOwner(projectId, ownerId);
}
async function getDashboardSummary(ownerId) {
  try {
    const [projects, resourceCountRows] = await Promise.all([
      db.select({ status: schema_exports.learningProjects.status }).from(schema_exports.learningProjects).where(eq3(schema_exports.learningProjects.ownerId, ownerId)),
      db.select({ total: count2() }).from(schema_exports.learningResources).where(eq3(schema_exports.learningResources.ownerId, ownerId))
    ]);
    return {
      totalProjects: projects.length,
      activeProjects: projects.filter((p) => p.status === "active" || p.status === "in-review").length,
      completedProjects: projects.filter((p) => p.status === "completed").length,
      resourcesCreated: Number(resourceCountRows[0]?.total ?? 0)
    };
  } catch (err) {
    handleDbError("projectService.getDashboardSummary", err);
  }
}
async function createProject(ownerId, input) {
  try {
    const [created] = await db.insert(schema_exports.learningProjects).values({
      ownerId,
      title: input.title,
      subject: input.subject ?? "",
      description: input.description ?? "",
      targetAudience: input.targetAudience ?? "",
      educationLevel: input.educationLevel ?? "",
      learnerCount: input.learnerCount ?? 0,
      deliveryFormat: input.deliveryFormat ?? "blended",
      duration: input.duration ?? "",
      instructionLanguage: input.instructionLanguage ?? "en",
      educationalContext: input.educationalContext ?? "",
      prerequisites: input.prerequisites ?? "",
      availableResources: input.availableResources ?? "",
      learningConstraints: input.learningConstraints ?? "",
      status: input.status ?? "draft",
      progressPercent: input.progressPercent ?? 0,
      currentStage: input.currentStage ?? "concept",
      conceptData: input.conceptData ?? {},
      needsAnalysisData: input.needsAnalysisData ?? {}
    }).returning();
    if (!created) {
      throw new Error("Project creation returned no record.");
    }
    return created;
  } catch (err) {
    handleDbError("projectService.createProject", err);
  }
}
async function updateProject(projectId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [updated] = await db.update(schema_exports.learningProjects).set({
      ...input,
      updatedAt: /* @__PURE__ */ new Date()
    }).where(
      and2(eq3(schema_exports.learningProjects.id, projectId), eq3(schema_exports.learningProjects.ownerId, ownerId))
    ).returning();
    if (!updated) {
      throw notFound("Learning project not found.");
    }
    return updated;
  } catch (err) {
    handleDbError("projectService.updateProject", err);
  }
}
async function deleteProject(projectId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const deleted = await db.delete(schema_exports.learningProjects).where(
      and2(eq3(schema_exports.learningProjects.id, projectId), eq3(schema_exports.learningProjects.ownerId, ownerId))
    ).returning({ id: schema_exports.learningProjects.id });
    if (deleted.length === 0) {
      throw notFound("Learning project not found.");
    }
  } catch (err) {
    handleDbError("projectService.deleteProject", err);
  }
}
async function archiveProject(projectId, ownerId) {
  return updateProject(projectId, ownerId, { status: "archived" });
}
async function duplicateProject(projectId, ownerId) {
  const source = await assertProjectOwner(projectId, ownerId);
  return withTransaction("projectService.duplicateProject", async (tx) => {
    const [copied] = await tx.insert(schema_exports.learningProjects).values({
      ownerId,
      title: `${source.title} (Copy)`.slice(0, 200),
      subject: source.subject,
      description: source.description,
      targetAudience: source.targetAudience,
      educationLevel: source.educationLevel,
      learnerCount: source.learnerCount,
      deliveryFormat: source.deliveryFormat,
      duration: source.duration,
      instructionLanguage: source.instructionLanguage,
      educationalContext: source.educationalContext,
      prerequisites: source.prerequisites,
      availableResources: source.availableResources,
      learningConstraints: source.learningConstraints,
      status: "draft",
      progressPercent: source.progressPercent,
      currentStage: source.currentStage,
      conceptData: source.conceptData ?? {},
      needsAnalysisData: source.needsAnalysisData ?? {}
    }).returning();
    if (!copied) throw new Error("Project duplication returned no record.");
    const [sourceNeeds] = await tx.select().from(schema_exports.needsAnalyses).where(
      and2(
        eq3(schema_exports.needsAnalyses.projectId, projectId),
        eq3(schema_exports.needsAnalyses.ownerId, ownerId)
      )
    ).limit(1);
    if (sourceNeeds) {
      await tx.insert(schema_exports.needsAnalyses).values({
        projectId: copied.id,
        ownerId,
        learnerProfile: sourceNeeds.learnerProfile,
        priorKnowledge: sourceNeeds.priorKnowledge,
        learningGaps: sourceNeeds.learningGaps,
        learningContext: sourceNeeds.learningContext,
        constraints: sourceNeeds.constraints,
        availableResources: sourceNeeds.availableResources
      });
    }
    const sourceModules = await tx.select().from(schema_exports.courseModules).where(
      and2(
        eq3(schema_exports.courseModules.projectId, projectId),
        eq3(schema_exports.courseModules.ownerId, ownerId)
      )
    );
    const sessionMap = /* @__PURE__ */ new Map();
    for (const mod of sourceModules) {
      const [newMod] = await tx.insert(schema_exports.courseModules).values({
        projectId: copied.id,
        ownerId,
        title: mod.title,
        description: mod.description,
        sequenceOrder: mod.sequenceOrder,
        estimatedDurationMinutes: mod.estimatedDurationMinutes
      }).returning();
      const sessions = await tx.select().from(schema_exports.courseSessions).where(
        and2(
          eq3(schema_exports.courseSessions.moduleId, mod.id),
          eq3(schema_exports.courseSessions.ownerId, ownerId)
        )
      );
      for (const s of sessions) {
        const [newSess] = await tx.insert(schema_exports.courseSessions).values({
          moduleId: newMod.id,
          projectId: copied.id,
          ownerId,
          title: s.title,
          description: s.description,
          learningOutcomes: s.learningOutcomes,
          durationMinutes: s.durationMinutes,
          sequenceOrder: s.sequenceOrder
        }).returning();
        sessionMap.set(s.id, newSess.id);
        const contents = await tx.select().from(schema_exports.learningContents).where(
          and2(
            eq3(schema_exports.learningContents.sessionId, s.id),
            eq3(schema_exports.learningContents.ownerId, ownerId)
          )
        );
        for (const c of contents) {
          await tx.insert(schema_exports.learningContents).values({
            sessionId: newSess.id,
            projectId: copied.id,
            ownerId,
            title: c.title,
            contentType: c.contentType,
            contentBody: c.contentBody,
            sequenceOrder: c.sequenceOrder
          });
        }
      }
    }
    const objectives = await tx.select().from(schema_exports.learningObjectives).where(
      and2(
        eq3(schema_exports.learningObjectives.projectId, projectId),
        eq3(schema_exports.learningObjectives.ownerId, ownerId)
      )
    );
    for (const obj of objectives) {
      await tx.insert(schema_exports.learningObjectives).values({
        projectId: copied.id,
        ownerId,
        sessionId: obj.sessionId ? sessionMap.get(obj.sessionId) ?? null : null,
        title: obj.title,
        description: obj.description,
        domain: obj.domain,
        actionVerb: obj.actionVerb,
        expectedPerformance: obj.expectedPerformance,
        conditions: obj.conditions,
        criteriaForSuccess: obj.criteriaForSuccess,
        statement: obj.statement,
        sortOrder: obj.sortOrder
      });
    }
    const activities = await tx.select().from(schema_exports.learningActivities).where(
      and2(
        eq3(schema_exports.learningActivities.projectId, projectId),
        eq3(schema_exports.learningActivities.ownerId, ownerId)
      )
    );
    for (const act of activities) {
      await tx.insert(schema_exports.learningActivities).values({
        projectId: copied.id,
        ownerId,
        sessionId: act.sessionId ? sessionMap.get(act.sessionId) ?? null : null,
        category: act.category,
        title: act.title,
        durationMinutes: act.durationMinutes,
        instructions: act.instructions,
        facilitationNotes: act.facilitationNotes,
        expectedOutput: act.expectedOutput,
        resources: act.resources,
        sortOrder: act.sortOrder
      });
    }
    const assessments2 = await tx.select().from(schema_exports.assessments).where(
      and2(eq3(schema_exports.assessments.projectId, projectId), eq3(schema_exports.assessments.ownerId, ownerId))
    );
    for (const a of assessments2) {
      await tx.insert(schema_exports.assessments).values({
        projectId: copied.id,
        ownerId,
        sessionId: a.sessionId ? sessionMap.get(a.sessionId) ?? null : null,
        type: a.type,
        title: a.title,
        linkedOutcome: a.linkedOutcome,
        timing: a.timing,
        weightPercent: a.weightPercent,
        instructions: a.instructions,
        criteria: a.criteria,
        sortOrder: a.sortOrder
      });
    }
    const [sourceMethodology] = await tx.select().from(schema_exports.instructionalMethodologies).where(
      and2(
        eq3(schema_exports.instructionalMethodologies.projectId, projectId),
        eq3(schema_exports.instructionalMethodologies.ownerId, ownerId)
      )
    ).limit(1);
    if (sourceMethodology) {
      await tx.insert(schema_exports.instructionalMethodologies).values({
        projectId: copied.id,
        ownerId,
        selectedMethods: sourceMethodology.selectedMethods,
        objectiveFocus: sourceMethodology.objectiveFocus,
        learnerLevel: sourceMethodology.learnerLevel,
        contentNature: sourceMethodology.contentNature,
        contextConstraints: sourceMethodology.contextConstraints,
        rationale: sourceMethodology.rationale
      });
    }
    const contentSections = await tx.select().from(schema_exports.learningContentSections).where(
      and2(
        eq3(schema_exports.learningContentSections.projectId, projectId),
        eq3(schema_exports.learningContentSections.ownerId, ownerId)
      )
    );
    for (const cs of contentSections) {
      await tx.insert(schema_exports.learningContentSections).values({
        projectId: copied.id,
        ownerId,
        heading: cs.heading,
        explanation: cs.explanation,
        example: cs.example,
        keyTakeaway: cs.keyTakeaway,
        sortOrder: cs.sortOrder
      });
    }
    const resources = await tx.select().from(schema_exports.learningResources).where(
      and2(
        eq3(schema_exports.learningResources.projectId, projectId),
        eq3(schema_exports.learningResources.ownerId, ownerId)
      )
    );
    for (const r of resources) {
      await tx.insert(schema_exports.learningResources).values({
        projectId: copied.id,
        ownerId,
        resourceType: r.resourceType,
        title: r.title,
        targetAudience: r.targetAudience,
        language: r.language,
        instructions: r.instructions,
        filePath: r.filePath,
        content: r.content,
        version: r.version,
        status: "draft",
        fileId: r.fileId
      });
    }
    return copied;
  });
}
async function getProjectWorkspace(projectId, ownerId) {
  const project = await assertProjectOwner(projectId, ownerId);
  try {
    const [
      needsAnalysisRows,
      objectives,
      modules,
      sessions,
      contents,
      contentSections,
      activities,
      assessments2,
      methodologyRows,
      resources,
      qualityReviews2,
      qualityReports2,
      versions
    ] = await Promise.all([
      db.select().from(schema_exports.needsAnalyses).where(
        and2(
          eq3(schema_exports.needsAnalyses.projectId, projectId),
          eq3(schema_exports.needsAnalyses.ownerId, ownerId)
        )
      ).limit(1),
      db.select().from(schema_exports.learningObjectives).where(
        and2(
          eq3(schema_exports.learningObjectives.projectId, projectId),
          eq3(schema_exports.learningObjectives.ownerId, ownerId)
        )
      ).orderBy(asc(schema_exports.learningObjectives.sortOrder), asc(schema_exports.learningObjectives.id)),
      db.select().from(schema_exports.courseModules).where(
        and2(
          eq3(schema_exports.courseModules.projectId, projectId),
          eq3(schema_exports.courseModules.ownerId, ownerId)
        )
      ).orderBy(asc(schema_exports.courseModules.sequenceOrder), asc(schema_exports.courseModules.createdAt)),
      db.select().from(schema_exports.courseSessions).where(
        and2(
          eq3(schema_exports.courseSessions.projectId, projectId),
          eq3(schema_exports.courseSessions.ownerId, ownerId)
        )
      ).orderBy(asc(schema_exports.courseSessions.sequenceOrder), asc(schema_exports.courseSessions.createdAt)),
      db.select().from(schema_exports.learningContents).where(
        and2(
          eq3(schema_exports.learningContents.projectId, projectId),
          eq3(schema_exports.learningContents.ownerId, ownerId)
        )
      ).orderBy(
        asc(schema_exports.learningContents.sequenceOrder),
        asc(schema_exports.learningContents.createdAt)
      ),
      db.select().from(schema_exports.learningContentSections).where(
        and2(
          eq3(schema_exports.learningContentSections.projectId, projectId),
          eq3(schema_exports.learningContentSections.ownerId, ownerId)
        )
      ).orderBy(
        asc(schema_exports.learningContentSections.sortOrder),
        asc(schema_exports.learningContentSections.id)
      ),
      db.select().from(schema_exports.learningActivities).where(
        and2(
          eq3(schema_exports.learningActivities.projectId, projectId),
          eq3(schema_exports.learningActivities.ownerId, ownerId)
        )
      ).orderBy(asc(schema_exports.learningActivities.sortOrder), asc(schema_exports.learningActivities.id)),
      db.select().from(schema_exports.assessments).where(
        and2(eq3(schema_exports.assessments.projectId, projectId), eq3(schema_exports.assessments.ownerId, ownerId))
      ).orderBy(asc(schema_exports.assessments.sortOrder), asc(schema_exports.assessments.id)),
      db.select().from(schema_exports.instructionalMethodologies).where(
        and2(
          eq3(schema_exports.instructionalMethodologies.projectId, projectId),
          eq3(schema_exports.instructionalMethodologies.ownerId, ownerId)
        )
      ).limit(1),
      db.select().from(schema_exports.learningResources).where(
        and2(
          eq3(schema_exports.learningResources.projectId, projectId),
          eq3(schema_exports.learningResources.ownerId, ownerId)
        )
      ).orderBy(desc(schema_exports.learningResources.updatedAt)),
      db.select().from(schema_exports.qualityReviews).where(
        and2(
          eq3(schema_exports.qualityReviews.projectId, projectId),
          eq3(schema_exports.qualityReviews.ownerId, ownerId)
        )
      ).orderBy(asc(schema_exports.qualityReviews.categoryKey)),
      db.select().from(schema_exports.qualityReports).where(
        and2(
          eq3(schema_exports.qualityReports.projectId, projectId),
          eq3(schema_exports.qualityReports.ownerId, ownerId)
        )
      ).orderBy(desc(schema_exports.qualityReports.createdAt)),
      db.select().from(schema_exports.versionHistory).where(
        and2(
          eq3(schema_exports.versionHistory.projectId, projectId),
          eq3(schema_exports.versionHistory.ownerId, ownerId)
        )
      ).orderBy(desc(schema_exports.versionHistory.versionNumber))
    ]);
    return {
      project,
      needsAnalysis: needsAnalysisRows[0] ?? null,
      objectives,
      modules,
      sessions,
      contents,
      contentSections,
      activities,
      assessments: assessments2,
      methodology: methodologyRows[0] ?? null,
      resources,
      qualityReviews: qualityReviews2,
      qualityReports: qualityReports2,
      versions
    };
  } catch (err) {
    handleDbError("projectService.getProjectWorkspace", err);
  }
}
var init_projectService = __esm({
  "server/services/projectService.ts"() {
    init_client();
    init_errors();
  }
});

// server/services/courseDesignService.ts
import { and as and5, asc as asc2, eq as eq6 } from "drizzle-orm";
import { z as z5 } from "zod";
async function getNeedsAnalysis(projectId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [row] = await db.select().from(schema_exports.needsAnalyses).where(
      and5(
        eq6(schema_exports.needsAnalyses.projectId, projectId),
        eq6(schema_exports.needsAnalyses.ownerId, ownerId)
      )
    ).limit(1);
    return row ?? null;
  } catch (err) {
    handleDbError("courseDesignService.getNeedsAnalysis", err);
  }
}
async function upsertNeedsAnalysis(projectId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [row] = await db.insert(schema_exports.needsAnalyses).values({
      projectId,
      ownerId,
      learnerProfile: input.learnerProfile ?? "",
      priorKnowledge: input.priorKnowledge ?? "",
      learningGaps: input.learningGaps ?? "",
      learningContext: input.learningContext ?? "",
      constraints: input.constraints ?? "",
      availableResources: input.availableResources ?? ""
    }).onConflictDoUpdate({
      target: schema_exports.needsAnalyses.projectId,
      set: {
        ...input.learnerProfile !== void 0 ? { learnerProfile: input.learnerProfile } : {},
        ...input.priorKnowledge !== void 0 ? { priorKnowledge: input.priorKnowledge } : {},
        ...input.learningGaps !== void 0 ? { learningGaps: input.learningGaps } : {},
        ...input.learningContext !== void 0 ? { learningContext: input.learningContext } : {},
        ...input.constraints !== void 0 ? { constraints: input.constraints } : {},
        ...input.availableResources !== void 0 ? { availableResources: input.availableResources } : {},
        updatedAt: /* @__PURE__ */ new Date()
      }
    }).returning();
    if (!row) throw new Error("Needs analysis upsert returned no record.");
    return row;
  } catch (err) {
    handleDbError("courseDesignService.upsertNeedsAnalysis", err);
  }
}
async function assertModuleOwner(projectId, moduleId, ownerId) {
  const [mod] = await db.select().from(schema_exports.courseModules).where(
    and5(
      eq6(schema_exports.courseModules.id, moduleId),
      eq6(schema_exports.courseModules.projectId, projectId),
      eq6(schema_exports.courseModules.ownerId, ownerId)
    )
  ).limit(1);
  if (!mod) throw notFound("Course module not found.");
  return mod;
}
async function assertSessionOwner(projectId, sessionId, ownerId) {
  const [session] = await db.select().from(schema_exports.courseSessions).where(
    and5(
      eq6(schema_exports.courseSessions.id, sessionId),
      eq6(schema_exports.courseSessions.projectId, projectId),
      eq6(schema_exports.courseSessions.ownerId, ownerId)
    )
  ).limit(1);
  if (!session) throw notFound("Course session not found.");
  return session;
}
async function listCourseModules(projectId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    return await db.select().from(schema_exports.courseModules).where(
      and5(
        eq6(schema_exports.courseModules.projectId, projectId),
        eq6(schema_exports.courseModules.ownerId, ownerId)
      )
    ).orderBy(asc2(schema_exports.courseModules.sequenceOrder), asc2(schema_exports.courseModules.createdAt));
  } catch (err) {
    handleDbError("courseDesignService.listCourseModules", err);
  }
}
async function createCourseModule(projectId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [created] = await db.insert(schema_exports.courseModules).values({
      projectId,
      ownerId,
      title: input.title,
      description: input.description ?? "",
      sequenceOrder: input.sequenceOrder ?? 0,
      estimatedDurationMinutes: input.estimatedDurationMinutes ?? 0
    }).returning();
    if (!created) throw new Error("Course module creation returned no record.");
    return created;
  } catch (err) {
    handleDbError("courseDesignService.createCourseModule", err);
  }
}
async function updateCourseModule(projectId, moduleId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [updated] = await db.update(schema_exports.courseModules).set({ ...input, updatedAt: /* @__PURE__ */ new Date() }).where(
      and5(
        eq6(schema_exports.courseModules.id, moduleId),
        eq6(schema_exports.courseModules.projectId, projectId),
        eq6(schema_exports.courseModules.ownerId, ownerId)
      )
    ).returning();
    if (!updated) throw notFound("Course module not found.");
    return updated;
  } catch (err) {
    handleDbError("courseDesignService.updateCourseModule", err);
  }
}
async function deleteCourseModule(projectId, moduleId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const deleted = await db.delete(schema_exports.courseModules).where(
      and5(
        eq6(schema_exports.courseModules.id, moduleId),
        eq6(schema_exports.courseModules.projectId, projectId),
        eq6(schema_exports.courseModules.ownerId, ownerId)
      )
    ).returning({ id: schema_exports.courseModules.id });
    if (deleted.length === 0) throw notFound("Course module not found.");
  } catch (err) {
    handleDbError("courseDesignService.deleteCourseModule", err);
  }
}
async function listCourseSessions(projectId, moduleId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  await assertModuleOwner(projectId, moduleId, ownerId);
  try {
    return await db.select().from(schema_exports.courseSessions).where(
      and5(
        eq6(schema_exports.courseSessions.moduleId, moduleId),
        eq6(schema_exports.courseSessions.projectId, projectId),
        eq6(schema_exports.courseSessions.ownerId, ownerId)
      )
    ).orderBy(asc2(schema_exports.courseSessions.sequenceOrder), asc2(schema_exports.courseSessions.createdAt));
  } catch (err) {
    handleDbError("courseDesignService.listCourseSessions", err);
  }
}
async function createCourseSession(projectId, moduleId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  await assertModuleOwner(projectId, moduleId, ownerId);
  try {
    const [created] = await db.insert(schema_exports.courseSessions).values({
      moduleId,
      projectId,
      ownerId,
      title: input.title,
      description: input.description ?? "",
      learningOutcomes: input.learningOutcomes ?? [],
      durationMinutes: input.durationMinutes ?? 0,
      sequenceOrder: input.sequenceOrder ?? 0
    }).returning();
    if (!created) throw new Error("Course session creation returned no record.");
    return created;
  } catch (err) {
    handleDbError("courseDesignService.createCourseSession", err);
  }
}
async function updateCourseSession(projectId, sessionId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [updated] = await db.update(schema_exports.courseSessions).set({ ...input, updatedAt: /* @__PURE__ */ new Date() }).where(
      and5(
        eq6(schema_exports.courseSessions.id, sessionId),
        eq6(schema_exports.courseSessions.projectId, projectId),
        eq6(schema_exports.courseSessions.ownerId, ownerId)
      )
    ).returning();
    if (!updated) throw notFound("Course session not found.");
    return updated;
  } catch (err) {
    handleDbError("courseDesignService.updateCourseSession", err);
  }
}
async function deleteCourseSession(projectId, sessionId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const deleted = await db.delete(schema_exports.courseSessions).where(
      and5(
        eq6(schema_exports.courseSessions.id, sessionId),
        eq6(schema_exports.courseSessions.projectId, projectId),
        eq6(schema_exports.courseSessions.ownerId, ownerId)
      )
    ).returning({ id: schema_exports.courseSessions.id });
    if (deleted.length === 0) throw notFound("Course session not found.");
  } catch (err) {
    handleDbError("courseDesignService.deleteCourseSession", err);
  }
}
async function listLearningContents(projectId, sessionId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  await assertSessionOwner(projectId, sessionId, ownerId);
  try {
    return await db.select().from(schema_exports.learningContents).where(
      and5(
        eq6(schema_exports.learningContents.sessionId, sessionId),
        eq6(schema_exports.learningContents.projectId, projectId),
        eq6(schema_exports.learningContents.ownerId, ownerId)
      )
    ).orderBy(asc2(schema_exports.learningContents.sequenceOrder), asc2(schema_exports.learningContents.createdAt));
  } catch (err) {
    handleDbError("courseDesignService.listLearningContents", err);
  }
}
async function createLearningContent(projectId, sessionId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  await assertSessionOwner(projectId, sessionId, ownerId);
  try {
    const [created] = await db.insert(schema_exports.learningContents).values({
      sessionId,
      projectId,
      ownerId,
      title: input.title,
      contentType: input.contentType ?? "explanation",
      contentBody: input.contentBody ?? "",
      sequenceOrder: input.sequenceOrder ?? 0
    }).returning();
    if (!created) throw new Error("Learning content creation returned no record.");
    return created;
  } catch (err) {
    handleDbError("courseDesignService.createLearningContent", err);
  }
}
async function updateLearningContent(projectId, contentId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [updated] = await db.update(schema_exports.learningContents).set({ ...input, updatedAt: /* @__PURE__ */ new Date() }).where(
      and5(
        eq6(schema_exports.learningContents.id, contentId),
        eq6(schema_exports.learningContents.projectId, projectId),
        eq6(schema_exports.learningContents.ownerId, ownerId)
      )
    ).returning();
    if (!updated) throw notFound("Learning content not found.");
    return updated;
  } catch (err) {
    handleDbError("courseDesignService.updateLearningContent", err);
  }
}
async function deleteLearningContent(projectId, contentId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const deleted = await db.delete(schema_exports.learningContents).where(
      and5(
        eq6(schema_exports.learningContents.id, contentId),
        eq6(schema_exports.learningContents.projectId, projectId),
        eq6(schema_exports.learningContents.ownerId, ownerId)
      )
    ).returning({ id: schema_exports.learningContents.id });
    if (deleted.length === 0) throw notFound("Learning content not found.");
  } catch (err) {
    handleDbError("courseDesignService.deleteLearningContent", err);
  }
}
var upsertNeedsAnalysisSchema, createCourseModuleSchema, updateCourseModuleSchema, createCourseSessionSchema, updateCourseSessionSchema, createLearningContentSchema, updateLearningContentSchema;
var init_courseDesignService = __esm({
  "server/services/courseDesignService.ts"() {
    init_client();
    init_errors();
    init_projectService();
    upsertNeedsAnalysisSchema = z5.object({
      learnerProfile: z5.string().trim().max(1e4).optional(),
      priorKnowledge: z5.string().trim().max(1e4).optional(),
      learningGaps: z5.string().trim().max(1e4).optional(),
      learningContext: z5.string().trim().max(1e4).optional(),
      constraints: z5.string().trim().max(1e4).optional(),
      availableResources: z5.string().trim().max(1e4).optional()
    }).strict();
    createCourseModuleSchema = z5.object({
      title: z5.string().trim().min(1, "Module title is required.").max(240),
      description: z5.string().trim().max(1e4).optional(),
      sequenceOrder: z5.number().int().min(0).max(1e4).optional(),
      estimatedDurationMinutes: z5.number().int().min(0).max(1e5).optional()
    }).strict();
    updateCourseModuleSchema = createCourseModuleSchema.partial().strict();
    createCourseSessionSchema = z5.object({
      title: z5.string().trim().min(1, "Session title is required.").max(240),
      description: z5.string().trim().max(1e4).optional(),
      learningOutcomes: z5.array(z5.string().trim().min(1).max(500)).max(50).optional(),
      durationMinutes: z5.number().int().min(0).max(1e4).optional(),
      sequenceOrder: z5.number().int().min(0).max(1e4).optional()
    }).strict();
    updateCourseSessionSchema = createCourseSessionSchema.partial().strict();
    createLearningContentSchema = z5.object({
      title: z5.string().trim().min(1, "Content title is required.").max(240),
      contentType: z5.enum([
        "explanation",
        "example",
        "case-study",
        "summary",
        "reading",
        "media-script",
        "exercise",
        "other"
      ]).optional(),
      contentBody: z5.string().trim().max(5e4).optional(),
      sequenceOrder: z5.number().int().min(0).max(1e4).optional()
    }).strict();
    updateLearningContentSchema = createLearningContentSchema.partial().strict();
  }
});

// server/services/domainExtrasService.ts
import { and as and6, asc as asc3, desc as desc3, eq as eq7 } from "drizzle-orm";
import { z as z6 } from "zod";
async function listQualityReports(projectId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    return await db.select().from(schema_exports.qualityReports).where(
      and6(
        eq7(schema_exports.qualityReports.projectId, projectId),
        eq7(schema_exports.qualityReports.ownerId, ownerId)
      )
    ).orderBy(desc3(schema_exports.qualityReports.createdAt));
  } catch (err) {
    handleDbError("isolationExtras.listQualityReports", err);
  }
}
async function createQualityReport(projectId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [created] = await db.insert(schema_exports.qualityReports).values({
      projectId,
      ownerId,
      alignmentScore: input.alignmentScore,
      findings: input.findings ?? [],
      recommendations: input.recommendations ?? []
    }).returning();
    if (!created) throw new Error("Quality report creation returned no record.");
    return created;
  } catch (err) {
    handleDbError("isolationExtras.createQualityReport", err);
  }
}
async function listProjectVersions(projectId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    return await db.select({
      id: schema_exports.projectVersions.id,
      projectId: schema_exports.projectVersions.projectId,
      versionNumber: schema_exports.projectVersions.versionNumber,
      changeDescription: schema_exports.projectVersions.changeDescription,
      createdAt: schema_exports.projectVersions.createdAt,
      updatedAt: schema_exports.projectVersions.updatedAt
    }).from(schema_exports.projectVersions).where(
      and6(
        eq7(schema_exports.projectVersions.projectId, projectId),
        eq7(schema_exports.projectVersions.ownerId, ownerId)
      )
    ).orderBy(desc3(schema_exports.projectVersions.versionNumber));
  } catch (err) {
    handleDbError("isolationExtras.listProjectVersions", err);
  }
}
async function listAiInteractions(ownerId, projectId) {
  if (projectId !== void 0) {
    await assertProjectOwner(projectId, ownerId);
  }
  try {
    const whereClause = projectId !== void 0 ? and6(
      eq7(schema_exports.aiInteractions.userId, ownerId),
      eq7(schema_exports.aiInteractions.projectId, projectId)
    ) : eq7(schema_exports.aiInteractions.userId, ownerId);
    return await db.select().from(schema_exports.aiInteractions).where(whereClause).orderBy(desc3(schema_exports.aiInteractions.createdAt)).limit(50);
  } catch (err) {
    handleDbError("isolationExtras.listAiInteractions", err);
  }
}
async function upsertPresenceProgress(userId, input) {
  try {
    const [mod] = await db.select({ id: schema_exports.presenceModules.id }).from(schema_exports.presenceModules).where(eq7(schema_exports.presenceModules.id, input.moduleId)).limit(1);
    if (!mod) throw notFound("WISMU PRESENCE module not found.");
    const [row] = await db.insert(schema_exports.presenceProgress).values({
      userId,
      moduleId: input.moduleId,
      completionStatus: input.completionStatus ?? "not-started",
      practiceNotes: input.practiceNotes ?? "",
      feedback: input.feedback ?? ""
    }).onConflictDoUpdate({
      target: [schema_exports.presenceProgress.userId, schema_exports.presenceProgress.moduleId],
      set: {
        ...input.completionStatus !== void 0 ? { completionStatus: input.completionStatus } : {},
        ...input.practiceNotes !== void 0 ? { practiceNotes: input.practiceNotes } : {},
        ...input.feedback !== void 0 ? { feedback: input.feedback } : {},
        updatedAt: /* @__PURE__ */ new Date()
      }
    }).returning();
    if (!row) throw new Error("PRESENCE progress upsert returned no record.");
    return row;
  } catch (err) {
    handleDbError("isolationExtras.upsertPresenceProgress", err);
  }
}
var createQualityReportSchema, upsertPresenceProgressSchema;
var init_domainExtrasService = __esm({
  "server/services/domainExtrasService.ts"() {
    init_client();
    init_errors();
    init_projectService();
    createQualityReportSchema = z6.object({
      alignmentScore: z6.number().int().min(0).max(100),
      findings: z6.array(z6.record(z6.string(), z6.unknown())).max(100).optional(),
      recommendations: z6.array(z6.record(z6.string(), z6.unknown())).max(100).optional()
    }).strict();
    upsertPresenceProgressSchema = z6.object({
      moduleId: z6.string().uuid("Module ID must be a valid UUID."),
      completionStatus: z6.enum(["not-started", "in-progress", "completed"]).optional(),
      practiceNotes: z6.string().trim().max(1e4).optional(),
      feedback: z6.string().trim().max(1e4).optional()
    }).strict();
  }
});

// server/services/instructionalDesignEngine.ts
import { and as and7, asc as asc4, eq as eq8 } from "drizzle-orm";
function evaluateConceptAnalysis(input) {
  const requiredFields = [
    {
      key: "learningProblem",
      label: "Learning problem",
      minStrongChars: 40,
      hint: "State the specific gap, misconception, or performance issue to resolve."
    },
    {
      key: "intendedTransformation",
      label: "Intended transformation",
      minStrongChars: 40,
      hint: "Describe what learners will be able to do or decide differently afterward."
    },
    {
      key: "subject",
      label: "Subject",
      minStrongChars: 3,
      hint: "Name the core subject or discipline clearly."
    },
    {
      key: "targetLearners",
      label: "Target learners",
      minStrongChars: 12,
      hint: "Identify who the learners are (role, level, or cohort profile)."
    },
    {
      key: "learningContext",
      label: "Learning context",
      minStrongChars: 15,
      hint: "Specify institutional, workplace, or programme delivery context."
    },
    {
      key: "deliveryConstraints",
      label: "Delivery constraints",
      minStrongChars: 12,
      hint: "Document time limits, modality, cohort size, or resource boundaries."
    }
  ];
  const missingFields = [];
  const weakFields = [];
  const strengths = [];
  const recommendations = [];
  const fieldResults = [];
  let points = 0;
  for (const field of requiredFields) {
    const raw = (input[field.key] ?? "").trim();
    if (!raw) {
      missingFields.push(field.label);
      recommendations.push(`Add ${field.label.toLowerCase()}: ${field.hint}`);
      fieldResults.push({
        field: field.key,
        present: false,
        quality: "missing",
        note: field.hint
      });
    } else if (raw.length < field.minStrongChars) {
      points += 0.5;
      weakFields.push(field.label);
      recommendations.push(`Expand ${field.label.toLowerCase()}: ${field.hint}`);
      fieldResults.push({
        field: field.key,
        present: true,
        quality: "brief",
        note: `Entry is brief (${raw.length} chars). ${field.hint}`
      });
    } else {
      points += 1;
      strengths.push(`${field.label} is clearly articulated.`);
      fieldResults.push({
        field: field.key,
        present: true,
        quality: "strong",
        note: "Sufficient detail recorded."
      });
    }
  }
  const optionalKeys = [
    { key: "evidenceOrTriggers", label: "Evidence or triggers" },
    { key: "scopeBoundaries", label: "Scope boundaries" }
  ];
  for (const opt of optionalKeys) {
    const val = (input[opt.key] ?? "").trim();
    if (val.length >= 20) {
      strengths.push(`${opt.label} adds focus to the concept framing.`);
    }
  }
  const completenessScore = Math.round(points / requiredFields.length * 100);
  const status3 = points === 0 ? "unvalidated" : missingFields.length === 0 && weakFields.length === 0 ? "ready" : "needs_review";
  return {
    completenessScore,
    status: status3,
    fieldResults,
    missingFields,
    weakFields,
    strengths,
    recommendations
  };
}
async function saveApprovedConceptAnalysis(projectId, ownerId, input) {
  const project = await assertProjectOwner(projectId, ownerId);
  const existingConcept = project.conceptData && typeof project.conceptData === "object" ? project.conceptData : {};
  const mergedConcept = {
    ...existingConcept,
    learningProblem: (input.learningProblem ?? "").trim(),
    intendedTransformation: (input.intendedTransformation ?? "").trim(),
    subject: (input.subject ?? project.subject).trim(),
    targetLearners: (input.targetLearners ?? project.targetAudience).trim(),
    learningContext: (input.learningContext ?? project.educationalContext).trim(),
    deliveryConstraints: (input.deliveryConstraints ?? project.learningConstraints).trim(),
    evidenceOrTriggers: (input.evidenceOrTriggers ?? "").trim(),
    scopeBoundaries: (input.scopeBoundaries ?? "").trim(),
    approvedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  try {
    const [updated] = await db.update(schema_exports.learningProjects).set({
      conceptData: mergedConcept,
      ...input.subject !== void 0 && input.subject.trim() ? { subject: input.subject.trim() } : {},
      ...input.targetLearners !== void 0 && input.targetLearners.trim() ? { targetAudience: input.targetLearners.trim() } : {},
      ...input.learningContext !== void 0 && input.learningContext.trim() ? { educationalContext: input.learningContext.trim() } : {},
      ...input.deliveryConstraints !== void 0 && input.deliveryConstraints.trim() ? { learningConstraints: input.deliveryConstraints.trim() } : {},
      updatedAt: /* @__PURE__ */ new Date()
    }).where(
      and7(eq8(schema_exports.learningProjects.id, projectId), eq8(schema_exports.learningProjects.ownerId, ownerId))
    ).returning();
    if (!updated) throw new Error("Failed to save concept analysis.");
    return {
      project: updated,
      evaluation: evaluateConceptAnalysis({
        learningProblem: String(mergedConcept.learningProblem ?? ""),
        intendedTransformation: String(mergedConcept.intendedTransformation ?? ""),
        subject: String(mergedConcept.subject ?? ""),
        targetLearners: String(mergedConcept.targetLearners ?? ""),
        learningContext: String(mergedConcept.learningContext ?? ""),
        deliveryConstraints: String(mergedConcept.deliveryConstraints ?? ""),
        evidenceOrTriggers: String(mergedConcept.evidenceOrTriggers ?? ""),
        scopeBoundaries: String(mergedConcept.scopeBoundaries ?? "")
      })
    };
  } catch (err) {
    handleDbError("instructionalDesignEngine.saveApprovedConceptAnalysis", err);
  }
}
function evaluateNeedsAnalysis(input) {
  const fields = [
    {
      key: "learnerProfile",
      label: "Learner characteristics",
      minChars: 25,
      hint: "Detail demographics, motivation, language profile, and accessibility needs."
    },
    {
      key: "priorKnowledge",
      label: "Prior knowledge",
      minChars: 20,
      hint: "Specify baseline skills or prerequisites learners bring before starting."
    },
    {
      key: "learningGaps",
      label: "Learning gaps",
      minChars: 25,
      hint: "Describe the specific discrepancy between current and target performance."
    },
    {
      key: "requiredCompetencies",
      label: "Required competencies",
      minChars: 20,
      hint: "List the concrete competencies learners must demonstrate after instruction."
    },
    {
      key: "constraints",
      label: "Contextual constraints",
      minChars: 15,
      hint: "Capture time budget, technology limits, cohort size, and institutional rules."
    },
    {
      key: "availableResources",
      label: "Available resources",
      minChars: 15,
      hint: "Note instructors, labs, datasets, tools, and existing content assets."
    }
  ];
  const missingFields = [];
  const weakFields = [];
  const recommendations = [];
  let points = 0;
  for (const field of fields) {
    const val = (input[field.key] ?? "").trim();
    if (!val) {
      missingFields.push(field.label);
      recommendations.push(`Document ${field.label.toLowerCase()}: ${field.hint}`);
    } else if (val.length < field.minChars) {
      points += 0.5;
      weakFields.push(field.label);
      recommendations.push(`Add more specificity to ${field.label.toLowerCase()}: ${field.hint}`);
    } else {
      points += 1;
    }
  }
  const gaps = (input.learningGaps ?? "").trim();
  const comps = (input.requiredCompetencies ?? "").trim();
  const gapCompetencyAligned = gaps.length >= 20 && comps.length >= 20;
  if (gaps && !comps) {
    recommendations.push(
      "Link each identified learning gap to the required competency it needs to build."
    );
  } else if (comps && !gaps) {
    recommendations.push(
      "Identify where learners currently fall short relative to the required competencies."
    );
  }
  const completenessScore = Math.round(points / fields.length * 100);
  const status3 = points === 0 ? "unvalidated" : missingFields.length === 0 && weakFields.length === 0 && gapCompetencyAligned ? "ready" : "needs_review";
  return {
    completenessScore,
    status: status3,
    gapCompetencyAligned,
    missingFields,
    weakFields,
    recommendations
  };
}
async function saveApprovedNeedsAnalysis(projectId, ownerId, input) {
  const project = await assertProjectOwner(projectId, ownerId);
  const savedNeeds = await upsertNeedsAnalysis(projectId, ownerId, {
    learnerProfile: input.learnerProfile ?? "",
    priorKnowledge: input.priorKnowledge ?? "",
    learningGaps: input.learningGaps ?? "",
    learningContext: input.learningContext ?? "",
    constraints: input.constraints ?? "",
    availableResources: input.availableResources ?? ""
  });
  const existingNeedsMeta = project.needsAnalysisData && typeof project.needsAnalysisData === "object" ? project.needsAnalysisData : {};
  const mergedNeedsMeta = {
    ...existingNeedsMeta,
    requiredCompetencies: (input.requiredCompetencies ?? "").trim(),
    approvedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  try {
    await db.update(schema_exports.learningProjects).set({
      needsAnalysisData: mergedNeedsMeta,
      updatedAt: /* @__PURE__ */ new Date()
    }).where(
      and7(eq8(schema_exports.learningProjects.id, projectId), eq8(schema_exports.learningProjects.ownerId, ownerId))
    );
  } catch (err) {
    handleDbError("instructionalDesignEngine.saveApprovedNeedsAnalysis", err);
  }
  return {
    needsAnalysis: savedNeeds,
    requiredCompetencies: String(mergedNeedsMeta.requiredCompetencies ?? ""),
    evaluation: evaluateNeedsAnalysis({
      learnerProfile: savedNeeds.learnerProfile,
      priorKnowledge: savedNeeds.priorKnowledge,
      learningGaps: savedNeeds.learningGaps,
      requiredCompetencies: String(mergedNeedsMeta.requiredCompetencies ?? ""),
      learningContext: savedNeeds.learningContext,
      constraints: savedNeeds.constraints,
      availableResources: savedNeeds.availableResources
    })
  };
}
function normalizeToken(value) {
  return value.trim().toLowerCase().replace(/[.,;:!?()[\]"'«»]/g, "");
}
function validateBloomObjective(input) {
  const domain = input.domain ?? "cognitive";
  const lang = input.language ?? "en";
  const normalizedVerb = normalizeToken(input.actionVerb);
  const normalizedPerf = normalizeToken(input.expectedPerformance);
  let vagueVerbDetected = null;
  for (const candidateLang of ["en", "fr", "ar"]) {
    for (const vague of VAGUE_VERBS_BY_LANG[candidateLang]) {
      const nv = normalizeToken(vague);
      if (normalizedVerb === nv || normalizedVerb.startsWith(`${nv} `) || normalizedVerb.endsWith(` ${nv}`)) {
        vagueVerbDetected = vague;
        break;
      }
    }
    if (vagueVerbDetected) break;
  }
  let bloomLevel = "undetermined";
  if (!vagueVerbDetected && normalizedVerb) {
    const firstWord = normalizedVerb.split(/\s+/)[0] ?? normalizedVerb;
    for (const level of ["create", "evaluate", "analyze", "apply", "understand", "remember"]) {
      const verbs = BLOOM_VERBS[level];
      if (verbs.some((v) => v === normalizedVerb || v === firstWord || normalizedVerb.startsWith(v))) {
        bloomLevel = level;
        break;
      }
    }
  }
  const hasObservableAction = Boolean(normalizedVerb) && !vagueVerbDetected;
  const hasDomain = ["cognitive", "affective", "psychomotor"].includes(domain);
  const hasExpectedPerformance = normalizedPerf.length >= 10;
  const hasConditions = (input.conditions ?? "").trim().length >= 5;
  const hasSuccessCriteria = (input.criteriaForSuccess ?? "").trim().length >= 5;
  const issues = [];
  if (!normalizedVerb) {
    issues.push("Missing observable action verb.");
  } else if (vagueVerbDetected) {
    issues.push(
      `Vague verb "${vagueVerbDetected}" is not directly observable or measurable. Replace it with a concrete Bloom action verb.`
    );
  }
  if (!hasExpectedPerformance) {
    issues.push("Expected performance is missing or too brief to evaluate.");
  }
  if (!hasConditions) {
    issues.push("Performance conditions are not specified (e.g., tools, context, or constraints).");
  }
  if (!hasSuccessCriteria) {
    issues.push("Success criteria are missing (e.g., accuracy threshold, rubric standard, or time limit).");
  }
  if (!vagueVerbDetected && normalizedVerb && bloomLevel === "undetermined") {
    issues.push(
      "Action verb is not recognized in the standard Revised Bloom taxonomy list. Verify that learners can visibly demonstrate it."
    );
  }
  let score = 0;
  if (hasObservableAction) score += 30;
  if (hasDomain) score += 10;
  if (hasExpectedPerformance) score += 25;
  if (hasConditions) score += 15;
  if (hasSuccessCriteria) score += 20;
  const isMeasurable = hasObservableAction && hasExpectedPerformance && hasSuccessCriteria;
  return {
    isMeasurable,
    measurabilityScore: score,
    bloomLevel,
    domain,
    hasVagueVerb: Boolean(vagueVerbDetected),
    vagueVerbDetected,
    suggestedReplacements: SUGGESTED_REPLACEMENTS[domain][lang],
    components: {
      observableAction: hasObservableAction,
      learningDomain: hasDomain,
      expectedPerformance: hasExpectedPerformance,
      conditions: hasConditions,
      successCriteria: hasSuccessCriteria
    },
    issues
  };
}
async function auditProjectObjectives(projectId, ownerId) {
  const project = await assertProjectOwner(projectId, ownerId);
  const lang = ["en", "fr", "ar"].includes(project.instructionLanguage) ? project.instructionLanguage : "en";
  const rows = await db.select().from(schema_exports.learningObjectives).where(
    and7(
      eq8(schema_exports.learningObjectives.projectId, projectId),
      eq8(schema_exports.learningObjectives.ownerId, ownerId)
    )
  ).orderBy(asc4(schema_exports.learningObjectives.sortOrder), asc4(schema_exports.learningObjectives.id));
  const audits = rows.map((row) => ({
    objectiveId: row.id,
    actionVerb: row.actionVerb,
    statement: row.statement,
    validation: validateBloomObjective({
      actionVerb: row.actionVerb,
      expectedPerformance: row.expectedPerformance,
      domain: row.domain ?? "cognitive",
      conditions: row.conditions,
      criteriaForSuccess: row.criteriaForSuccess,
      language: lang
    })
  }));
  const bloomDistribution = {
    remember: 0,
    understand: 0,
    apply: 0,
    analyze: 0,
    evaluate: 0,
    create: 0,
    undetermined: 0
  };
  for (const audit of audits) {
    const key = audit.validation.bloomLevel;
    bloomDistribution[key] = (bloomDistribution[key] ?? 0) + 1;
  }
  const avgScore = audits.length === 0 ? 0 : Math.round(
    audits.reduce((sum, item) => sum + item.validation.measurabilityScore, 0) / audits.length
  );
  const vagueCount = audits.filter((a) => a.validation.hasVagueVerb).length;
  const measurableCount = audits.filter((a) => a.validation.isMeasurable).length;
  return {
    totalObjectives: audits.length,
    measurableCount,
    vagueCount,
    averageMeasurabilityScore: avgScore,
    bloomDistribution,
    status: audits.length === 0 ? "unvalidated" : vagueCount === 0 && measurableCount === audits.length ? "validated" : "needs_review",
    audits
  };
}
function parseTargetDurationMinutes(raw) {
  const value = raw.trim().toLowerCase();
  if (!value) return null;
  const hourMatch = value.match(/(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hour|hours|heure|heures|ساعة|ساعات)/);
  if (hourMatch && hourMatch[1]) {
    return Math.round(Number(hourMatch[1]) * 60);
  }
  const minMatch = value.match(/(\d+(?:\.\d+)?)\s*(?:m|min|mins|minute|minutes|دقيقة|دقائق)/);
  if (minMatch && minMatch[1]) {
    return Math.round(Number(minMatch[1]));
  }
  const weekMatch = value.match(/(\d+(?:\.\d+)?)\s*(?:w|wk|wks|week|weeks|semaine|semaines|أسبوع|أسابيع)/);
  if (weekMatch && weekMatch[1]) {
    return Math.round(Number(weekMatch[1]) * 120);
  }
  return null;
}
async function auditCourseArchitecture(projectId, ownerId) {
  const project = await assertProjectOwner(projectId, ownerId);
  const [modules, sessions, contents] = await Promise.all([
    db.select().from(schema_exports.courseModules).where(
      and7(eq8(schema_exports.courseModules.projectId, projectId), eq8(schema_exports.courseModules.ownerId, ownerId))
    ).orderBy(asc4(schema_exports.courseModules.sequenceOrder)),
    db.select().from(schema_exports.courseSessions).where(
      and7(eq8(schema_exports.courseSessions.projectId, projectId), eq8(schema_exports.courseSessions.ownerId, ownerId))
    ).orderBy(asc4(schema_exports.courseSessions.sequenceOrder)),
    db.select().from(schema_exports.learningContents).where(
      and7(
        eq8(schema_exports.learningContents.projectId, projectId),
        eq8(schema_exports.learningContents.ownerId, ownerId)
      )
    )
  ]);
  const findings = [];
  const totalSessionMinutes = sessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
  const targetMinutes = parseTargetDurationMinutes(project.duration);
  if (modules.length === 0) {
    findings.push({
      id: "arch-no-modules",
      severity: "high",
      category: "structure",
      message: "No course modules have been created yet.",
      recommendation: "Add at least one module with timed sessions to establish a course sequence."
    });
  }
  const sessionsByModule = /* @__PURE__ */ new Map();
  for (const session of sessions) {
    const bucket = sessionsByModule.get(session.moduleId) ?? [];
    bucket.push(session);
    sessionsByModule.set(session.moduleId, bucket);
  }
  for (const mod of modules) {
    const modSessions = sessionsByModule.get(mod.id) ?? [];
    if (modSessions.length === 0) {
      findings.push({
        id: `arch-empty-module-${mod.id}`,
        severity: "high",
        category: "structure",
        message: `Module "${mod.title}" has no sessions.`,
        recommendation: `Break "${mod.title}" into sequenced sessions with clear learning outcomes.`
      });
    }
  }
  const sessionsWithoutOutcome = sessions.filter(
    (s) => !Array.isArray(s.learningOutcomes) || s.learningOutcomes.filter((o) => o.trim()).length === 0
  );
  if (sessionsWithoutOutcome.length > 0) {
    findings.push({
      id: "arch-sessions-missing-outcomes",
      severity: "medium",
      category: "outcomes",
      message: `${sessionsWithoutOutcome.length} session(s) do not specify learning outcomes.`,
      recommendation: "Attach at least one concrete learning outcome to every session."
    });
  }
  const sessionsWithoutDuration = sessions.filter((s) => !s.durationMinutes || s.durationMinutes <= 0);
  if (sessionsWithoutDuration.length > 0) {
    findings.push({
      id: "arch-sessions-missing-duration",
      severity: "medium",
      category: "timing",
      message: `${sessionsWithoutDuration.length} session(s) have no duration estimate.`,
      recommendation: "Assign realistic minute estimates to support learner pacing and workload checks."
    });
  }
  if (targetMinutes && totalSessionMinutes > 0) {
    const deltaRatio = Math.abs(totalSessionMinutes - targetMinutes) / targetMinutes;
    if (deltaRatio > 0.35) {
      findings.push({
        id: "arch-duration-mismatch",
        severity: "low",
        category: "timing",
        message: `Planned sessions total ${totalSessionMinutes} min vs. project target of ~${targetMinutes} min.`,
        recommendation: "Review session pacing or update the project target duration so they align."
      });
    }
  }
  const highCount = findings.filter((f) => f.severity === "high").length;
  const mediumCount = findings.filter((f) => f.severity === "medium").length;
  const score = modules.length === 0 ? 0 : Math.max(0, Math.min(100, 100 - highCount * 25 - mediumCount * 12));
  return {
    structureScore: score,
    status: modules.length === 0 ? "unvalidated" : highCount === 0 && mediumCount === 0 ? "validated" : "needs_review",
    stats: {
      moduleCount: modules.length,
      sessionCount: sessions.length,
      contentItemCount: contents.length,
      totalSessionMinutes,
      targetMinutes
    },
    findings
  };
}
async function recommendFrameworksAndMethods(projectId, ownerId, overrides = {}) {
  const project = await assertProjectOwner(projectId, ownerId);
  const objectivesAudit = await auditProjectObjectives(projectId, ownerId);
  const methodologyRows = await db.select().from(schema_exports.instructionalMethodologies).where(
    and7(
      eq8(schema_exports.instructionalMethodologies.projectId, projectId),
      eq8(schema_exports.instructionalMethodologies.ownerId, ownerId)
    )
  ).limit(1);
  const existingMethod = methodologyRows[0] ?? null;
  const objectiveFocus = overrides.objectiveFocus ?? (existingMethod?.objectiveFocus || "application");
  const learnerLevel = overrides.learnerLevel ?? (existingMethod?.learnerLevel || "intermediate");
  const contentNature = overrides.contentNature ?? (existingMethod?.contentNature || "applied");
  const deliveryFormat = overrides.deliveryFormat ?? project.deliveryFormat;
  const constraintsText = `${overrides.contextConstraints ?? ""} ${existingMethod?.contextConstraints ?? ""} ${project.learningConstraints}`.toLowerCase();
  const higherOrderCount = (objectivesAudit.bloomDistribution.analyze ?? 0) + (objectivesAudit.bloomDistribution.evaluate ?? 0) + (objectivesAudit.bloomDistribution.create ?? 0);
  const hasPsychomotor = objectivesAudit.audits.some((a) => a.validation.domain === "psychomotor");
  const hasAccessibilitySignal = constraintsText.includes("accessib") || constraintsText.includes("diverse") || constraintsText.includes("inclusion") || constraintsText.includes("heterogen") || constraintsText.includes("handicap");
  const hasTimeConstraint = constraintsText.includes("short") || constraintsText.includes("tight") || constraintsText.includes("limited time") || constraintsText.includes("court");
  const hasAccreditationSignal = constraintsText.includes("accredit") || constraintsText.includes("certif") || constraintsText.includes("compliance") || constraintsText.includes("competenc") || constraintsText.includes("standard");
  const isLargeCohort = project.learnerCount >= 60;
  const candidates = [
    {
      id: "backward-design",
      name: "Backward Design (UbD)",
      fitScore: 62,
      summary: "Design assessment evidence and learning activities directly backward from target outcomes.",
      reasons: [],
      recommendedMethodIds: ["active-learning", "case-based"],
      exclusionNote: "Better prioritized when outcome-to-assessment alignment is the primary design bottleneck."
    },
    {
      id: "constructive-alignment",
      name: "Constructive Alignment",
      fitScore: 58,
      summary: "Explicitly align observable learning objectives, teaching activities, and assessment criteria.",
      reasons: [],
      recommendedMethodIds: ["active-learning", "collaborative"],
      exclusionNote: "Most impactful once formal, measurable objectives are drafted and linked to graded tasks."
    },
    {
      id: "addie",
      name: "ADDIE",
      fitScore: 45,
      summary: "Phased lifecycle model (Analysis, Design, Development, Implementation, Evaluation) for institutional governance.",
      reasons: [],
      recommendedMethodIds: ["direct-instruction"],
      exclusionNote: "Adds process overhead when a rapid, focused workshop or agile iteration is sufficient."
    },
    {
      id: "gagne-nine-events",
      name: "Gagn\xE9's Nine Events of Instruction",
      fitScore: 44,
      summary: "Structured lesson-level sequence ideal for procedural clarity and novice scaffolding.",
      reasons: [],
      recommendedMethodIds: ["direct-instruction", "flipped"],
      exclusionNote: "Too prescriptive for open-ended advanced studios or self-directed synthesis projects."
    },
    {
      id: "experiential-learning",
      name: "Experiential Learning (Kolb)",
      fitScore: 42,
      summary: "Cycles learners through concrete experience, reflection, conceptualization, and active experimentation.",
      reasons: [],
      recommendedMethodIds: ["experiential", "case-based"],
      exclusionNote: "Less suitable for purely foundational recall units or tight lecture-only schedules."
    },
    {
      id: "udl",
      name: "Universal Design for Learning (UDL)",
      fitScore: 46,
      summary: "Multiple means of engagement, representation, and expression to support diverse learners.",
      reasons: [],
      recommendedMethodIds: ["flipped", "active-learning"],
      exclusionNote: "Not selected as a primary driver unless cohort diversity or accessibility flexibility is critical."
    },
    {
      id: "project-based-learning",
      name: "Project-Based Learning (PBL)",
      fitScore: 38,
      summary: "Organizes learning around an authentic, extended problem or deliverable.",
      reasons: [],
      recommendedMethodIds: ["problem-based", "collaborative"],
      exclusionNote: "Requires substantial time and coaching bandwidth; poor fit for short or recall-heavy programmes."
    },
    {
      id: "competency-based-education",
      name: "Competency-Based Education (CBE)",
      fitScore: 40,
      summary: "Advances learners based on demonstrated mastery of specific workplace or professional standards.",
      reasons: [],
      recommendedMethodIds: ["experiential", "direct-instruction"],
      exclusionNote: "Unnecessary unless mastery-based progression, certification, or strict performance standards apply."
    }
  ];
  const byId = new Map(candidates.map((c) => [c.id, c]));
  if (objectivesAudit.totalObjectives > 0) {
    const ca = byId.get("constructive-alignment");
    ca.fitScore += 28;
    ca.reasons.push(`${objectivesAudit.totalObjectives} saved objective(s) can be directly aligned to tasks and assessments.`);
  }
  if (objectiveFocus === "synthesis" || higherOrderCount > 0) {
    const bd = byId.get("backward-design");
    bd.fitScore += 24;
    bd.reasons.push("Higher-order outcomes (analyze/evaluate/create) require designing evidence first.");
    const pbl = byId.get("project-based-learning");
    if (!hasTimeConstraint) {
      pbl.fitScore += 32;
      pbl.reasons.push("Authentic project deliverables match synthesis and evaluation outcomes.");
    }
  }
  if (learnerLevel === "novice" || objectiveFocus === "foundation" || contentNature === "procedural") {
    const gagne = byId.get("gagne-nine-events");
    gagne.fitScore += 30;
    gagne.reasons.push("Novice/foundational or procedural learning benefits from structured step-by-step scaffolding.");
  }
  if (contentNature === "applied" || hasPsychomotor || learnerLevel === "advanced") {
    const exp = byId.get("experiential-learning");
    exp.fitScore += 30;
    exp.reasons.push("Applied, hands-on, or practitioner learning thrives on practice-and-reflection cycles.");
  }
  if (hasAccreditationSignal || project.subject.toLowerCase().includes("clinical") || project.subject.toLowerCase().includes("engineering")) {
    const addie = byId.get("addie");
    addie.fitScore += 25;
    addie.reasons.push("Institutional governance and accreditation contexts benefit from ADDIE documentation.");
    const cbe = byId.get("competency-based-education");
    cbe.fitScore += 30;
    cbe.reasons.push("Certification or professional mastery standards fit competency-based progression.");
  }
  if (deliveryFormat === "online" || deliveryFormat === "blended" || hasAccessibilitySignal || isLargeCohort) {
    const udl = byId.get("udl");
    udl.fitScore += hasAccessibilitySignal ? 36 : 24;
    udl.reasons.push(
      hasAccessibilitySignal ? "Explicit accessibility/diversity constraints require flexible UDL representation and expression." : `${deliveryFormat} delivery and cohort scale benefit from flexible multi-modal engagement.`
    );
  }
  if (hasTimeConstraint) {
    const pbl = byId.get("project-based-learning");
    pbl.fitScore -= 20;
    pbl.exclusionNote = "Excluded because stated time constraints make extended project cycles unrealistic.";
  }
  if (isLargeCohort) {
    const pbl = byId.get("project-based-learning");
    pbl.fitScore -= 12;
  }
  const ranked = [...candidates].sort((a, b) => b.fitScore - a.fitScore);
  const selectedCount = ranked[3] && ranked[3].fitScore >= 72 ? 4 : ranked[2] && ranked[2].fitScore >= 60 ? 3 : 2;
  const selectedFrameworks = ranked.slice(0, selectedCount).map((item) => ({
    id: item.id,
    name: item.name,
    fitScore: Math.min(100, Math.max(0, item.fitScore)),
    summary: item.summary,
    reasons: item.reasons.length > 0 ? item.reasons : [`Strong baseline match for ${learnerLevel} learners in ${deliveryFormat} delivery.`],
    recommendedMethodIds: item.recommendedMethodIds
  }));
  const notAppliedFrameworks = ranked.slice(selectedCount).map((item) => ({
    id: item.id,
    name: item.name,
    fitScore: Math.min(100, Math.max(0, item.fitScore)),
    whyExcluded: item.exclusionNote
  }));
  const recommendedMethodIds = Array.from(
    new Set(selectedFrameworks.flatMap((fw) => fw.recommendedMethodIds))
  ).slice(0, 4);
  return {
    parametersUsed: {
      objectiveFocus,
      learnerLevel,
      contentNature,
      deliveryFormat,
      objectiveCount: objectivesAudit.totalObjectives
    },
    selectedFrameworks,
    notAppliedFrameworks,
    recommendedMethodIds,
    selectivePolicyNote: "Only the highest-fit frameworks are recommended for this project; applying all frameworks simultaneously adds unnecessary complexity."
  };
}
function extractKeywords(text2) {
  const stopWords = /* @__PURE__ */ new Set([
    "the",
    "and",
    "for",
    "with",
    "that",
    "this",
    "from",
    "into",
    "will",
    "able",
    "their",
    "learners",
    "students",
    "given",
    "les",
    "des",
    "pour",
    "avec",
    "dans",
    "sur",
    "une",
    "par",
    "\u0645\u0646",
    "\u0641\u064A",
    "\u0639\u0644\u0649",
    "\u0625\u0644\u0649",
    "\u0639\u0646",
    "\u0627\u0644\u062A\u064A",
    "\u0627\u0644\u0630\u064A"
  ]);
  const tokens = text2.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length >= 4 && !stopWords.has(w));
  return new Set(tokens);
}
function hasOverlap(a, b) {
  for (const token of a) {
    if (b.has(token)) return true;
  }
  return false;
}
async function checkInstructionalAlignment(projectId, ownerId, options = {}) {
  await assertProjectOwner(projectId, ownerId);
  const [objectives, modules, sessions, contents, contentSections, activities, assessments2] = await Promise.all([
    db.select().from(schema_exports.learningObjectives).where(
      and7(
        eq8(schema_exports.learningObjectives.projectId, projectId),
        eq8(schema_exports.learningObjectives.ownerId, ownerId)
      )
    ),
    db.select().from(schema_exports.courseModules).where(
      and7(
        eq8(schema_exports.courseModules.projectId, projectId),
        eq8(schema_exports.courseModules.ownerId, ownerId)
      )
    ),
    db.select().from(schema_exports.courseSessions).where(
      and7(
        eq8(schema_exports.courseSessions.projectId, projectId),
        eq8(schema_exports.courseSessions.ownerId, ownerId)
      )
    ),
    db.select().from(schema_exports.learningContents).where(
      and7(
        eq8(schema_exports.learningContents.projectId, projectId),
        eq8(schema_exports.learningContents.ownerId, ownerId)
      )
    ),
    db.select().from(schema_exports.learningContentSections).where(
      and7(
        eq8(schema_exports.learningContentSections.projectId, projectId),
        eq8(schema_exports.learningContentSections.ownerId, ownerId)
      )
    ),
    db.select().from(schema_exports.learningActivities).where(
      and7(
        eq8(schema_exports.learningActivities.projectId, projectId),
        eq8(schema_exports.learningActivities.ownerId, ownerId)
      )
    ),
    db.select().from(schema_exports.assessments).where(
      and7(eq8(schema_exports.assessments.projectId, projectId), eq8(schema_exports.assessments.ownerId, ownerId))
    )
  ]);
  const totalContentItems = contents.length + contentSections.length;
  const counts = {
    objectives: objectives.length,
    modules: modules.length,
    sessions: sessions.length,
    contents: totalContentItems,
    activities: activities.length,
    assessments: assessments2.length
  };
  const findings = [];
  const recommendations = [];
  const contentCorpus = extractKeywords(
    [
      ...contents.map((c) => `${c.title} ${c.contentBody}`),
      ...contentSections.map((c) => `${c.heading} ${c.explanation} ${c.keyTakeaway}`),
      ...sessions.map((s) => `${s.title} ${(s.learningOutcomes ?? []).join(" ")}`)
    ].join(" ")
  );
  const activityCorpus = extractKeywords(
    activities.map((a) => `${a.title} ${a.instructions} ${a.expectedOutput}`).join(" ")
  );
  const assessmentCorpus = extractKeywords(
    assessments2.map((a) => `${a.title} ${a.linkedOutcome} ${a.criteria}`).join(" ")
  );
  let objContentScore = 0;
  if (objectives.length === 0) {
    findings.push({
      id: "align-no-objectives",
      severity: "high",
      category: "objectives",
      message: "No approved learning objectives exist yet.",
      recommendation: "Define measurable learning objectives before validating alignment."
    });
    recommendations.push({
      area: "objectives",
      action: "Create measurable learning objectives using Revised Bloom verbs."
    });
  } else if (totalContentItems === 0) {
    objContentScore = 20;
    findings.push({
      id: "align-no-content",
      severity: "high",
      category: "content",
      message: "Course content has not been added to address the saved objectives.",
      recommendation: "Add lesson content mapped directly to each learning objective."
    });
    recommendations.push({
      area: "content",
      action: "Author session content covering every saved learning objective."
    });
  } else {
    const covered = objectives.filter(
      (obj) => hasOverlap(
        extractKeywords(`${obj.actionVerb} ${obj.expectedPerformance} ${obj.statement}`),
        contentCorpus
      )
    ).length;
    objContentScore = Math.round(covered / objectives.length * 100);
    if (covered < objectives.length) {
      findings.push({
        id: "align-uncovered-objectives-content",
        severity: covered === 0 ? "high" : "medium",
        category: "content",
        message: `${objectives.length - covered} of ${objectives.length} objective(s) lack clear topical coverage in course content.`,
        recommendation: "Add explanations or examples referencing the uncovered objective concepts."
      });
      recommendations.push({
        area: "content",
        action: "Expand course content to explicitly teach each remaining objective."
      });
    }
  }
  let sessionsScore = 0;
  if (sessions.length === 0) {
    findings.push({
      id: "align-no-sessions",
      severity: "high",
      category: "architecture",
      message: "No course sessions are defined yet.",
      recommendation: "Build modules and timed sessions in Learning Architect."
    });
    recommendations.push({
      area: "architecture",
      action: "Add modules and sessions with explicit learning outcomes."
    });
  } else {
    const sessionsWithOutcomes = sessions.filter(
      (s) => Array.isArray(s.learningOutcomes) && s.learningOutcomes.some((o) => o.trim().length > 0)
    ).length;
    sessionsScore = Math.round(sessionsWithOutcomes / sessions.length * 100);
    if (sessionsWithOutcomes < sessions.length) {
      findings.push({
        id: "align-sessions-without-outcomes",
        severity: sessionsWithOutcomes === 0 ? "high" : "medium",
        category: "architecture",
        message: `${sessions.length - sessionsWithOutcomes} of ${sessions.length} session(s) do not list learning outcomes.`,
        recommendation: "Assign specific session-level outcomes aligned with project objectives."
      });
      recommendations.push({
        area: "architecture",
        action: "Document intended learning outcomes on every session."
      });
    }
  }
  let activitiesScore = 0;
  if (objectives.length === 0 || activities.length === 0) {
    findings.push({
      id: "align-no-activities",
      severity: "high",
      category: "activities",
      message: activities.length === 0 ? "No learning activities exist to let learners practice target outcomes." : "Activities cannot be verified because no learning objectives exist.",
      recommendation: "Create active practice tasks aligned to each objective."
    });
    recommendations.push({
      area: "activities",
      action: "Add guided practice activities tied to your learning objectives."
    });
  } else {
    const practiced = objectives.filter(
      (obj) => hasOverlap(
        extractKeywords(`${obj.actionVerb} ${obj.expectedPerformance} ${obj.statement}`),
        activityCorpus
      )
    ).length;
    activitiesScore = Math.max(25, Math.round(practiced / objectives.length * 100));
    if (practiced < objectives.length) {
      findings.push({
        id: "align-activities-gap",
        severity: "medium",
        category: "activities",
        message: `${objectives.length - practiced} of ${objectives.length} objective(s) lack clearly aligned practice activities.`,
        recommendation: "Ensure learners practice each performance verb before graded assessment."
      });
      recommendations.push({
        area: "activities",
        action: "Include practice exercises or labs for every uncovered objective."
      });
    }
  }
  let assessmentsScore = 0;
  if (objectives.length === 0 || assessments2.length === 0) {
    findings.push({
      id: "align-no-assessments",
      severity: "high",
      category: "assessments",
      message: assessments2.length === 0 ? "No assessments have been configured to measure intended outcomes." : "Assessments cannot be verified because no learning objectives exist.",
      recommendation: "Add formative and summative assessments linked to specific learning outcomes."
    });
    recommendations.push({
      area: "assessments",
      action: "Configure assessments with clear linked outcomes and grading criteria."
    });
  } else {
    const assessed = objectives.filter(
      (obj) => hasOverlap(
        extractKeywords(`${obj.actionVerb} ${obj.expectedPerformance} ${obj.statement}`),
        assessmentCorpus
      )
    ).length;
    const totalWeight = assessments2.reduce((sum, a) => sum + (a.weightPercent || 0), 0);
    const hasLinkedOutcome = assessments2.some((a) => (a.linkedOutcome ?? "").trim().length > 0);
    assessmentsScore = Math.round(assessed / objectives.length * 100);
    if (!hasLinkedOutcome) {
      assessmentsScore = Math.max(0, assessmentsScore - 20);
      findings.push({
        id: "align-assessment-unlinked",
        severity: "medium",
        category: "assessments",
        message: "Assessments do not explicitly specify a linked learning outcome.",
        recommendation: "Populate the linked outcome field on each assessment item."
      });
    }
    if (totalWeight > 0 && totalWeight !== 100) {
      findings.push({
        id: "align-assessment-weight",
        severity: "low",
        category: "assessments",
        message: `Assessment weights currently total ${totalWeight}% instead of 100%.`,
        recommendation: "Balance assessment weights to sum cleanly to 100% if graded."
      });
    }
    if (assessed < objectives.length) {
      findings.push({
        id: "align-assessment-gap",
        severity: assessed === 0 ? "high" : "medium",
        category: "assessments",
        message: `${objectives.length - assessed} of ${objectives.length} objective(s) are not clearly measured by an assessment.`,
        recommendation: "Verify every learning objective is covered by at least one assessment task."
      });
    }
  }
  const checks = [
    {
      key: "objectives-content",
      label: "Objectives addressed by course content",
      passed: objContentScore >= 75,
      score: objContentScore,
      detail: `${counts.objectives} objective(s) checked against ${counts.contents} content item(s).`
    },
    {
      key: "sessions-outcomes",
      label: "Sessions support intended outcomes",
      passed: sessionsScore >= 75,
      score: sessionsScore,
      detail: `${counts.sessions} session(s) across ${counts.modules} module(s).`
    },
    {
      key: "activities-practice",
      label: "Activities provide practice opportunities",
      passed: activitiesScore >= 75,
      score: activitiesScore,
      detail: `${counts.activities} practice activity item(s) checked.`
    },
    {
      key: "assessments-outcomes",
      label: "Assessments measure intended outcomes",
      passed: assessmentsScore >= 75,
      score: assessmentsScore,
      detail: `${counts.assessments} assessment item(s) checked.`
    }
  ];
  const alignmentScore = Math.round(
    checks.reduce((sum, c) => sum + c.score, 0) / checks.length
  );
  const hasHighSeverity = findings.some((f) => f.severity === "high");
  let validationStatus = "unvalidated";
  if (counts.objectives === 0 && counts.sessions === 0) {
    validationStatus = "unvalidated";
  } else if (hasHighSeverity || alignmentScore < 75) {
    validationStatus = "needs_review";
  } else {
    validationStatus = "validated";
  }
  let savedReportId = null;
  if (options.saveReport) {
    const report = await createQualityReport(projectId, ownerId, {
      alignmentScore,
      findings: findings.map((f) => ({ ...f })),
      recommendations: recommendations.map((r) => ({ ...r }))
    });
    savedReportId = report.id;
  }
  return {
    projectId,
    alignmentScore,
    validationStatus,
    checks,
    findings,
    recommendations,
    counts,
    checkedAt: (/* @__PURE__ */ new Date()).toISOString(),
    savedReportId
  };
}
var VAGUE_VERBS_BY_LANG, BLOOM_VERBS, SUGGESTED_REPLACEMENTS;
var init_instructionalDesignEngine = __esm({
  "server/services/instructionalDesignEngine.ts"() {
    init_client();
    init_courseDesignService();
    init_domainExtrasService();
    init_projectService();
    VAGUE_VERBS_BY_LANG = {
      en: [
        "understand",
        "know",
        "learn",
        "appreciate",
        "be familiar with",
        "familiarize",
        "become aware",
        "be aware",
        "grasp",
        "comprehend",
        "study",
        "master",
        "realize",
        "believe"
      ],
      fr: [
        "comprendre",
        "savoir",
        "conna\xEEtre",
        "connaitre",
        "apprendre",
        "appr\xE9cier",
        "apprecier",
        "se familiariser",
        "ma\xEEtriser",
        "maitriser",
        "\xE9tudier",
        "etudier",
        "assimiler"
      ],
      ar: [
        "\u064A\u0641\u0647\u0645",
        "\u064A\u0639\u0631\u0641",
        "\u064A\u062A\u0639\u0644\u0645",
        "\u064A\u062A\u0639\u0644\u0651\u0645",
        "\u064A\u0644\u0645",
        "\u064A\u0644\u0645\u0651",
        "\u064A\u0633\u062A\u0648\u0639\u0628",
        "\u064A\u062F\u0631\u0643",
        "\u064A\u0642\u062F\u0651\u0631",
        "\u064A\u0642\u062F\u0631",
        "\u064A\u062A\u0639\u0631\u0641",
        "\u064A\u062F\u0631\u0633"
      ]
    };
    BLOOM_VERBS = {
      remember: [
        "define",
        "list",
        "recall",
        "identify",
        "name",
        "label",
        "state",
        "recognize",
        "d\xE9finir",
        "lister",
        "identifier",
        "nommer",
        "citer",
        "\u064A\u0639\u0631\u0651\u0641",
        "\u064A\u0639\u062F\u062F",
        "\u064A\u062D\u062F\u062F",
        "\u064A\u0633\u0645\u064A",
        "\u064A\u0630\u0643\u0631"
      ],
      understand: [
        "explain",
        "summarize",
        "classify",
        "paraphrase",
        "interpret",
        "illustrate",
        "compare",
        "describe",
        "expliquer",
        "r\xE9sumer",
        "classer",
        "interpr\xE9ter",
        "illustrer",
        "comparer",
        "d\xE9crire",
        "\u064A\u0634\u0631\u062D",
        "\u064A\u0644\u062E\u0635",
        "\u064A\u0635\u0646\u0641",
        "\u064A\u0641\u0633\u0631",
        "\u064A\u0642\u0627\u0631\u0646",
        "\u064A\u0635\u0641"
      ],
      apply: [
        "apply",
        "demonstrate",
        "implement",
        "execute",
        "solve",
        "use",
        "operate",
        "calculate",
        "perform",
        "appliquer",
        "d\xE9montrer",
        "mettre en \u0153uvre",
        "ex\xE9cuter",
        "r\xE9soudre",
        "utiliser",
        "calculer",
        "r\xE9aliser",
        "\u064A\u0637\u0628\u0642",
        "\u064A\u0628\u0631\u0647\u0646",
        "\u064A\u0646\u0641\u0630",
        "\u064A\u062D\u0644",
        "\u064A\u0633\u062A\u062E\u062F\u0645",
        "\u064A\u062D\u0633\u0628",
        "\u064A\u0624\u062F\u064A"
      ],
      analyze: [
        "analyze",
        "analyse",
        "differentiate",
        "organize",
        "deconstruct",
        "examine",
        "diagnose",
        "contrast",
        "distinguish",
        "analyser",
        "diff\xE9rencier",
        "organiser",
        "examiner",
        "diagnostiquer",
        "distinguer",
        "\u064A\u062D\u0644\u0644",
        "\u064A\u0645\u064A\u0632",
        "\u064A\u0646\u0638\u0645",
        "\u064A\u0641\u062D\u0635",
        "\u064A\u0634\u062E\u0635",
        "\u064A\u0641\u0631\u0642"
      ],
      evaluate: [
        "evaluate",
        "assess",
        "critique",
        "justify",
        "appraise",
        "judge",
        "prioritize",
        "recommend",
        "defend",
        "\xE9valuer",
        "critiquer",
        "justifier",
        "juger",
        "prioriser",
        "recommander",
        "d\xE9fendre",
        "\u064A\u0642\u064A\u0645",
        "\u064A\u0646\u0642\u062F",
        "\u064A\u0628\u0631\u0631",
        "\u064A\u062D\u0643\u0645",
        "\u064A\u0648\u0635\u064A",
        "\u064A\u062F\u0627\u0641\u0639"
      ],
      create: [
        "create",
        "design",
        "develop",
        "formulate",
        "construct",
        "synthesize",
        "produce",
        "propose",
        "assemble",
        "compose",
        "cr\xE9er",
        "concevoir",
        "d\xE9velopper",
        "formuler",
        "construire",
        "synth\xE9tiser",
        "produire",
        "proposer",
        "\u064A\u0635\u0645\u0645",
        "\u064A\u0637\u0648\u0631",
        "\u064A\u0635\u0648\u063A",
        "\u064A\u0628\u0646\u064A",
        "\u064A\u0631\u0643\u0628",
        "\u064A\u0646\u062A\u062C",
        "\u064A\u0642\u062A\u0631\u062D"
      ]
    };
    SUGGESTED_REPLACEMENTS = {
      cognitive: {
        en: ["Explain", "Apply", "Analyze", "Compare", "Evaluate", "Design", "Justify"],
        fr: ["Expliquer", "Appliquer", "Analyser", "Comparer", "\xC9valuer", "Concevoir", "Justifier"],
        ar: ["\u064A\u0634\u0631\u062D", "\u064A\u0637\u0628\u0642", "\u064A\u062D\u0644\u0644", "\u064A\u0642\u0627\u0631\u0646", "\u064A\u0642\u064A\u0651\u0645", "\u064A\u0635\u0645\u0645", "\u064A\u0628\u0631\u0631"]
      },
      affective: {
        en: ["Advocate", "Collaborate", "Defend", "Demonstrate", "Prioritize", "Resolve"],
        fr: ["D\xE9fendre", "Collaborer", "D\xE9montrer", "Prioriser", "Respecter", "R\xE9soudre"],
        ar: ["\u064A\u062F\u0627\u0641\u0639", "\u064A\u062A\u0639\u0627\u0648\u0646", "\u064A\u0628\u0631\u0647\u0646", "\u064A\u0631\u062A\u0628 \u0627\u0644\u0623\u0648\u0644\u0648\u064A\u0627\u062A", "\u064A\u062D\u062A\u0631\u0645", "\u064A\u062D\u0644"]
      },
      psychomotor: {
        en: ["Perform", "Assemble", "Calibrate", "Execute", "Operate", "Demonstrate"],
        fr: ["R\xE9aliser", "Assembler", "Calibrer", "Ex\xE9cuter", "Manipuler", "D\xE9montrer"],
        ar: ["\u064A\u0624\u062F\u064A", "\u064A\u0631\u0643\u0628", "\u064A\u0639\u0627\u064A\u0631", "\u064A\u0646\u0641\u0630", "\u064A\u0634\u063A\u0644", "\u064A\u0628\u0631\u0647\u0646"]
      }
    };
  }
});

// server/services/qualityAssuranceEngine.ts
var qualityAssuranceEngine_exports = {};
__export(qualityAssuranceEngine_exports, {
  analyzeProjectQuality: () => analyzeProjectQuality,
  formatQualityReportExport: () => formatQualityReportExport,
  listDependencyAlerts: () => listDependencyAlerts,
  recordObjectiveChangeDependencies: () => recordObjectiveChangeDependencies,
  resolveDependencyAlert: () => resolveDependencyAlert
});
import { and as and19, asc as asc10, desc as desc9, eq as eq20 } from "drizzle-orm";
function extractKeywords2(text2) {
  const tokens = text2.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
  return new Set(tokens);
}
function hasKeywordOverlap(a, b) {
  for (const token of a) {
    if (b.has(token)) return true;
  }
  return false;
}
function pointsForStatus(status3) {
  if (status3 === "Satisfactory") return 100;
  if (status3 === "Needs Improvement") return 50;
  if (status3 === "Missing Information") return 0;
  return null;
}
function computeScoreCalculation(dimensions) {
  let satisfactory = 0;
  let needsImprovement = 0;
  let missingInformation = 0;
  let notApplicable = 0;
  let totalPointsEarned = 0;
  for (const dim of dimensions) {
    if (dim.status === "Satisfactory") {
      satisfactory += 1;
      totalPointsEarned += 100;
    } else if (dim.status === "Needs Improvement") {
      needsImprovement += 1;
      totalPointsEarned += 50;
    } else if (dim.status === "Missing Information") {
      missingInformation += 1;
    } else {
      notApplicable += 1;
    }
  }
  const applicable = satisfactory + needsImprovement + missingInformation;
  const maxPossiblePoints = applicable * 100;
  const score = applicable === 0 ? 0 : Math.round(totalPointsEarned / applicable);
  return {
    score,
    formula: "Quality Score = Round(Sum of applicable dimension points \xF7 Count of applicable dimensions). Not Applicable dimensions are excluded from the denominator.",
    scoringScale: {
      Satisfactory: 100,
      "Needs Improvement": 50,
      "Missing Information": 0,
      "Not Applicable": "Excluded from denominator"
    },
    counts: {
      satisfactory,
      needsImprovement,
      missingInformation,
      notApplicable,
      applicable,
      total: dimensions.length
    },
    totalPointsEarned,
    maxPossiblePoints
  };
}
async function analyzeProjectQuality(projectId, ownerId, options = {}) {
  const project = await assertProjectOwner(projectId, ownerId);
  const lang = ["en", "fr", "ar"].includes(project.instructionLanguage) ? project.instructionLanguage : "en";
  const [
    needsRows,
    objectives,
    modules,
    sessions,
    contents,
    contentSections,
    activities,
    assessments2,
    methodologyRows,
    resources,
    dependencyEntries
  ] = await Promise.all([
    db.select().from(schema_exports.needsAnalyses).where(and19(eq20(schema_exports.needsAnalyses.projectId, projectId), eq20(schema_exports.needsAnalyses.ownerId, ownerId))).limit(1),
    db.select().from(schema_exports.learningObjectives).where(and19(eq20(schema_exports.learningObjectives.projectId, projectId), eq20(schema_exports.learningObjectives.ownerId, ownerId))).orderBy(asc10(schema_exports.learningObjectives.sortOrder), asc10(schema_exports.learningObjectives.id)),
    db.select().from(schema_exports.courseModules).where(and19(eq20(schema_exports.courseModules.projectId, projectId), eq20(schema_exports.courseModules.ownerId, ownerId))).orderBy(asc10(schema_exports.courseModules.sequenceOrder)),
    db.select().from(schema_exports.courseSessions).where(and19(eq20(schema_exports.courseSessions.projectId, projectId), eq20(schema_exports.courseSessions.ownerId, ownerId))).orderBy(asc10(schema_exports.courseSessions.sequenceOrder)),
    db.select().from(schema_exports.learningContents).where(and19(eq20(schema_exports.learningContents.projectId, projectId), eq20(schema_exports.learningContents.ownerId, ownerId))),
    db.select().from(schema_exports.learningContentSections).where(and19(eq20(schema_exports.learningContentSections.projectId, projectId), eq20(schema_exports.learningContentSections.ownerId, ownerId))),
    db.select().from(schema_exports.learningActivities).where(and19(eq20(schema_exports.learningActivities.projectId, projectId), eq20(schema_exports.learningActivities.ownerId, ownerId))),
    db.select().from(schema_exports.assessments).where(and19(eq20(schema_exports.assessments.projectId, projectId), eq20(schema_exports.assessments.ownerId, ownerId))),
    db.select().from(schema_exports.instructionalMethodologies).where(and19(eq20(schema_exports.instructionalMethodologies.projectId, projectId), eq20(schema_exports.instructionalMethodologies.ownerId, ownerId))).limit(1),
    db.select().from(schema_exports.learningResources).where(and19(eq20(schema_exports.learningResources.projectId, projectId), eq20(schema_exports.learningResources.ownerId, ownerId))),
    db.select().from(schema_exports.improvementEntries).where(and19(eq20(schema_exports.improvementEntries.projectId, projectId), eq20(schema_exports.improvementEntries.ownerId, ownerId), eq20(schema_exports.improvementEntries.source, "qa-dependency"), eq20(schema_exports.improvementEntries.status, "planned")))
  ]);
  const needs = needsRows[0] ?? null;
  const needsMeta = project.needsAnalysisData ?? {};
  const methodology = methodologyRows[0] ?? null;
  const totalContentItems = contents.length + contentSections.length;
  const contentCorpus = extractKeywords2([
    ...contents.map((c) => `${c.title} ${c.contentBody}`),
    ...contentSections.map((c) => `${c.heading} ${c.explanation} ${c.keyTakeaway}`),
    ...resources.map((r) => `${r.title} ${r.content}`),
    ...sessions.map((s) => `${s.title} ${(s.learningOutcomes ?? []).join(" ")}`)
  ].join(" "));
  const activityCorpus = extractKeywords2(
    activities.map((a) => `${a.title} ${a.instructions} ${a.expectedOutput}`).join(" ")
  );
  const assessmentCorpus = extractKeywords2(
    assessments2.map((a) => `${a.title} ${a.linkedOutcome} ${a.criteria} ${a.instructions}`).join(" ")
  );
  const subjectKeywords = extractKeywords2(`${project.title} ${project.subject} ${project.description}`);
  const objectivesWithoutContent = [];
  const objectivesWithoutActivities = [];
  const objectivesWithoutAssessments = [];
  for (const obj of objectives) {
    const objKeys = extractKeywords2(`${obj.actionVerb} ${obj.expectedPerformance} ${obj.statement}`);
    const ref = {
      id: obj.id,
      actionVerb: obj.actionVerb,
      statement: obj.statement || `${obj.actionVerb} ${obj.expectedPerformance}`
    };
    if (totalContentItems + resources.length === 0 || !hasKeywordOverlap(objKeys, contentCorpus)) {
      objectivesWithoutContent.push(ref);
    }
    if (activities.length === 0 || !hasKeywordOverlap(objKeys, activityCorpus)) {
      objectivesWithoutActivities.push(ref);
    }
    if (assessments2.length === 0 || !hasKeywordOverlap(objKeys, assessmentCorpus)) {
      objectivesWithoutAssessments.push(ref);
    }
  }
  const dimensions = [];
  const pushDim = (id, dimension, status3, finding, explanation, evidence, recommendedImprovement, priority) => {
    dimensions.push({
      id,
      dimension,
      status: status3,
      finding,
      explanation,
      evidence,
      recommendedImprovement,
      priority,
      points: pointsForStatus(status3)
    });
  };
  if (!needs) {
    pushDim(
      "needs-analysis-completeness",
      "Needs-analysis completeness",
      "Missing Information",
      "No needs analysis record has been saved for this project.",
      "A complete needs analysis anchors objectives, pacing, and learner support in real evidence.",
      "0 saved needs_analyses records.",
      "Complete and save the Needs Analysis studio fields including learner profile, prior knowledge, gaps, constraints, and resources.",
      "high"
    );
  } else {
    const needsEval = evaluateNeedsAnalysis({
      learnerProfile: needs.learnerProfile,
      priorKnowledge: needs.priorKnowledge,
      learningGaps: needs.learningGaps,
      requiredCompetencies: String(needsMeta.requiredCompetencies ?? ""),
      learningContext: needs.learningContext,
      constraints: needs.constraints,
      availableResources: needs.availableResources
    });
    const status3 = needsEval.status === "ready" ? "Satisfactory" : "Needs Improvement";
    pushDim(
      "needs-analysis-completeness",
      "Needs-analysis completeness",
      status3,
      `Needs analysis completeness is ${needsEval.completenessScore}%.`,
      needsEval.gapCompetencyAligned ? "Learning gaps and required competencies are both documented." : "Learning gaps and required competencies are not yet fully linked.",
      `Missing: ${needsEval.missingFields.length > 0 ? needsEval.missingFields.join(", ") : "none"}. Brief: ${needsEval.weakFields.length > 0 ? needsEval.weakFields.join(", ") : "none"}.`,
      needsEval.recommendations[0] ?? "Maintain periodic updates as learner cohorts change.",
      status3 === "Satisfactory" ? "low" : "medium"
    );
  }
  if (objectives.length === 0) {
    pushDim(
      "objective-clarity",
      "Learning objective clarity",
      "Missing Information",
      "No approved learning objectives are saved.",
      "Course design requires clear, unambiguous statements of expected learner outcomes.",
      "0 saved learning objectives.",
      "Add at least one complete learning objective with action verb, performance, and conditions.",
      "high"
    );
  } else {
    const incompleteClarity = objectives.filter(
      (o) => !o.actionVerb.trim() || o.expectedPerformance.trim().length < 10 || !o.conditions.trim()
    );
    const status3 = incompleteClarity.length === 0 ? "Satisfactory" : "Needs Improvement";
    pushDim(
      "objective-clarity",
      "Learning objective clarity",
      status3,
      incompleteClarity.length === 0 ? `All ${objectives.length} objective(s) specify action, performance, and conditions.` : `${incompleteClarity.length} of ${objectives.length} objective(s) lack clear performance detail or conditions.`,
      "Clear objectives tell learners and evaluators exactly what must be demonstrated and under what context.",
      `Checked ${objectives.length} saved objectives; ${incompleteClarity.length} flagged.`,
      incompleteClarity.length === 0 ? "Keep statements concise and learner-centered." : "Specify missing conditions or sharpen the expected performance clause.",
      status3 === "Satisfactory" ? "low" : "high"
    );
  }
  if (objectives.length === 0) {
    pushDim(
      "objective-measurability",
      "Objective measurability",
      "Missing Information",
      "Cannot assess measurability without saved objectives.",
      "Revised Bloom taxonomy checks require concrete observable verbs and success criteria.",
      "0 saved objectives.",
      "Create objectives using observable Bloom action verbs (avoid understand/know/learn).",
      "high"
    );
  } else {
    const validations = objectives.map(
      (o) => validateBloomObjective({
        actionVerb: o.actionVerb,
        expectedPerformance: o.expectedPerformance,
        domain: o.domain ?? "cognitive",
        conditions: o.conditions,
        criteriaForSuccess: o.criteriaForSuccess,
        language: lang
      })
    );
    const vagueCount = validations.filter((v) => v.hasVagueVerb).length;
    const unmeasurableCount = validations.filter((v) => !v.isMeasurable).length;
    const status3 = vagueCount === 0 && unmeasurableCount === 0 ? "Satisfactory" : "Needs Improvement";
    pushDim(
      "objective-measurability",
      "Objective measurability",
      status3,
      status3 === "Satisfactory" ? `All ${objectives.length} objective(s) pass Revised Bloom measurability checks.` : `${unmeasurableCount} objective(s) are not yet measurable (${vagueCount} use vague verbs).`,
      "Observable verbs and explicit success criteria allow objective assessment.",
      `Vague verbs found: ${vagueCount}. Missing success criteria or brief performance: ${unmeasurableCount}.`,
      status3 === "Satisfactory" ? "Maintain a balanced spread across Bloom levels matching course difficulty." : "Replace vague verbs with observable alternatives and add explicit success criteria.",
      vagueCount > 0 ? "high" : status3 === "Satisfactory" ? "low" : "medium"
    );
  }
  if (modules.length === 0) {
    pushDim(
      "course-structure-coherence",
      "Course structure coherence",
      "Missing Information",
      "No course modules exist yet.",
      "A coherent architecture organizes content into sequenced modules and timed sessions.",
      "0 modules, 0 sessions.",
      "Create modules and break them down into timed sessions with outcomes.",
      "high"
    );
  } else {
    const sessionsByModule = /* @__PURE__ */ new Map();
    for (const s of sessions) {
      sessionsByModule.set(s.moduleId, (sessionsByModule.get(s.moduleId) ?? 0) + 1);
    }
    const emptyModules = modules.filter((m) => (sessionsByModule.get(m.id) ?? 0) === 0);
    const sessionsMissingDuration = sessions.filter((s) => !s.durationMinutes || s.durationMinutes <= 0);
    const status3 = emptyModules.length === 0 && sessions.length > 0 && sessionsMissingDuration.length === 0 ? "Satisfactory" : "Needs Improvement";
    pushDim(
      "course-structure-coherence",
      "Course structure coherence",
      status3,
      status3 === "Satisfactory" ? `${modules.length} module(s) and ${sessions.length} timed session(s) are coherently structured.` : `Structural gaps found: ${emptyModules.length} empty module(s), ${sessionsMissingDuration.length} session(s) without duration.`,
      "Empty modules or missing durations hinder learner pacing and facilitator planning.",
      `${modules.length} module(s), ${sessions.length} session(s), total ${sessions.reduce((s, r) => s + (r.durationMinutes || 0), 0)} min.`,
      status3 === "Satisfactory" ? "Periodically verify total planned time against delivery calendar." : "Populate every module with timed sessions.",
      emptyModules.length > 0 ? "high" : "medium"
    );
  }
  if (totalContentItems === 0 && resources.length === 0) {
    pushDim(
      "content-relevance",
      "Content relevance",
      "Missing Information",
      "No teaching content or learning resources are saved.",
      "Content must directly support the stated subject and learner transformation.",
      "0 content items, 0 saved resources.",
      "Add session content or approved generated resources linked to your course objectives.",
      "high"
    );
  } else {
    const alignedToSubject = subjectKeywords.size === 0 || hasKeywordOverlap(subjectKeywords, contentCorpus);
    const status3 = alignedToSubject ? "Satisfactory" : "Needs Improvement";
    pushDim(
      "content-relevance",
      "Content relevance",
      status3,
      alignedToSubject ? "Saved content aligns topically with the project subject." : "Weak lexical overlap detected between saved content and project subject/description.",
      "Course readings, notes, and examples should visibly reinforce the core discipline.",
      `${totalContentItems} content item(s), ${resources.length} approved resource(s).`,
      alignedToSubject ? "Continue checking factual accuracy and up-to-date examples." : "Verify content headings and body text explicitly reflect the target subject concepts.",
      alignedToSubject ? "low" : "medium"
    );
  }
  if (sessions.length < 2) {
    pushDim(
      "instructional-sequencing",
      "Instructional sequencing",
      sessions.length === 0 ? "Missing Information" : "Not Applicable",
      sessions.length === 0 ? "No sessions exist to evaluate sequencing." : "Single-session project: multi-session progression is not applicable.",
      "Sequencing reviews require at least two ordered sessions to verify logical progression.",
      `${sessions.length} session(s) recorded.`,
      sessions.length === 0 ? "Add sequenced sessions across your modules." : "Within a single session, ensure opener -> instruction -> practice -> closure flow.",
      sessions.length === 0 ? "medium" : "low"
    );
  } else {
    const outcomesPopulated = sessions.filter(
      (s) => Array.isArray(s.learningOutcomes) && s.learningOutcomes.some((o) => o.trim())
    ).length;
    const status3 = outcomesPopulated === sessions.length ? "Satisfactory" : "Needs Improvement";
    pushDim(
      "instructional-sequencing",
      "Instructional sequencing",
      status3,
      status3 === "Satisfactory" ? `All ${sessions.length} sequenced sessions carry explicit outcomes.` : `${sessions.length - outcomesPopulated} of ${sessions.length} session(s) are missing outcomes needed to verify progression.`,
      "Explicit session outcomes let reviewers trace scaffolding from foundational to applied skills.",
      `${outcomesPopulated}/${sessions.length} sessions have documented learning outcomes.`,
      status3 === "Satisfactory" ? "Confirm prerequisite topics appear before complex application tasks." : "Add learning outcomes to each session in sequence order.",
      status3 === "Satisfactory" ? "low" : "medium"
    );
  }
  if (objectives.length === 0 || totalContentItems === 0 && resources.length === 0) {
    pushDim(
      "objective-content-alignment",
      "Objective-content alignment",
      "Missing Information",
      "Objectives or teaching content are missing.",
      "Every approved objective must be explicitly taught through course content or resources.",
      `${objectives.length} objective(s), ${totalContentItems + resources.length} content/resource item(s).`,
      "Add teaching content directly addressing each learning objective.",
      "high"
    );
  } else {
    const gapCount = objectivesWithoutContent.length;
    const status3 = gapCount === 0 ? "Satisfactory" : "Needs Improvement";
    pushDim(
      "objective-content-alignment",
      "Objective-content alignment",
      status3,
      gapCount === 0 ? "All approved objectives have related teaching content." : `${gapCount} objective(s) lack related teaching content.`,
      "Uncovered objectives leave learners without instructional scaffolding prior to practice or grading.",
      gapCount === 0 ? `${objectives.length}/${objectives.length} objectives matched.` : `Unmatched: ${objectivesWithoutContent.map((o) => o.actionVerb).join(", ")}.`,
      gapCount === 0 ? "Maintain links when revising objectives." : "Author content or resources covering the flagged objective(s).",
      gapCount === 0 ? "low" : "high"
    );
  }
  if (objectives.length === 0 || activities.length === 0) {
    pushDim(
      "objective-activity-alignment",
      "Objective-activity alignment",
      "Missing Information",
      "Objectives or learning activities are missing.",
      "Learners need guided practice aligned with each objective before assessment.",
      `${objectives.length} objective(s), ${activities.length} activity item(s).`,
      "Add practice activities targeting each approved objective.",
      "high"
    );
  } else {
    const gapCount = objectivesWithoutActivities.length;
    const status3 = gapCount === 0 ? "Satisfactory" : "Needs Improvement";
    pushDim(
      "objective-activity-alignment",
      "Objective-activity alignment",
      status3,
      gapCount === 0 ? "All approved objectives have aligned practice activities." : `${gapCount} objective(s) have no clearly linked practice activity.`,
      "Active practice turns conceptual understanding into observable competency.",
      `${objectives.length - gapCount}/${objectives.length} objectives matched against ${activities.length} activity item(s).`,
      gapCount === 0 ? "Review timing so learners have adequate practice duration." : "Add hands-on tasks or exercises addressing the uncovered objectives.",
      gapCount === 0 ? "low" : "high"
    );
  }
  if (objectives.length === 0 || assessments2.length === 0) {
    pushDim(
      "objective-assessment-alignment",
      "Objective-assessment alignment",
      "Missing Information",
      "Objectives or assessments are missing.",
      "Constructive alignment requires every objective to be measured by an explicit assessment.",
      `${objectives.length} objective(s), ${assessments2.length} assessment(s).`,
      "Configure assessments linked to every approved objective.",
      "high"
    );
  } else {
    const gapCount = objectivesWithoutAssessments.length;
    const status3 = gapCount === 0 ? "Satisfactory" : "Needs Improvement";
    pushDim(
      "objective-assessment-alignment",
      "Objective-assessment alignment",
      status3,
      gapCount === 0 ? "All approved objectives are measured by at least one assessment." : `${gapCount} objective(s) have no corresponding assessment.`,
      "Unassessed objectives leave mastery unverified.",
      `${objectives.length - gapCount}/${objectives.length} objectives matched against ${assessments2.length} assessment(s).`,
      gapCount === 0 ? "Verify assessment difficulty matches each objective Bloom level." : "Add or update assessment tasks to cover the unassessed objectives.",
      gapCount === 0 ? "low" : "high"
    );
  }
  if (assessments2.length === 0) {
    pushDim(
      "assessment-quality",
      "Assessment quality",
      "Missing Information",
      "No assessments are recorded.",
      "High-quality assessments specify clear criteria, linked outcomes, and balanced weighting.",
      "0 assessments.",
      "Create diagnostic, formative, or summative assessments with grading criteria.",
      "high"
    );
  } else {
    const missingCriteria = assessments2.filter((a) => !a.criteria.trim());
    const missingLink = assessments2.filter((a) => !a.linkedOutcome.trim());
    const totalWeight = assessments2.reduce((sum, a) => sum + (a.weightPercent || 0), 0);
    const weightIssue = totalWeight > 0 && totalWeight !== 100;
    const status3 = missingCriteria.length === 0 && missingLink.length === 0 && !weightIssue ? "Satisfactory" : "Needs Improvement";
    pushDim(
      "assessment-quality",
      "Assessment quality",
      status3,
      status3 === "Satisfactory" ? "Assessments include criteria, linked outcomes, and balanced weights." : `Issues found: ${missingCriteria.length} missing criteria, ${missingLink.length} unlinked, weight total ${totalWeight}%.`,
      "Transparent criteria and valid weighting support fair, consistent evaluation.",
      `${assessments2.length} assessment(s), total weight ${totalWeight}%.`,
      status3 === "Satisfactory" ? "Consider adding a rubric for complex performance tasks." : "Complete missing criteria/linked outcomes and balance weights to sum to 100%.",
      missingCriteria.length > 0 ? "high" : "medium"
    );
  }
  const selectedMethods = methodology?.selectedMethods ?? [];
  const activeMethods = selectedMethods.filter(
    (m) => ["active-learning", "problem-based", "case-based", "inquiry", "collaborative", "experiential", "flipped"].includes(m)
  );
  if (activities.length === 0 && selectedMethods.length === 0) {
    pushDim(
      "learner-engagement",
      "Learner engagement",
      "Missing Information",
      "No activities or instructional methods have been selected yet.",
      "Engagement depends on active strategies rather than passive content delivery.",
      "0 activities, 0 methodology selections.",
      "Select active instructional methods and add participatory learner activities.",
      "medium"
    );
  } else {
    const status3 = activeMethods.length > 0 || activities.length >= 1 ? "Satisfactory" : "Needs Improvement";
    pushDim(
      "learner-engagement",
      "Learner engagement",
      status3,
      status3 === "Satisfactory" ? "Active learning evidence is present via methods or participatory activities." : "Selected approach appears largely passive with no interactive tasks.",
      "Active processing deepens retention and motivation.",
      `${activeMethods.length} active method(s), ${activities.length} activity item(s).`,
      status3 === "Satisfactory" ? "Balance instructor explanation with short check-ins or peer dialogue." : "Incorporate collaborative, case-based, or problem-solving activities.",
      status3 === "Satisfactory" ? "low" : "medium"
    );
  }
  const inclusionText = [
    needs?.learnerProfile ?? "",
    needs?.constraints ?? "",
    methodology?.contextConstraints ?? "",
    methodology?.rationale ?? "",
    project.learningConstraints ?? ""
  ].join(" ").toLowerCase();
  const hasInclusionEvidence = /(accessib|inclu|udl|universal design|divers|accommodat|caption|multimodal|bilingual|heterogen|إتاحة|وصول|شمول|تنوع)/i.test(
    inclusionText
  );
  if (!needs && !methodology) {
    pushDim(
      "accessibility-inclusion",
      "Accessibility and inclusion",
      "Missing Information",
      "Needs analysis and methodology notes are not yet recorded.",
      "Inclusion requires planning for diverse backgrounds, pacing, language, and accessibility.",
      "No learner profile or methodology context available.",
      "Document accessibility considerations, UDL options, or language support in Needs Analysis or Methodology.",
      "medium"
    );
  } else {
    pushDim(
      "accessibility-inclusion",
      "Accessibility and inclusion",
      hasInclusionEvidence ? "Satisfactory" : "Needs Improvement",
      hasInclusionEvidence ? "Accessibility or learner inclusion considerations are explicitly noted." : "No explicit accessibility or UDL considerations were found in saved records.",
      "Designing multiple means of representation and engagement removes avoidable barriers.",
      hasInclusionEvidence ? "Inclusion signals detected in project learner profile/constraints/methodology." : "Reviewed needs analysis, constraints, and methodology text; no explicit inclusion markers found.",
      hasInclusionEvidence ? "Verify exported handouts and slides maintain readable contrast and clear headings." : "Add explicit accessibility accommodations, captioning, or flexible representation notes.",
      hasInclusionEvidence ? "low" : "medium"
    );
  }
  const hasPracticalEvidence = activities.some((a) => a.expectedOutput.trim().length >= 5) || resources.some(
    (r) => ["case-study", "practical-exercise", "problem-solving-task", "worksheet", "classroom-activity"].includes(
      r.resourceType
    )
  );
  if (activities.length === 0 && resources.length === 0) {
    pushDim(
      "practical-application",
      "Practical application",
      "Missing Information",
      "No applied activities or practical resources exist yet.",
      "Real-world scenarios and concrete outputs help learners transfer knowledge to practice.",
      "0 activities, 0 resources.",
      "Add practical exercises, case studies, or activities with defined learner outputs.",
      "medium"
    );
  } else {
    pushDim(
      "practical-application",
      "Practical application",
      hasPracticalEvidence ? "Satisfactory" : "Needs Improvement",
      hasPracticalEvidence ? "Practical application tasks or expected learner outputs are documented." : "Activities exist, but expected outputs or applied resources are unspecified.",
      "Concrete deliverables strengthen transfer from theory to performance.",
      `${activities.filter((a) => a.expectedOutput.trim()).length}/${activities.length} activities define an expected output; ${resources.length} resource(s).`,
      hasPracticalEvidence ? "Keep examples realistic and clearly labeled when illustrative." : "Define concrete expected outputs for activities or add a case study/exercise.",
      hasPracticalEvidence ? "low" : "medium"
    );
  }
  const hasTitleAndSubject = project.title.trim().length >= 3 && project.subject.trim().length >= 2;
  const mismatchedResources = resources.filter((r) => r.language !== project.instructionLanguage);
  const untitledModules = modules.filter((m) => m.title.trim().length < 3);
  const status14 = hasTitleAndSubject && mismatchedResources.length === 0 && untitledModules.length === 0 ? "Satisfactory" : "Needs Improvement";
  pushDim(
    "language-consistency",
    "Language and consistency",
    status14,
    status14 === "Satisfactory" ? `Project metadata and ${resources.length} resource(s) are consistent with language "${project.instructionLanguage.toUpperCase()}".` : `Consistency issues: ${mismatchedResources.length} resource(s) use a different language than "${project.instructionLanguage.toUpperCase()}"; ${untitledModules.length} brief/untitled module(s).`,
    "Uniform language and clear naming lower cognitive load for learners and facilitators.",
    `Instruction language: ${project.instructionLanguage}. Resources checked: ${resources.length}.`,
    status14 === "Satisfactory" ? "Keep glossary terms consistent across sessions and assessments." : "Align resource languages intentionally or note bilingual intent explicitly.",
    status14 === "Satisfactory" ? "low" : "medium"
  );
  const scoreCalculation = computeScoreCalculation(dimensions);
  let savedReportId = null;
  if (options.saveReport) {
    const [saved] = await db.insert(schema_exports.qualityReports).values({
      projectId,
      ownerId,
      alignmentScore: scoreCalculation.score,
      findings: dimensions.map((d) => ({
        id: d.id,
        dimension: d.dimension,
        status: d.status,
        finding: d.finding,
        explanation: d.explanation,
        evidence: d.evidence,
        priority: d.priority,
        points: d.points
      })),
      recommendations: [
        {
          type: "score-calculation",
          ...scoreCalculation,
          disclaimer: NON_ACCREDITATION_DISCLAIMER,
          alignmentGaps: {
            objectivesWithoutContent,
            objectivesWithoutActivities,
            objectivesWithoutAssessments
          }
        },
        ...dimensions.filter((d) => d.status !== "Satisfactory" && d.status !== "Not Applicable").map((d) => ({
          dimensionId: d.id,
          dimension: d.dimension,
          priority: d.priority,
          recommendedImprovement: d.recommendedImprovement
        }))
      ]
    }).returning({ id: schema_exports.qualityReports.id });
    savedReportId = saved?.id ?? null;
  }
  return {
    projectId,
    projectTitle: project.title,
    generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
    disclaimer: NON_ACCREDITATION_DISCLAIMER,
    scoreCalculation,
    dimensions,
    alignmentGaps: {
      objectivesWithoutContent,
      objectivesWithoutActivities,
      objectivesWithoutAssessments
    },
    pendingDependencies: dependencyEntries.length,
    savedReportId
  };
}
async function recordObjectiveChangeDependencies(params) {
  const prevKeys = extractKeywords2(params.previousText);
  const newKeys = extractKeywords2(params.updatedText);
  const combinedKeys = /* @__PURE__ */ new Set([...prevKeys, ...newKeys]);
  const [sessions, activities, assessments2] = await Promise.all([
    db.select().from(schema_exports.courseSessions).where(and19(eq20(schema_exports.courseSessions.projectId, params.projectId), eq20(schema_exports.courseSessions.ownerId, params.ownerId))),
    db.select().from(schema_exports.learningActivities).where(and19(eq20(schema_exports.learningActivities.projectId, params.projectId), eq20(schema_exports.learningActivities.ownerId, params.ownerId))),
    db.select().from(schema_exports.assessments).where(and19(eq20(schema_exports.assessments.projectId, params.projectId), eq20(schema_exports.assessments.ownerId, params.ownerId)))
  ]);
  const flagged = [];
  for (const s of sessions) {
    const textKeys = extractKeywords2(`${s.title} ${(s.learningOutcomes ?? []).join(" ")}`);
    if (s.id === params.sessionId || hasKeywordOverlap(combinedKeys, textKeys)) {
      flagged.push({
        targetArea: `session:${s.id}`,
        title: `Review session: ${s.title}`,
        observation: `Linked approved objective #${params.objectiveId} was updated. Verify session outcomes and content still align.`
      });
    }
  }
  for (const a of activities) {
    const textKeys = extractKeywords2(`${a.title} ${a.instructions} ${a.expectedOutput}`);
    if (params.sessionId && a.sessionId === params.sessionId || hasKeywordOverlap(combinedKeys, textKeys)) {
      flagged.push({
        targetArea: `activity:${a.id}`,
        title: `Review activity: ${a.title}`,
        observation: `Linked approved objective #${params.objectiveId} was updated. Verify practice instructions and expected output still align.`
      });
    }
  }
  for (const asmt of assessments2) {
    const textKeys = extractKeywords2(`${asmt.title} ${asmt.linkedOutcome} ${asmt.criteria}`);
    if (params.sessionId && asmt.sessionId === params.sessionId || hasKeywordOverlap(combinedKeys, textKeys)) {
      flagged.push({
        targetArea: `assessment:${asmt.id}`,
        title: `Review assessment: ${asmt.title}`,
        observation: `Linked approved objective #${params.objectiveId} was updated. Verify assessment criteria and linked outcome still measure it.`
      });
    }
  }
  for (const item of flagged) {
    await db.insert(schema_exports.improvementEntries).values({
      projectId: params.projectId,
      ownerId: params.ownerId,
      entryType: "feedback",
      source: "qa-dependency",
      title: item.title,
      targetArea: item.targetArea,
      priority: "high",
      status: "planned",
      observation: item.observation,
      reflection: `Objective changed from "${params.previousText.slice(0, 140)}" to "${params.updatedText.slice(0, 140)}".`,
      decision: ""
    });
  }
  return flagged.length;
}
async function listDependencyAlerts(projectId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    return await db.select().from(schema_exports.improvementEntries).where(
      and19(
        eq20(schema_exports.improvementEntries.projectId, projectId),
        eq20(schema_exports.improvementEntries.ownerId, ownerId),
        eq20(schema_exports.improvementEntries.source, "qa-dependency")
      )
    ).orderBy(desc9(schema_exports.improvementEntries.createdAt));
  } catch (err) {
    handleDbError("qualityAssuranceEngine.listDependencyAlerts", err);
  }
}
async function resolveDependencyAlert(projectId, entryId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  const [updated] = await db.update(schema_exports.improvementEntries).set({
    status: input.status,
    ...input.decision !== void 0 ? { decision: input.decision } : {},
    updatedAt: /* @__PURE__ */ new Date()
  }).where(
    and19(
      eq20(schema_exports.improvementEntries.id, entryId),
      eq20(schema_exports.improvementEntries.projectId, projectId),
      eq20(schema_exports.improvementEntries.ownerId, ownerId),
      eq20(schema_exports.improvementEntries.source, "qa-dependency")
    )
  ).returning();
  if (!updated) throw notFound("Dependency review item not found.");
  return updated;
}
function formatQualityReportExport(params) {
  const shortId = params.report.id.slice(0, 8);
  const filename = `wismu-qa-report-${params.report.projectId}-${shortId}.${params.format}`;
  if (params.format === "json") {
    return {
      filename,
      mimeType: "application/json; charset=utf-8",
      body: JSON.stringify(
        {
          id: params.report.id,
          projectId: params.report.projectId,
          qualityScore: params.report.alignmentScore,
          disclaimer: NON_ACCREDITATION_DISCLAIMER,
          findings: params.report.findings,
          recommendations: params.report.recommendations,
          createdAt: params.report.createdAt
        },
        null,
        2
      )
    };
  }
  const lines = [
    `# WISMU Pedagogical Quality Assurance Report`,
    `Project ID: ${params.report.projectId} | Quality Score: ${params.report.alignmentScore}%`,
    `Generated: ${new Date(params.report.createdAt).toISOString()}`,
    "",
    `> ${NON_ACCREDITATION_DISCLAIMER}`,
    "",
    "## Review Dimensions",
    ""
  ];
  for (const item of params.report.findings ?? []) {
    const f = item;
    lines.push(
      `### ${String(f.dimension ?? "Dimension")} \u2014 [${String(f.status ?? "")}] (Priority: ${String(f.priority ?? "")})`,
      `- Finding: ${String(f.finding ?? "")}`,
      `- Explanation: ${String(f.explanation ?? "")}`,
      `- Evidence: ${String(f.evidence ?? "")}`,
      ""
    );
  }
  const body = params.format === "txt" ? lines.join("\n").replace(/^#{1,6}\s+/gm, "") : lines.join("\n");
  return {
    filename,
    mimeType: params.format === "txt" ? "text/plain; charset=utf-8" : "text/markdown; charset=utf-8",
    body
  };
}
var STOP_WORDS, NON_ACCREDITATION_DISCLAIMER;
var init_qualityAssuranceEngine = __esm({
  "server/services/qualityAssuranceEngine.ts"() {
    init_client();
    init_errors();
    init_instructionalDesignEngine();
    init_projectService();
    STOP_WORDS = /* @__PURE__ */ new Set([
      "the",
      "and",
      "for",
      "with",
      "that",
      "this",
      "from",
      "into",
      "will",
      "able",
      "their",
      "learners",
      "students",
      "given",
      "using",
      "under",
      "over",
      "when",
      "les",
      "des",
      "pour",
      "avec",
      "dans",
      "sur",
      "une",
      "par",
      "aux",
      "est",
      "\u0645\u0646",
      "\u0641\u064A",
      "\u0639\u0644\u0649",
      "\u0625\u0644\u0649",
      "\u0639\u0646",
      "\u0627\u0644\u062A\u064A",
      "\u0627\u0644\u0630\u064A",
      "\u0647\u0630\u0627",
      "\u0647\u0630\u0647",
      "\u0623\u0646"
    ]);
    NON_ACCREDITATION_DISCLAIMER = "This report reflects deterministic structural and pedagogical coherence checks computed strictly from saved project records. It does not represent accreditation, certification, regulatory approval, or an AI confidence score.";
  }
});

// server/config/runtimeConfig.ts
init_db();
var STAGING_CLOUD_SQL_CONNECTION_NAME = "wismu-staging-519318:europe-west1:wismu-staging-pg";
var STAGING_CLOUD_SQL_SOCKET_PATH = `/cloudsql/${STAGING_CLOUD_SQL_CONNECTION_NAME}`;
var DEFAULT_CLOUD_RUN_PORT = 8080;
function createRuntimeConfigError(message) {
  const err = new Error(message);
  err.name = "RuntimeConfigError";
  err.code = "RUNTIME_INVALID_CONFIG";
  return err;
}
function resolveRuntimePort(rawPort = process.env["PORT"]) {
  const raw = rawPort?.trim();
  if (!raw) return DEFAULT_CLOUD_RUN_PORT;
  if (!/^\d+$/.test(raw)) {
    throw createRuntimeConfigError("PORT must be an integer between 1 and 65535.");
  }
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    throw createRuntimeConfigError("PORT must be an integer between 1 and 65535.");
  }
  return parsed;
}
function parseCorsAllowedOrigins(rawOrigins = process.env["CORS_ALLOWED_ORIGINS"]) {
  if (!rawOrigins || !rawOrigins.trim()) return [];
  const valid = [];
  for (const entry of rawOrigins.split(",")) {
    const trimmed = entry.trim();
    if (!trimmed) continue;
    let parsed;
    try {
      parsed = new URL(trimmed);
    } catch {
      throw createRuntimeConfigError("CORS_ALLOWED_ORIGINS contains an invalid URL.");
    }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      throw createRuntimeConfigError("CORS_ALLOWED_ORIGINS must use http or https origins.");
    }
    if (!valid.includes(parsed.origin)) {
      valid.push(parsed.origin);
    }
  }
  return valid;
}
function resolveRuntimeStorageProvider(rawProvider = process.env["STORAGE_PROVIDER"]) {
  const normalized = (rawProvider ?? "").trim().toLowerCase();
  if (!normalized || normalized === "local") return "local";
  if (normalized === "gcs") return "gcs";
  throw createRuntimeConfigError('STORAGE_PROVIDER must be either "local" or "gcs".');
}
function loadRuntimeConfig() {
  const nodeEnv = process.env["NODE_ENV"] === "production" ? "production" : "development";
  const port = resolveRuntimePort(process.env["PORT"]);
  const sqlHost = process.env["SQL_HOST"]?.trim() || "";
  const configIssue = getDatabaseConfigIssue();
  const isUnixSocket = sqlHost.startsWith("/");
  const hostType = !sqlHost ? "unset" : isUnixSocket ? "unix-socket" : "tcp";
  const poolMax = process.env["SQL_POOL_MAX"]?.trim() ? parseDatabasePoolMax(process.env["SQL_POOL_MAX"]) : DEFAULT_SQL_POOL_MAX;
  const tcpPort = isUnixSocket ? null : sqlHost ? parseDatabasePort(process.env["SQL_PORT"]) : process.env["SQL_PORT"]?.trim() ? parseDatabasePort(process.env["SQL_PORT"]) : DEFAULT_SQL_PORT;
  const ssl = sqlHost ? resolveDatabaseSslConfig(sqlHost, process.env["SQL_SSL"], process.env["SQL_SSL_CA"]) : void 0;
  const corsAllowedOrigins = parseCorsAllowedOrigins(process.env["CORS_ALLOWED_ORIGINS"]);
  const storageProvider = resolveRuntimeStorageProvider(process.env["STORAGE_PROVIDER"]);
  return {
    nodeEnv,
    port,
    sql: {
      configured: configIssue === null,
      configIssue,
      hostType,
      port: tcpPort,
      poolMax,
      sslEnabled: Boolean(ssl && typeof ssl === "object" && ssl.rejectUnauthorized === true),
      hasPassword: Boolean(process.env["SQL_PASSWORD"])
    },
    corsAllowedOrigins,
    storage: {
      provider: storageProvider,
      hasBucketName: Boolean(process.env["GCS_BUCKET_NAME"]?.trim()),
      hasProjectId: Boolean(process.env["GCS_PROJECT_ID"]?.trim())
    },
    ai: {
      hasGeminiApiKey: Boolean(process.env["GEMINI_API_KEY"]?.trim())
    }
  };
}

// server/cloudRun.ts
init_client();

// server/index.ts
import express from "express";

// server/middleware/errorHandler.ts
init_client();
init_errors();
init_logger();
function apiNotFoundHandler(req, _res, next) {
  next(notFound(`API route not found: ${req.method} ${req.path}`));
}
function errorHandler(err, req, res, _next) {
  if (err instanceof SyntaxError && typeof err.status === "number" && err.status === 400) {
    res.status(400).json({
      error: {
        code: "INVALID_JSON",
        message: "Request body must be valid JSON.",
        requestId: req.requestId
      }
    });
    return;
  }
  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error("api_server_error", {
        requestId: req.requestId,
        code: err.code,
        message: err.message
      });
    } else {
      logger.warn("api_client_error", {
        requestId: req.requestId,
        statusCode: err.statusCode,
        code: err.code,
        path: req.path
      });
    }
    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        ...err.details !== void 0 ? { details: err.details } : {},
        requestId: req.requestId
      }
    });
    return;
  }
  const dbUnavailableReason = classifyDbUnavailableReason(err);
  if (dbUnavailableReason !== null) {
    const dbErr = createDatabaseUnavailableError();
    logger.error("api_server_error", {
      requestId: req.requestId,
      code: dbErr.code,
      unavailableReason: dbUnavailableReason,
      path: req.path
    });
    res.status(dbErr.statusCode).json({
      error: {
        code: dbErr.code,
        message: dbErr.message,
        requestId: req.requestId
      }
    });
    return;
  }
  logger.error("unhandled_api_error", {
    requestId: req.requestId,
    path: req.path,
    errorName: err instanceof Error ? err.name : typeof err
  });
  res.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message: "An unexpected server error occurred.",
      requestId: req.requestId
    }
  });
}

// server/middleware/rateLimit.ts
init_errors();
var DEFAULT_MAX_ENTRIES = 5e3;
function pruneWindow(timestamps, cutoff) {
  let firstValid = 0;
  while (firstValid < timestamps.length && timestamps[firstValid] <= cutoff) {
    firstValid += 1;
  }
  return firstValid === 0 ? timestamps : timestamps.slice(firstValid);
}
function getSafeClientIp(req) {
  return req.ip || req.socket?.remoteAddress || "unknown";
}
function resolveRateLimitKey(req, strategy) {
  if (strategy === "user" && req.appUser?.id !== void 0) {
    return `user:${req.appUser.id}`;
  }
  return `ip:${getSafeClientIp(req)}`;
}
function createRateLimiter(options) {
  const {
    name,
    windowMs,
    max: max3,
    keyBy,
    code = "RATE_LIMIT_EXCEEDED",
    message = "Too many requests. Please wait a moment and try again.",
    maxEntries = DEFAULT_MAX_ENTRIES
  } = options;
  const buckets = /* @__PURE__ */ new Map();
  let lastSweepAt = Date.now();
  return (req, res, next) => {
    const now = Date.now();
    const cutoff = now - windowMs;
    if (buckets.size > maxEntries || now - lastSweepAt >= windowMs) {
      for (const [bucketKey, timestamps] of buckets.entries()) {
        const active2 = pruneWindow(timestamps, cutoff);
        if (active2.length === 0) {
          buckets.delete(bucketKey);
        } else {
          buckets.set(bucketKey, active2);
        }
      }
      lastSweepAt = now;
    }
    const key = `${name}:${resolveRateLimitKey(req, keyBy)}`;
    const active = pruneWindow(buckets.get(key) ?? [], cutoff);
    res.setHeader("X-RateLimit-Limit", String(max3));
    if (active.length >= max3) {
      const oldestTs2 = active[0] ?? now;
      const resetAtMs = oldestTs2 + windowMs;
      const retryAfterSec = Math.max(1, Math.ceil((resetAtMs - now) / 1e3));
      res.setHeader("X-RateLimit-Remaining", "0");
      res.setHeader("X-RateLimit-Reset", String(Math.ceil(resetAtMs / 1e3)));
      res.setHeader("Retry-After", String(retryAfterSec));
      next(new AppError(429, code, message));
      return;
    }
    active.push(now);
    buckets.set(key, active);
    const oldestTs = active[0] ?? now;
    res.setHeader("X-RateLimit-Remaining", String(Math.max(0, max3 - active.length)));
    res.setHeader("X-RateLimit-Reset", String(Math.ceil((oldestTs + windowMs) / 1e3)));
    next();
  };
}
var globalApiRateLimit = createRateLimiter({
  name: "api-global-ip",
  windowMs: 6e4,
  max: 180,
  keyBy: "ip",
  code: "RATE_LIMIT_EXCEEDED",
  message: "Too many API requests. Please wait a moment and try again."
});
var authIpRateLimit = createRateLimiter({
  name: "auth-ip",
  windowMs: 6e4,
  max: 60,
  keyBy: "ip",
  code: "AUTH_RATE_LIMIT_EXCEEDED",
  message: "Too many authentication requests. Please wait a moment and try again."
});
var authUserRateLimit = createRateLimiter({
  name: "auth-user",
  windowMs: 6e4,
  max: 30,
  keyBy: "user",
  code: "AUTH_RATE_LIMIT_EXCEEDED",
  message: "Too many profile or account requests. Please wait a moment and try again."
});
var generalUserRateLimit = createRateLimiter({
  name: "projects-user",
  windowMs: 6e4,
  max: 120,
  keyBy: "user",
  code: "RATE_LIMIT_EXCEEDED",
  message: "Too many requests. Please slow down and try again shortly."
});
var heavyOpRateLimit = createRateLimiter({
  name: "heavy-op-user",
  windowMs: 6e4,
  max: 10,
  keyBy: "user",
  code: "RATE_LIMIT_EXCEEDED",
  message: "Too many resource-intensive operations. Please wait before retrying."
});
var fileGeneralRateLimit = createRateLimiter({
  name: "files-general-user",
  windowMs: 6e4,
  max: 60,
  keyBy: "user",
  code: "FILE_RATE_LIMIT_EXCEEDED",
  message: "Too many file requests. Please wait a moment and try again."
});
var fileUploadRateLimit = createRateLimiter({
  name: "files-upload-user",
  windowMs: 6e4,
  max: 20,
  keyBy: "user",
  code: "FILE_RATE_LIMIT_EXCEEDED",
  message: "Too many file upload requests. Please wait a moment and try again."
});
var exportRateLimit = createRateLimiter({
  name: "exports-user",
  windowMs: 6e4,
  max: 15,
  keyBy: "user",
  code: "EXPORT_RATE_LIMIT_EXCEEDED",
  message: "Too many export requests. Please wait a moment before downloading again."
});
var qaAnalysisRateLimit = createRateLimiter({
  name: "qa-analysis-user",
  windowMs: 6e4,
  max: 20,
  keyBy: "user",
  code: "RATE_LIMIT_EXCEEDED",
  message: "Too many quality analysis requests. Please wait a moment and try again."
});

// server/middleware/security.ts
init_logger();
import crypto from "node:crypto";
function getAllowedOrigins() {
  const origins = /* @__PURE__ */ new Set();
  const appUrl = process.env["APP_URL"];
  const extraOrigins = process.env["CORS_ALLOWED_ORIGINS"];
  if (appUrl) {
    try {
      origins.add(new URL(appUrl).origin);
    } catch {
      logger.warn("invalid_app_url_env", { message: "APP_URL could not be parsed as a URL." });
    }
  }
  if (extraOrigins) {
    for (const raw of extraOrigins.split(",")) {
      const trimmed = raw.trim();
      if (!trimmed) continue;
      try {
        origins.add(new URL(trimmed).origin);
      } catch {
        logger.warn("invalid_cors_origin_env", { message: "Ignored malformed CORS origin entry." });
      }
    }
  }
  return origins;
}
function securityMiddleware(req, res, next) {
  const incomingId = req.header("x-request-id");
  const requestId = incomingId && /^[a-zA-Z0-9._-]{1,64}$/.test(incomingId) ? incomingId : crypto.randomUUID();
  req.requestId = requestId;
  res.setHeader("X-Request-Id", requestId);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Permitted-Cross-Domain-Policies", "none");
  if (req.path.startsWith("/api")) {
    res.setHeader("Cache-Control", "no-store");
  }
  const origin = req.header("origin");
  if (origin && req.path.startsWith("/api")) {
    const allowed = getAllowedOrigins();
    const requestHost = req.header("x-forwarded-host") ?? req.header("host");
    const requestProto = req.header("x-forwarded-proto") ?? req.protocol;
    const sameOrigin = requestHost ? `${requestProto}://${requestHost}` : null;
    if (origin === sameOrigin || allowed.has(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Authorization,Content-Type,X-Request-Id");
      res.setHeader("Access-Control-Expose-Headers", "Content-Disposition, X-Request-Id");
    }
    if (req.method === "OPTIONS") {
      res.status(origin === sameOrigin || allowed.has(origin) ? 204 : 403).end();
      return;
    }
  }
  next();
}
function requestLogger(req, res, next) {
  if (!req.path.startsWith("/api")) {
    next();
    return;
  }
  const startedAt = Date.now();
  res.on("finish", () => {
    logger.info("http_request", {
      requestId: req.requestId,
      method: req.method,
      path: req.originalUrl.split("?")[0],
      statusCode: res.statusCode,
      durationMs: Date.now() - startedAt,
      userId: req.appUser?.id
    });
  });
  next();
}

// server/routes/index.ts
import { Router as Router12 } from "express";

// server/routes/aiRoutes.ts
import { Router } from "express";

// src/lib/firebase-admin.ts
import { getApp, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

// firebase-applet-config.json
var firebase_applet_config_default = {
  projectId: "stalwart-outlet-gtpdm",
  appId: "1:765485956432:web:af41fce31ad8c65b628055",
  apiKey: "AIzaSyB7setyYvc65EuX0pU10rgnIw9HI6Do7mQ",
  authDomain: "stalwart-outlet-gtpdm.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-wismulearningeco-0c3eafb7-80cc-42a1-93ea-4db2dcd50318",
  storageBucket: "stalwart-outlet-gtpdm.firebasestorage.app",
  messagingSenderId: "765485956432",
  measurementId: "",
  oAuthClientId: "765485956432-nvissl0759cqkuvbfjuufpiehh4scmpq.apps.googleusercontent.com",
  recaptchaSiteKey: ""
};

// src/lib/firebase-admin.ts
var adminApp = getApps().length ? getApp() : initializeApp({
  projectId: firebase_applet_config_default.projectId
});
var adminAuth = getAuth(adminApp);

// src/types/roles.ts
var WISMU_ROLES = [
  "platform_admin",
  "institution_admin",
  "teacher_trainer",
  "instructional_designer",
  "learner_student"
];
function isWismuRole(value) {
  return typeof value === "string" && WISMU_ROLES.includes(value);
}

// server/services/userService.ts
init_client();
init_errors();
import { eq } from "drizzle-orm";
async function getOrCreateUser(identity) {
  try {
    const [row] = await db.insert(schema_exports.users).values({
      uid: identity.uid,
      email: identity.email,
      fullName: identity.fullName
    }).onConflictDoUpdate({
      target: schema_exports.users.uid,
      set: {
        email: identity.email,
        updatedAt: /* @__PURE__ */ new Date()
      }
    }).returning();
    if (!row) {
      throw new Error("User upsert returned no record.");
    }
    return row;
  } catch (err) {
    handleDbError("userService.getOrCreateUser", err);
  }
}
async function getUserProfile(userId) {
  try {
    const [row] = await db.select().from(schema_exports.users).where(eq(schema_exports.users.id, userId)).limit(1);
    if (!row) {
      throw notFound("User profile not found.");
    }
    return row;
  } catch (err) {
    handleDbError("userService.getUserProfile", err);
  }
}
async function updateUserProfile(userId, input) {
  try {
    const updates = {
      updatedAt: /* @__PURE__ */ new Date()
    };
    if (input.fullName !== void 0) updates.fullName = input.fullName;
    if (input.country !== void 0) updates.country = input.country;
    if (input.preferredLanguage !== void 0) updates.preferredLanguage = input.preferredLanguage;
    if (input.professionalRole !== void 0) updates.professionalRole = input.professionalRole;
    if (input.experienceLevel !== void 0) updates.experienceLevel = input.experienceLevel;
    const [updated] = await db.update(schema_exports.users).set(updates).where(eq(schema_exports.users.id, userId)).returning();
    if (!updated) {
      throw notFound("User profile not found.");
    }
    return updated;
  } catch (err) {
    handleDbError("userService.updateUserProfile", err);
  }
}
async function getUserPreferences(userId) {
  try {
    const [row] = await db.select().from(schema_exports.userPreferences).where(eq(schema_exports.userPreferences.userId, userId)).limit(1);
    return row ?? null;
  } catch (err) {
    handleDbError("userService.getUserPreferences", err);
  }
}
async function upsertUserPreferences(userId, input) {
  try {
    const [row] = await db.insert(schema_exports.userPreferences).values({
      userId,
      language: input.language ?? "en",
      theme: input.theme ?? "light",
      guidanceMode: input.guidanceMode ?? "guided",
      notificationPreferences: input.notificationPreferences ?? {}
    }).onConflictDoUpdate({
      target: schema_exports.userPreferences.userId,
      set: {
        ...input.language !== void 0 ? { language: input.language } : {},
        ...input.theme !== void 0 ? { theme: input.theme } : {},
        ...input.guidanceMode !== void 0 ? { guidanceMode: input.guidanceMode } : {},
        ...input.notificationPreferences !== void 0 ? { notificationPreferences: input.notificationPreferences } : {},
        updatedAt: /* @__PURE__ */ new Date()
      }
    }).returning();
    if (!row) {
      throw new Error("Preferences upsert returned no record.");
    }
    return row;
  } catch (err) {
    handleDbError("userService.upsertUserPreferences", err);
  }
}

// server/middleware/auth.ts
init_errors();
init_logger();
function extractBearerToken(req) {
  const header = req.header("authorization");
  if (!header) return null;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match ? match[1].trim() : null;
}
function getFirebaseAuthErrorCode(err) {
  if (typeof err === "object" && err !== null && "code" in err && typeof err.code === "string") {
    return err.code;
  }
  return "auth/unknown";
}
function mapAuthErrorToUnauthorized(code) {
  switch (code) {
    case "auth/id-token-revoked":
      return unauthorized("Authentication session has been revoked. Please sign in again.");
    case "auth/id-token-expired":
      return unauthorized("Authentication token has expired. Please sign in again.");
    case "auth/user-disabled":
    case "auth/user-not-found":
      return unauthorized("Authentication account is unavailable.");
    case "auth/argument-error":
    case "auth/invalid-id-token":
      return unauthorized("Invalid authentication token.");
    default:
      return unauthorized("Invalid or expired authentication token.");
  }
}
var REVOCATION_CHECK_RETRY_MS = 5 * 60 * 1e3;
var revocationUnavailableUntil = 0;
var revocationFallbackWarned = false;
function isRevocationCheckInfrastructureError(err) {
  const code = getFirebaseAuthErrorCode(err);
  if (code === "auth/insufficient-permission" || code === "auth/project-not-found" || code === "app/invalid-credential") {
    return true;
  }
  if (code === "auth/internal-error") {
    const message = typeof err === "object" && err !== null && "message" in err && typeof err.message === "string" ? err.message.toLowerCase() : "";
    return message.includes("identitytoolkit") || message.includes("identity toolkit") || message.includes("has not been used in project") || message.includes("permission") || message.includes("credential") || message.includes("unable to detect a project id");
  }
  return false;
}
async function requireAuth(req, _res, next) {
  const token = extractBearerToken(req);
  if (!token) {
    next(unauthorized("Missing Bearer authentication token."));
    return;
  }
  try {
    let decoded;
    if (Date.now() >= revocationUnavailableUntil) {
      try {
        decoded = await adminAuth.verifyIdToken(token, true);
        revocationFallbackWarned = false;
      } catch (err) {
        if (!isRevocationCheckInfrastructureError(err)) {
          throw err;
        }
        revocationUnavailableUntil = Date.now() + REVOCATION_CHECK_RETRY_MS;
        if (!revocationFallbackWarned) {
          revocationFallbackWarned = true;
          logger.debug("auth_verification_mode", {
            mode: "signature_and_claims",
            reason: "revocation_api_not_enabled_on_runtime"
          });
        }
        decoded = await adminAuth.verifyIdToken(token, false);
      }
    } else {
      decoded = await adminAuth.verifyIdToken(token, false);
    }
    if (!decoded.uid) {
      next(unauthorized("Invalid authentication token."));
      return;
    }
    const verifiedClaimRole = isWismuRole(decoded["role"]) ? decoded["role"] : void 0;
    req.user = {
      uid: decoded.uid,
      email: typeof decoded.email === "string" ? decoded.email : "",
      fullName: typeof decoded.name === "string" ? decoded.name : "",
      emailVerified: Boolean(decoded.email_verified),
      ...verifiedClaimRole ? { role: verifiedClaimRole } : {}
    };
    next();
  } catch (err) {
    const code = getFirebaseAuthErrorCode(err);
    logger.warn("auth_token_verification_failed", {
      requestId: req.requestId,
      code
    });
    next(mapAuthErrorToUnauthorized(code));
  }
}
async function attachAppUser(req, _res, next) {
  if (!req.user) {
    next(unauthorized());
    return;
  }
  try {
    req.appUser = await getOrCreateUser(req.user);
    next();
  } catch (err) {
    next(err);
  }
}
var authenticate = [requireAuth, attachAppUser];
function getRequiredUserId(req) {
  if (!req.appUser) {
    throw unauthorized();
  }
  return req.appUser.id;
}

// server/services/ai/AIUsageManager.ts
init_client();
init_errors();
import { and, count, eq as eq2, gte } from "drizzle-orm";

// server/services/ai/aiConfig.ts
var DEFAULT_MODEL = "gemini-helium";
var DEPRECATED_MODELS = /* @__PURE__ */ new Set([
  "gemini-1.5-flash",
  "gemini-1.5-pro",
  "gemini-pro",
  "gemini-2.0-flash",
  "gemini-2.0-pro",
  "gemini-2.0-flash-thinking"
]);
function parsePositiveInt(raw, fallback, min = 1, max3 = 1e4) {
  const num = Number(raw);
  if (!Number.isInteger(num) || num < min || num > max3) return fallback;
  return num;
}
function getAiConfig() {
  const envModel = process.env["GEMINI_MODEL"]?.trim();
  const safeModel = envModel && !DEPRECATED_MODELS.has(envModel) ? envModel : DEFAULT_MODEL;
  return {
    provider: "google-genai",
    model: safeModel,
    requestTimeoutMs: parsePositiveInt(process.env["AI_TIMEOUT_MS"], 3e4, 3e3, 12e4),
    maxRetries: parsePositiveInt(process.env["AI_MAX_RETRIES"], 2, 0, 4),
    retryBaseDelayMs: 500,
    rateLimitPerMinute: parsePositiveInt(process.env["AI_RATE_LIMIT_PER_MINUTE"], 10, 1, 200),
    rateLimitPerDay: parsePositiveInt(process.env["AI_RATE_LIMIT_PER_DAY"], 100, 1, 5e3),
    maxContextChars: 12e3
  };
}
function isGeminiConfigured() {
  const key = process.env["GEMINI_API_KEY"];
  return Boolean(key && key.trim().length > 0);
}
var TASK_THINKING_LEVEL = {
  "instructional-design": "medium",
  "needs-analysis": "medium",
  "learning-objectives": "low",
  "course-architecture": "medium",
  methodology: "medium",
  "lesson-content": "medium",
  "learning-activity": "low",
  assessment: "medium",
  rubric: "medium",
  "quality-review": "high",
  "presence-coaching": "low"
};

// server/services/ai/AIUsageManager.ts
var AIUsageManager = class _AIUsageManager {
  static async getUsage(ownerId) {
    const config = getAiConfig();
    const oneMinuteAgo = new Date(Date.now() - 6e4);
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 6e4);
    try {
      const [minuteRows, dayRows] = await Promise.all([
        db.select({ total: count() }).from(schema_exports.aiRequests).where(
          and(
            eq2(schema_exports.aiRequests.ownerId, ownerId),
            gte(schema_exports.aiRequests.createdAt, oneMinuteAgo)
          )
        ),
        db.select({ total: count() }).from(schema_exports.aiRequests).where(
          and(
            eq2(schema_exports.aiRequests.ownerId, ownerId),
            gte(schema_exports.aiRequests.createdAt, oneDayAgo)
          )
        )
      ]);
      const requestsLastMinute = Number(minuteRows[0]?.total ?? 0);
      const requestsLast24Hours = Number(dayRows[0]?.total ?? 0);
      return {
        requestsLastMinute,
        requestsLast24Hours,
        limitPerMinute: config.rateLimitPerMinute,
        limitPerDay: config.rateLimitPerDay,
        remainingToday: Math.max(0, config.rateLimitPerDay - requestsLast24Hours)
      };
    } catch (err) {
      handleDbError("AIUsageManager.getUsage", err);
    }
  }
  static async assertWithinLimits(ownerId) {
    const usage2 = await _AIUsageManager.getUsage(ownerId);
    if (usage2.requestsLastMinute >= usage2.limitPerMinute) {
      throw new AppError(
        429,
        "AI_RATE_LIMIT_MINUTE",
        `Rate limit reached (${usage2.limitPerMinute} AI requests per minute). Please wait a moment and try again.`
      );
    }
    if (usage2.requestsLast24Hours >= usage2.limitPerDay) {
      throw new AppError(
        429,
        "AI_RATE_LIMIT_DAILY",
        `Daily AI quota reached (${usage2.limitPerDay} requests per 24 hours). Please try again later.`
      );
    }
    return usage2;
  }
  static async startInteraction(params) {
    try {
      const [reqRow] = await db.insert(schema_exports.aiRequests).values({
        ownerId: params.ownerId,
        projectId: params.projectId,
        studio: params.studio,
        promptSummary: params.promptSummary.slice(0, 140),
        status: "pending",
        model: params.model
      }).returning({ id: schema_exports.aiRequests.id });
      const [interactionRow] = await db.insert(schema_exports.aiInteractions).values({
        userId: params.ownerId,
        projectId: params.projectId,
        interactionType: params.task,
        studio: params.studio,
        model: params.model,
        status: "pending",
        requestSummary: params.promptSummary.slice(0, 240),
        responseSummary: ""
      }).returning({ id: schema_exports.aiInteractions.id });
      return {
        requestId: reqRow.id,
        interactionUuid: interactionRow.id
      };
    } catch (err) {
      handleDbError("AIUsageManager.startInteraction", err);
    }
  }
  static async finishInteraction(params) {
    try {
      await db.update(schema_exports.aiRequests).set({ status: params.status }).where(
        and(
          eq2(schema_exports.aiRequests.id, params.requestId),
          eq2(schema_exports.aiRequests.ownerId, params.ownerId)
        )
      );
      await db.update(schema_exports.aiInteractions).set({
        status: params.status,
        responseSummary: (params.responseSummary ?? "").slice(0, 400),
        updatedAt: /* @__PURE__ */ new Date()
      }).where(
        and(
          eq2(schema_exports.aiInteractions.id, params.interactionUuid),
          eq2(schema_exports.aiInteractions.userId, params.ownerId)
        )
      );
    } catch {
    }
  }
};

// server/services/ai/GeminiClient.ts
init_errors();
import { GoogleGenAI } from "@google/genai";

// server/services/ai/AIErrorHandler.ts
init_errors();
init_logger();
var AIErrorHandler = class {
  static handle(error, context = {}) {
    if (error instanceof AppError) {
      return error;
    }
    const message = error instanceof Error ? error.message : String(error);
    const upper = message.toUpperCase();
    const status3 = extractStatus(error);
    logger.error("ai_service_error", {
      task: context.task,
      model: context.model,
      status: status3,
      // Never log API keys or full upstream payload bodies
      message: message.slice(0, 300)
    });
    if (status3 === 401 || status3 === 403 || upper.includes("API_KEY_INVALID") || upper.includes("PERMISSION_DENIED")) {
      return new AppError(
        503,
        "AI_AUTH_ERROR",
        "AI service authentication failed. Please verify the server-side Gemini API key in Settings > Secrets."
      );
    }
    if (status3 === 429 || upper.includes("RESOURCE_EXHAUSTED") || upper.includes("RATE_LIMIT")) {
      return new AppError(
        429,
        "AI_RATE_LIMITED",
        "AI service quota or rate limit has been reached. Please wait a moment and try again."
      );
    }
    if (status3 === 404 || upper.includes("NOT_FOUND")) {
      return new AppError(
        502,
        "AI_MODEL_NOT_FOUND",
        "The configured Gemini model could not be found. Check GEMINI_MODEL configuration on the server."
      );
    }
    if (upper.includes("TIMEOUT") || upper.includes("ABORT")) {
      return new AppError(
        504,
        "AI_TIMEOUT",
        "The AI request timed out. Please retry."
      );
    }
    return serviceUnavailable(
      "The AI service encountered an unexpected error. Please try again.",
      "AI_REQUEST_FAILED"
    );
  }
  static isTransient(error) {
    const status3 = extractStatus(error);
    if (status3 === 429 || status3 === 500 || status3 === 502 || status3 === 503 || status3 === 504) {
      return true;
    }
    const msg = (error instanceof Error ? error.message : String(error)).toUpperCase();
    return msg.includes("ECONNRESET") || msg.includes("ETIMEDOUT") || msg.includes("UNAVAILABLE");
  }
};
function extractStatus(error) {
  if (!error || typeof error !== "object") return void 0;
  const candidate = error;
  if (typeof candidate.status === "number") return candidate.status;
  if (typeof candidate.statusCode === "number") return candidate.statusCode;
  if (typeof candidate.code === "number") return candidate.code;
  return void 0;
}

// server/services/ai/GeminiClient.ts
var cachedClient = null;
var cachedKeyFingerprint = "";
function getClientInstance() {
  const apiKey = process.env["GEMINI_API_KEY"];
  if (!apiKey || !apiKey.trim()) {
    throw serviceUnavailable(
      "Server-side AI is not configured. Please attach GEMINI_API_KEY in Settings > Secrets.",
      "AI_NOT_CONFIGURED"
    );
  }
  const fingerprint = `${apiKey.length}:${apiKey.slice(-4)}`;
  if (!cachedClient || cachedKeyFingerprint !== fingerprint) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } }
    });
    cachedKeyFingerprint = fingerprint;
  }
  return cachedClient;
}
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
var HEALTH_CHECK_CACHE_TTL_MS = 45e3;
var HEALTH_CHECK_FAILURE_CACHE_TTL_MS = 15e3;
var cachedHealth = null;
var inFlightHealth = null;
function getHealthCacheKey(model) {
  const apiKey = process.env["GEMINI_API_KEY"] ?? "";
  const fingerprint = `${apiKey.length}:${apiKey.slice(-4)}`;
  return `${model}:${fingerprint}`;
}
var GeminiClient = class _GeminiClient {
  static isConfigured() {
    return isGeminiConfigured();
  }
  static async generate(request) {
    const config = getAiConfig();
    const ai = getClientInstance();
    const startMs = Date.now();
    let lastError;
    for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
      try {
        const timeoutPromise = new Promise(
          (_, reject) => setTimeout(() => reject(new Error("AI_REQUEST_TIMEOUT")), config.requestTimeoutMs)
        );
        const callPromise = ai.interactions.create({
          model: config.model,
          system_instruction: request.systemInstruction,
          input: request.input,
          store: false,
          ...request.thinkingLevel ? { generation_config: { thinking_level: request.thinkingLevel } } : {},
          ...request.jsonSchema ? {
            response_format: {
              type: "text",
              mime_type: "application/json",
              schema: request.jsonSchema
            }
          } : {}
        });
        const interaction = await Promise.race([callPromise, timeoutPromise]);
        const text2 = interaction.output_text?.trim() ?? "";
        if (!text2) {
          throw new AppError(
            502,
            "AI_EMPTY_RESPONSE",
            "Gemini returned an empty response. Please retry your request."
          );
        }
        return {
          text: text2,
          model: config.model,
          latencyMs: Date.now() - startMs,
          interactionId: interaction.id ?? null
        };
      } catch (err) {
        lastError = err;
        const canRetry = attempt < config.maxRetries && AIErrorHandler.isTransient(err);
        if (!canRetry) {
          throw AIErrorHandler.handle(err, { task: request.task, model: config.model });
        }
        const delay = config.retryBaseDelayMs * Math.pow(2, attempt);
        await sleep(delay);
      }
    }
    throw AIErrorHandler.handle(lastError, { task: request.task, model: config.model });
  }
  static async healthCheckWithCacheStatus() {
    const config = getAiConfig();
    if (!isGeminiConfigured()) {
      return {
        result: {
          healthy: false,
          configured: false,
          model: config.model,
          latencyMs: 0,
          sampleResponse: ""
        },
        cacheStatus: "BYPASS"
      };
    }
    const cacheKey = getHealthCacheKey(config.model);
    const now = Date.now();
    if (cachedHealth && cachedHealth.cacheKey === cacheKey && now < cachedHealth.expiresAt) {
      return {
        result: { ...cachedHealth.result },
        cacheStatus: "HIT"
      };
    }
    if (inFlightHealth && inFlightHealth.cacheKey === cacheKey) {
      const result2 = await inFlightHealth.promise;
      return {
        result: { ...result2 },
        cacheStatus: "HIT"
      };
    }
    const startedAt = Date.now();
    const probePromise = (async () => {
      try {
        const result2 = await _GeminiClient.generate({
          systemInstruction: 'Respond with exactly {"status":"ok"} as valid JSON.',
          input: "Health check ping.",
          thinkingLevel: "minimal",
          jsonSchema: {
            type: "object",
            properties: {
              status: { type: "string" }
            },
            required: ["status"]
          },
          task: "health-check"
        });
        const healthResult = {
          healthy: true,
          configured: true,
          model: result2.model,
          latencyMs: result2.latencyMs,
          sampleResponse: result2.text.slice(0, 64)
        };
        cachedHealth = {
          cacheKey,
          result: healthResult,
          expiresAt: Date.now() + HEALTH_CHECK_CACHE_TTL_MS
        };
        return healthResult;
      } catch {
        const failedResult = {
          healthy: false,
          configured: true,
          model: config.model,
          latencyMs: Date.now() - startedAt,
          sampleResponse: ""
        };
        cachedHealth = {
          cacheKey,
          result: failedResult,
          expiresAt: Date.now() + HEALTH_CHECK_FAILURE_CACHE_TTL_MS
        };
        return failedResult;
      } finally {
        if (inFlightHealth && inFlightHealth.cacheKey === cacheKey) {
          inFlightHealth = null;
        }
      }
    })();
    inFlightHealth = { cacheKey, promise: probePromise };
    const result = await probePromise;
    return {
      result: { ...result },
      cacheStatus: "MISS"
    };
  }
  static async healthCheck() {
    const { result } = await _GeminiClient.healthCheckWithCacheStatus();
    return result;
  }
};

// server/services/ai/taskServices.ts
init_errors();

// server/services/ai/AIContextBuilder.ts
init_client();
init_projectService();
import { and as and3, eq as eq4 } from "drizzle-orm";
var AIContextBuilder = class {
  static async build(projectId, ownerId) {
    if (!projectId) return null;
    const project = await assertProjectOwner(projectId, ownerId);
    const [needsRows, objectivesRows, modulesRows, sessionsRows, activitiesRows, assessmentsRows] = await Promise.all([
      db.select({
        learnerProfile: schema_exports.needsAnalyses.learnerProfile,
        priorKnowledge: schema_exports.needsAnalyses.priorKnowledge,
        learningGaps: schema_exports.needsAnalyses.learningGaps,
        learningContext: schema_exports.needsAnalyses.learningContext,
        constraints: schema_exports.needsAnalyses.constraints,
        availableResources: schema_exports.needsAnalyses.availableResources
      }).from(schema_exports.needsAnalyses).where(
        and3(
          eq4(schema_exports.needsAnalyses.projectId, projectId),
          eq4(schema_exports.needsAnalyses.ownerId, ownerId)
        )
      ).limit(1),
      db.select({
        domain: schema_exports.learningObjectives.domain,
        actionVerb: schema_exports.learningObjectives.actionVerb,
        statement: schema_exports.learningObjectives.statement
      }).from(schema_exports.learningObjectives).where(
        and3(
          eq4(schema_exports.learningObjectives.projectId, projectId),
          eq4(schema_exports.learningObjectives.ownerId, ownerId)
        )
      ).limit(20),
      db.select({
        id: schema_exports.courseModules.id,
        title: schema_exports.courseModules.title,
        description: schema_exports.courseModules.description,
        estimatedDurationMinutes: schema_exports.courseModules.estimatedDurationMinutes
      }).from(schema_exports.courseModules).where(
        and3(
          eq4(schema_exports.courseModules.projectId, projectId),
          eq4(schema_exports.courseModules.ownerId, ownerId)
        )
      ).limit(20),
      db.select({
        moduleId: schema_exports.courseSessions.moduleId,
        title: schema_exports.courseSessions.title,
        durationMinutes: schema_exports.courseSessions.durationMinutes,
        learningOutcomes: schema_exports.courseSessions.learningOutcomes
      }).from(schema_exports.courseSessions).where(
        and3(
          eq4(schema_exports.courseSessions.projectId, projectId),
          eq4(schema_exports.courseSessions.ownerId, ownerId)
        )
      ).limit(50),
      db.select({
        category: schema_exports.learningActivities.category,
        title: schema_exports.learningActivities.title,
        durationMinutes: schema_exports.learningActivities.durationMinutes
      }).from(schema_exports.learningActivities).where(
        and3(
          eq4(schema_exports.learningActivities.projectId, projectId),
          eq4(schema_exports.learningActivities.ownerId, ownerId)
        )
      ).limit(20),
      db.select({
        type: schema_exports.assessments.type,
        title: schema_exports.assessments.title,
        weightPercent: schema_exports.assessments.weightPercent
      }).from(schema_exports.assessments).where(
        and3(
          eq4(schema_exports.assessments.projectId, projectId),
          eq4(schema_exports.assessments.ownerId, ownerId)
        )
      ).limit(20)
    ]);
    const sessionsByModule = /* @__PURE__ */ new Map();
    for (const s of sessionsRows) {
      const list14 = sessionsByModule.get(s.moduleId) ?? [];
      list14.push({
        title: s.title,
        durationMinutes: s.durationMinutes,
        learningOutcomes: Array.isArray(s.learningOutcomes) ? s.learningOutcomes.slice(0, 10) : []
      });
      sessionsByModule.set(s.moduleId, list14);
    }
    return {
      projectId: project.id,
      title: project.title,
      subject: project.subject,
      description: project.description,
      targetAudience: project.targetAudience,
      educationLevel: project.educationLevel,
      learnerCount: project.learnerCount,
      deliveryFormat: project.deliveryFormat,
      duration: project.duration,
      instructionLanguage: project.instructionLanguage,
      educationalContext: project.educationalContext,
      prerequisites: project.prerequisites,
      availableResources: project.availableResources,
      learningConstraints: project.learningConstraints,
      currentStage: project.currentStage,
      needsAnalysis: needsRows[0] ?? null,
      objectives: objectivesRows,
      modules: modulesRows.map((m) => ({
        title: m.title,
        description: m.description,
        estimatedDurationMinutes: m.estimatedDurationMinutes,
        sessions: sessionsByModule.get(m.id) ?? []
      })),
      activities: activitiesRows,
      assessments: assessmentsRows
    };
  }
  static serialize(context) {
    if (!context) return "No linked learning project provided.";
    const { maxContextChars } = getAiConfig();
    const json = JSON.stringify(context, null, 2);
    if (json.length <= maxContextChars) return json;
    return `${json.slice(0, maxContextChars)}
...[truncated]`;
  }
};

// server/services/ai/AIResponseValidator.ts
init_errors();
import { z } from "zod";
var instructionalDesignOutputSchema = z.object({
  summary: z.string().min(1),
  recommendations: z.array(
    z.object({
      area: z.string().min(1),
      suggestion: z.string().min(1),
      rationale: z.string().min(1)
    })
  ).min(1),
  nextSteps: z.array(z.string().min(1)).min(1)
});
var needsAnalysisOutputSchema = z.object({
  learnerProfile: z.string().min(1),
  priorKnowledge: z.string().min(1),
  learningGaps: z.string().min(1),
  learningContext: z.string().min(1),
  constraints: z.string().min(1),
  availableResources: z.string().min(1),
  keyAssumptionsToVerify: z.array(z.string().min(1))
});
var learningObjectivesOutputSchema = z.object({
  objectives: z.array(
    z.object({
      domain: z.enum(["cognitive", "affective", "psychomotor"]),
      actionVerb: z.string().min(1),
      expectedPerformance: z.string().min(1),
      conditions: z.string().min(1),
      criteriaForSuccess: z.string().min(1),
      statement: z.string().min(1)
    })
  ).min(1),
  alignmentNote: z.string().min(1)
});
var courseArchitectureOutputSchema = z.object({
  sequencingRationale: z.string().min(1),
  modules: z.array(
    z.object({
      title: z.string().min(1),
      description: z.string().min(1),
      estimatedDurationMinutes: z.number().int().min(1),
      sessions: z.array(
        z.object({
          title: z.string().min(1),
          durationMinutes: z.number().int().min(1),
          learningOutcomes: z.array(z.string().min(1)).min(1)
        })
      ).min(1)
    })
  ).min(1)
});
var methodologyOutputSchema = z.object({
  primaryStrategy: z.string().min(1),
  rationale: z.string().min(1),
  recommendedMethods: z.array(
    z.object({
      method: z.string().min(1),
      purpose: z.string().min(1),
      fitReason: z.string().min(1)
    })
  ).min(1),
  facilitationNotes: z.string().min(1),
  inclusionTips: z.array(z.string().min(1)).min(1)
});
var lessonContentOutputSchema = z.object({
  title: z.string().min(1),
  introduction: z.string().min(1),
  sections: z.array(
    z.object({
      heading: z.string().min(1),
      contentType: z.enum([
        "explanation",
        "example",
        "case-study",
        "summary",
        "reading",
        "exercise"
      ]),
      body: z.string().min(1)
    })
  ).min(1),
  keyTakeaways: z.array(z.string().min(1)).min(1)
});
var learningActivityOutputSchema = z.object({
  activities: z.array(
    z.object({
      title: z.string().min(1),
      category: z.string().min(1),
      durationMinutes: z.number().int().min(1),
      instructions: z.string().min(1),
      facilitationNotes: z.string().min(1),
      expectedOutput: z.string().min(1),
      materials: z.array(z.string().min(1))
    })
  ).min(1)
});
var assessmentOutputSchema = z.object({
  assessments: z.array(
    z.object({
      title: z.string().min(1),
      type: z.enum(["diagnostic", "formative", "summative"]),
      linkedOutcome: z.string().min(1),
      timing: z.string().min(1),
      weightPercent: z.number().min(0).max(100),
      instructions: z.string().min(1),
      criteria: z.string().min(1)
    })
  ).min(1),
  alignmentSummary: z.string().min(1)
});
var rubricOutputSchema = z.object({
  title: z.string().min(1),
  levels: z.array(z.string().min(1)).min(3),
  criteria: z.array(
    z.object({
      criterion: z.string().min(1),
      weightPercent: z.number().min(0).max(100),
      descriptors: z.array(z.string().min(1)).min(3)
    })
  ).min(1)
});
var qualityReviewOutputSchema = z.object({
  alignmentScore: z.number().int().min(0).max(100),
  summary: z.string().min(1),
  strengths: z.array(z.string().min(1)).min(1),
  findings: z.array(
    z.object({
      area: z.string().min(1),
      severity: z.enum(["low", "medium", "high"]),
      issue: z.string().min(1)
    })
  ),
  recommendations: z.array(
    z.object({
      action: z.string().min(1),
      impact: z.string().min(1)
    })
  ).min(1)
});
var presenceCoachingOutputSchema = z.object({
  pathway: z.enum(["teaching", "public-speaking"]),
  focusArea: z.string().min(1),
  feedbackSummary: z.string().min(1),
  strengths: z.array(z.string().min(1)).min(1),
  actionableTechniques: z.array(
    z.object({
      technique: z.string().min(1),
      howToPractice: z.string().min(1),
      observableCue: z.string().min(1)
    })
  ).min(1),
  practicePrompt: z.string().min(1)
});
var AI_OUTPUT_SCHEMAS = {
  "instructional-design": instructionalDesignOutputSchema,
  "needs-analysis": needsAnalysisOutputSchema,
  "learning-objectives": learningObjectivesOutputSchema,
  "course-architecture": courseArchitectureOutputSchema,
  methodology: methodologyOutputSchema,
  "lesson-content": lessonContentOutputSchema,
  "learning-activity": learningActivityOutputSchema,
  assessment: assessmentOutputSchema,
  rubric: rubricOutputSchema,
  "quality-review": qualityReviewOutputSchema,
  "presence-coaching": presenceCoachingOutputSchema
};
var AIResponseValidator = class {
  static parseAndValidate(task, rawText) {
    let cleaned = rawText.trim();
    const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    if (fenceMatch && fenceMatch[1]) {
      cleaned = fenceMatch[1].trim();
    }
    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      throw new AppError(
        502,
        "AI_INVALID_JSON",
        "The AI response was not valid JSON and was not saved. Please retry."
      );
    }
    const schema = AI_OUTPUT_SCHEMAS[task];
    const result = schema.safeParse(parsed);
    if (!result.success) {
      throw new AppError(
        502,
        "AI_INVALID_RESPONSE",
        "The AI response was incomplete or did not match the expected structure. Nothing was saved; please retry.",
        {
          details: result.error.issues.slice(0, 6).map((issue) => ({
            path: issue.path.join("."),
            message: issue.message
          }))
        }
      );
    }
    return result.data;
  }
};

// server/services/ai/PromptManager.ts
var LANGUAGE_LABELS = {
  en: "English",
  fr: "French",
  ar: "Arabic"
};
var BASE_SYSTEM_RULES = [
  "You are the WISMU instructional design assistant.",
  "Always respond strictly as valid JSON matching the requested schema.",
  "Your outputs are proposals for human educator review \u2014 never claim changes have been saved automatically.",
  "Do not invent institutional facts, student personal data, or external URLs.",
  "Anchor every recommendation in the provided learning project context and educator request.",
  "Preserve brand names WISMU and WISMU PRESENCE without translating them."
].join(" ");
var JSON_SCHEMAS = {
  "instructional-design": {
    type: "object",
    properties: {
      summary: { type: "string" },
      recommendations: {
        type: "array",
        items: {
          type: "object",
          properties: {
            area: { type: "string" },
            suggestion: { type: "string" },
            rationale: { type: "string" }
          },
          required: ["area", "suggestion", "rationale"]
        }
      },
      nextSteps: { type: "array", items: { type: "string" } }
    },
    required: ["summary", "recommendations", "nextSteps"]
  },
  "needs-analysis": {
    type: "object",
    properties: {
      learnerProfile: { type: "string" },
      priorKnowledge: { type: "string" },
      learningGaps: { type: "string" },
      learningContext: { type: "string" },
      constraints: { type: "string" },
      availableResources: { type: "string" },
      keyAssumptionsToVerify: { type: "array", items: { type: "string" } }
    },
    required: [
      "learnerProfile",
      "priorKnowledge",
      "learningGaps",
      "learningContext",
      "constraints",
      "availableResources",
      "keyAssumptionsToVerify"
    ]
  },
  "learning-objectives": {
    type: "object",
    properties: {
      objectives: {
        type: "array",
        items: {
          type: "object",
          properties: {
            domain: { type: "string", enum: ["cognitive", "affective", "psychomotor"] },
            actionVerb: { type: "string" },
            expectedPerformance: { type: "string" },
            conditions: { type: "string" },
            criteriaForSuccess: { type: "string" },
            statement: { type: "string" }
          },
          required: [
            "domain",
            "actionVerb",
            "expectedPerformance",
            "conditions",
            "criteriaForSuccess",
            "statement"
          ]
        }
      },
      alignmentNote: { type: "string" }
    },
    required: ["objectives", "alignmentNote"]
  },
  "course-architecture": {
    type: "object",
    properties: {
      sequencingRationale: { type: "string" },
      modules: {
        type: "array",
        items: {
          type: "object",
          properties: {
            title: { type: "string" },
            description: { type: "string" },
            estimatedDurationMinutes: { type: "integer" },
            sessions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  durationMinutes: { type: "integer" },
                  learningOutcomes: { type: "array", items: { type: "string" } }
                },
                required: ["title", "durationMinutes", "learningOutcomes"]
              }
            }
          },
          required: ["title", "description", "estimatedDurationMinutes", "sessions"]
        }
      }
    },
    required: ["sequencingRationale", "modules"]
  },
  methodology: {
    type: "object",
    properties: {
      primaryStrategy: { type: "string" },
      rationale: { type: "string" },
      recommendedMethods: {
        type: "array",
        items: {
          type: "object",
          properties: {
            method: { type: "string" },
            purpose: { type: "string" },
            fitReason: { type: "string" }
          },
          required: ["method", "purpose", "fitReason"]
        }
      },
      facilitationNotes: { type: "string" },
      inclusionTips: { type: "array", items: { type: "string" } }
    },
    required: [
      "primaryStrategy",
      "rationale",
      "recommendedMethods",
      "facilitationNotes",
      "inclusionTips"
    ]
  },
  "lesson-content": {
    type: "object",
    properties: {
      title: { type: "string" },
      introduction: { type: "string" },
      sections: {
        type: "array",
        items: {
          type: "object",
          properties: {
            heading: { type: "string" },
            contentType: {
              type: "string",
              enum: ["explanation", "example", "case-study", "summary", "reading", "exercise"]
            },
            body: { type: "string" }
          },
          required: ["heading", "contentType", "body"]
        }
      },
      keyTakeaways: { type: "array", items: { type: "string" } }
    },
    required: ["title", "introduction", "sections", "keyTakeaways"]
  },
  "learning-activity": {
    type: "object",
    properties: {
      activities: {
        type: "array",
        items: {
          type: "object",
          properties: {
            title: { type: "string" },
            category: { type: "string" },
            durationMinutes: { type: "integer" },
            instructions: { type: "string" },
            facilitationNotes: { type: "string" },
            expectedOutput: { type: "string" },
            materials: { type: "array", items: { type: "string" } }
          },
          required: [
            "title",
            "category",
            "durationMinutes",
            "instructions",
            "facilitationNotes",
            "expectedOutput",
            "materials"
          ]
        }
      }
    },
    required: ["activities"]
  },
  assessment: {
    type: "object",
    properties: {
      assessments: {
        type: "array",
        items: {
          type: "object",
          properties: {
            title: { type: "string" },
            type: { type: "string", enum: ["diagnostic", "formative", "summative"] },
            linkedOutcome: { type: "string" },
            timing: { type: "string" },
            weightPercent: { type: "number" },
            instructions: { type: "string" },
            criteria: { type: "string" }
          },
          required: [
            "title",
            "type",
            "linkedOutcome",
            "timing",
            "weightPercent",
            "instructions",
            "criteria"
          ]
        }
      },
      alignmentSummary: { type: "string" }
    },
    required: ["assessments", "alignmentSummary"]
  },
  rubric: {
    type: "object",
    properties: {
      title: { type: "string" },
      levels: { type: "array", items: { type: "string" } },
      criteria: {
        type: "array",
        items: {
          type: "object",
          properties: {
            criterion: { type: "string" },
            weightPercent: { type: "number" },
            descriptors: { type: "array", items: { type: "string" } }
          },
          required: ["criterion", "weightPercent", "descriptors"]
        }
      }
    },
    required: ["title", "levels", "criteria"]
  },
  "quality-review": {
    type: "object",
    properties: {
      alignmentScore: { type: "integer" },
      summary: { type: "string" },
      strengths: { type: "array", items: { type: "string" } },
      findings: {
        type: "array",
        items: {
          type: "object",
          properties: {
            area: { type: "string" },
            severity: { type: "string", enum: ["low", "medium", "high"] },
            issue: { type: "string" }
          },
          required: ["area", "severity", "issue"]
        }
      },
      recommendations: {
        type: "array",
        items: {
          type: "object",
          properties: {
            action: { type: "string" },
            impact: { type: "string" }
          },
          required: ["action", "impact"]
        }
      }
    },
    required: ["alignmentScore", "summary", "strengths", "findings", "recommendations"]
  },
  "presence-coaching": {
    type: "object",
    properties: {
      pathway: { type: "string", enum: ["teaching", "public-speaking"] },
      focusArea: { type: "string" },
      feedbackSummary: { type: "string" },
      strengths: { type: "array", items: { type: "string" } },
      actionableTechniques: {
        type: "array",
        items: {
          type: "object",
          properties: {
            technique: { type: "string" },
            howToPractice: { type: "string" },
            observableCue: { type: "string" }
          },
          required: ["technique", "howToPractice", "observableCue"]
        }
      },
      practicePrompt: { type: "string" }
    },
    required: [
      "pathway",
      "focusArea",
      "feedbackSummary",
      "strengths",
      "actionableTechniques",
      "practicePrompt"
    ]
  }
};
var TASK_INSTRUCTIONS = {
  "instructional-design": "Provide structured, evidence-informed instructional design recommendations tailored to the project context.",
  "needs-analysis": "Draft a structured needs analysis separating learner profile, prior knowledge, learning gaps, context, constraints, resources, and assumptions to verify.",
  "learning-objectives": "Generate 3 to 5 measurable learning objectives using observable action verbs, clear conditions, success criteria, and Bloom domain classification.",
  "course-architecture": "Propose a coherent modular course architecture with sequenced modules, realistic session durations in minutes, and concrete learning outcomes.",
  methodology: "Recommend appropriate instructional methods aligned with the project objectives, target audience, delivery format, and constraints, including inclusive teaching tips.",
  "lesson-content": "Draft structured lesson content sections (explanation, example, case study, or summary) suitable for educator editing before publishing.",
  "learning-activity": "Design 2 to 4 active learning activities with clear timing, step-by-step learner instructions, facilitation notes, expected outputs, and required materials.",
  assessment: "Propose diagnostic, formative, or summative assessments constructively aligned to the project learning outcomes, including timing, weights, and criteria.",
  rubric: "Generate a clear criterion-referenced rubric with 4 performance levels (matching descriptor count per criterion) and balanced percentage weights summing to 100.",
  "quality-review": "Conduct a constructive pedagogical quality review evaluating constructive alignment, measurability, cognitive load, accessibility, and assessment fairness. Score alignmentScore from 0 to 100.",
  "presence-coaching": "Act as the WISMU PRESENCE Presentation, Communication & Performance Coach. Give supportive, concrete feedback and practice drills for either teaching delivery or public speaking."
};
var PromptManager = class {
  static build(params) {
    const langLabel = LANGUAGE_LABELS[params.language] ?? "English";
    const systemInstruction = [
      BASE_SYSTEM_RULES,
      TASK_INSTRUCTIONS[params.task],
      `Write all natural-language values in ${langLabel}.`
    ].join(" ");
    const serializedContext = AIContextBuilder.serialize(params.projectContext);
    const extrasSection = params.extraParameters && Object.keys(params.extraParameters).length > 0 ? `
ADDITIONAL PARAMETERS:
${JSON.stringify(params.extraParameters, null, 2)}` : "";
    const input = [
      `TASK: ${params.task}`,
      `PROJECT CONTEXT (authoritative PostgreSQL record):
${serializedContext}`,
      extrasSection,
      `EDUCATOR REQUEST:
${params.userPrompt.trim()}`
    ].filter(Boolean).join("\n\n");
    return {
      systemInstruction,
      input,
      jsonSchema: JSON_SCHEMAS[params.task]
    };
  }
};

// server/services/ai/taskServices.ts
var TASK_TO_STUDIO = {
  "instructional-design": "concept",
  "needs-analysis": "needs-analysis",
  "learning-objectives": "objectives",
  "course-architecture": "architect",
  methodology: "methodology",
  "lesson-content": "content",
  "learning-activity": "activity",
  assessment: "assessment",
  rubric: "assessment",
  "quality-review": "quality",
  "presence-coaching": "presence"
};
async function generateAiProposal(input) {
  if (!isGeminiConfigured()) {
    throw serviceUnavailable(
      "Server-side AI is not configured. Please attach GEMINI_API_KEY in Settings > Secrets.",
      "AI_NOT_CONFIGURED"
    );
  }
  const config = getAiConfig();
  const studio = input.studio ?? TASK_TO_STUDIO[input.task];
  await AIUsageManager.assertWithinLimits(input.ownerId);
  const projectContext = await AIContextBuilder.build(input.projectId, input.ownerId);
  const resolvedLanguage = input.language ?? projectContext?.instructionLanguage ?? "en";
  const tracking = await AIUsageManager.startInteraction({
    ownerId: input.ownerId,
    projectId: projectContext?.projectId ?? null,
    task: input.task,
    studio,
    model: config.model,
    promptSummary: input.prompt
  });
  try {
    const built = PromptManager.build({
      task: input.task,
      userPrompt: input.prompt,
      language: resolvedLanguage,
      projectContext,
      extraParameters: input.parameters
    });
    const result = await GeminiClient.generate({
      systemInstruction: built.systemInstruction,
      input: built.input,
      jsonSchema: built.jsonSchema,
      thinkingLevel: TASK_THINKING_LEVEL[input.task],
      task: input.task
    });
    const validatedData = AIResponseValidator.parseAndValidate(input.task, result.text);
    await AIUsageManager.finishInteraction({
      ownerId: input.ownerId,
      requestId: tracking.requestId,
      interactionUuid: tracking.interactionUuid,
      status: "completed",
      responseSummary: `Proposal generated (${input.task}) in ${result.latencyMs}ms`
    });
    const usage2 = await AIUsageManager.getUsage(input.ownerId);
    return {
      interactionId: tracking.interactionUuid,
      requestId: tracking.requestId,
      task: input.task,
      status: "proposal",
      requiresUserConfirmation: true,
      model: result.model,
      latencyMs: result.latencyMs,
      data: validatedData,
      usage: usage2
    };
  } catch (err) {
    const appError = AIErrorHandler.handle(err, { task: input.task, model: config.model });
    await AIUsageManager.finishInteraction({
      ownerId: input.ownerId,
      requestId: tracking.requestId,
      interactionUuid: tracking.interactionUuid,
      status: appError.code === "AI_NOT_CONFIGURED" ? "unavailable" : "failed",
      responseSummary: appError.code
    });
    throw appError;
  }
}

// server/services/aiService.ts
init_client();
init_errors();
init_projectService();
import { and as and4, desc as desc2, eq as eq5 } from "drizzle-orm";
function getAiServiceStatus() {
  const config = getAiConfig();
  return {
    configured: isGeminiConfigured(),
    provider: config.provider,
    model: config.model,
    rateLimits: {
      perMinute: config.rateLimitPerMinute,
      perDay: config.rateLimitPerDay
    },
    supportedTasks: [
      "instructional-design",
      "needs-analysis",
      "learning-objectives",
      "course-architecture",
      "methodology",
      "lesson-content",
      "learning-activity",
      "assessment",
      "rubric",
      "quality-review",
      "presence-coaching"
    ]
  };
}
async function listAiRequests(ownerId, options) {
  try {
    if (options.projectId !== void 0) {
      await assertProjectOwner(options.projectId, ownerId);
    }
    const whereClause = options.projectId !== void 0 ? and4(
      eq5(schema_exports.aiRequests.ownerId, ownerId),
      eq5(schema_exports.aiRequests.projectId, options.projectId)
    ) : eq5(schema_exports.aiRequests.ownerId, ownerId);
    return await db.select().from(schema_exports.aiRequests).where(whereClause).orderBy(desc2(schema_exports.aiRequests.createdAt)).limit(options.limit);
  } catch (err) {
    handleDbError("aiService.listAiRequests", err);
  }
}
async function createAiRequest(ownerId, input) {
  if (!isGeminiConfigured()) {
    throw serviceUnavailable(
      "Server-side AI is not configured. Please attach GEMINI_API_KEY in Settings > Secrets.",
      "AI_NOT_CONFIGURED"
    );
  }
  const config = getAiConfig();
  await AIUsageManager.assertWithinLimits(ownerId);
  const projectContext = await AIContextBuilder.build(input.projectId, ownerId);
  const tracking = await AIUsageManager.startInteraction({
    ownerId,
    projectId: projectContext?.projectId ?? null,
    task: input.studio,
    studio: input.studio,
    model: config.model,
    promptSummary: input.prompt
  });
  try {
    const languageLine = input.language ? `Respond in language code: ${input.language}.` : "";
    const dbContextBlock = projectContext ? `PROJECT CONTEXT (from PostgreSQL):
${AIContextBuilder.serialize(projectContext)}` : "";
    const extraContext = input.contextSummary ? `Additional Context: ${input.contextSummary}` : "";
    const composedInput = [dbContextBlock, extraContext, `EDUCATOR REQUEST:
${input.prompt}`].filter(Boolean).join("\n\n");
    const result = await GeminiClient.generate({
      systemInstruction: `You are the WISMU instructional design assistant. Provide clear, actionable proposals for educator review. Never claim content has been saved automatically. ${languageLine}`.trim(),
      input: composedInput,
      thinkingLevel: "low",
      task: input.studio
    });
    await AIUsageManager.finishInteraction({
      ownerId,
      requestId: tracking.requestId,
      interactionUuid: tracking.interactionUuid,
      status: "completed",
      responseSummary: `Free-text proposal generated in ${result.latencyMs}ms`
    });
    const [updated] = await db.select().from(schema_exports.aiRequests).where(and4(eq5(schema_exports.aiRequests.id, tracking.requestId), eq5(schema_exports.aiRequests.ownerId, ownerId))).limit(1);
    if (!updated) throw new Error("AI request log record missing.");
    return {
      request: updated,
      output: result.text,
      requiresUserConfirmation: true,
      model: result.model
    };
  } catch (err) {
    const appError = AIErrorHandler.handle(err, { task: input.studio, model: config.model });
    await AIUsageManager.finishInteraction({
      ownerId,
      requestId: tracking.requestId,
      interactionUuid: tracking.interactionUuid,
      status: appError.code === "AI_NOT_CONFIGURED" ? "unavailable" : "failed",
      responseSummary: appError.code
    });
    throw appError;
  }
}

// server/controllers/aiController.ts
async function status(_req, res) {
  res.status(200).json({ status: getAiServiceStatus() });
}
async function health(req, res) {
  const { result, cacheStatus } = await GeminiClient.healthCheckWithCacheStatus();
  res.setHeader("X-AI-Health-Cache", cacheStatus);
  if (!result.configured) {
    res.status(503).json({
      error: {
        code: "AI_NOT_CONFIGURED",
        message: "Server-side AI is not configured. Please attach GEMINI_API_KEY in Settings > Secrets.",
        requestId: req.requestId
      },
      health: result
    });
    return;
  }
  if (!result.healthy) {
    res.status(503).json({
      error: {
        code: "AI_UNAVAILABLE",
        message: "The AI service is currently unavailable. Please verify configuration and retry.",
        requestId: req.requestId
      },
      health: result
    });
    return;
  }
  res.status(200).json({ health: result });
}
async function usage(req, res) {
  const ownerId = getRequiredUserId(req);
  const snapshot = await AIUsageManager.getUsage(ownerId);
  res.status(200).json({ usage: snapshot });
}
async function list(req, res) {
  const ownerId = getRequiredUserId(req);
  const query = res.locals["query"] ?? {};
  const requests = await listAiRequests(ownerId, {
    projectId: query.projectId,
    limit: query.limit ?? 25
  });
  res.status(200).json({ requests });
}
async function create(req, res) {
  const ownerId = getRequiredUserId(req);
  const result = await createAiRequest(ownerId, req.body);
  res.status(201).json(result);
}
async function generate(req, res) {
  const ownerId = getRequiredUserId(req);
  const body = req.body;
  const proposal = await generateAiProposal({
    ownerId,
    task: body.task,
    projectId: body.projectId,
    studio: body.studio,
    prompt: body.prompt,
    language: body.language,
    parameters: body.parameters
  });
  res.status(200).json({ proposal });
}
async function generateForTask(req, res) {
  const ownerId = getRequiredUserId(req);
  const task = req.params["task"];
  const body = req.body;
  const proposal = await generateAiProposal({
    ownerId,
    task,
    projectId: body.projectId,
    studio: body.studio,
    prompt: body.prompt,
    language: body.language,
    parameters: body.parameters
  });
  res.status(200).json({ proposal });
}

// server/middleware/validate.ts
init_errors();
function formatIssues(error) {
  return error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message
  }));
}
function validateBody(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      next(badRequest("Invalid request body.", formatIssues(result.error)));
      return;
    }
    req.body = result.data;
    next();
  };
}
function validateParams(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      next(badRequest("Invalid route parameters.", formatIssues(result.error)));
      return;
    }
    req.params = result.data;
    next();
  };
}
function validateQuery(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      next(badRequest("Invalid query parameters.", formatIssues(result.error)));
      return;
    }
    res.locals["query"] = result.data;
    next();
  };
}

// server/utils/asyncHandler.ts
function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

// server/routes/aiRoutes.ts
init_errors();

// server/validators/ai.ts
import { z as z3 } from "zod";

// server/validators/common.ts
import { z as z2 } from "zod";
var positiveIntSchema = z2.coerce.number().int("ID must be an integer.").positive("ID must be a positive integer.");
var idParamSchema = z2.object({
  id: positiveIntSchema
});
var projectIdParamSchema = z2.object({
  projectId: positiveIntSchema
});
var projectChildIdParamSchema = z2.object({
  projectId: positiveIntSchema,
  id: positiveIntSchema
});
var paginationQuerySchema = z2.object({
  limit: z2.coerce.number().int().min(1).max(100).default(50),
  offset: z2.coerce.number().int().min(0).default(0)
});
var languageCodeSchema = z2.enum(["en", "fr", "ar"]);
var shortTextSchema = z2.string().trim().max(300);
var longTextSchema = z2.string().trim().max(1e4);
var jsonObjectSchema = z2.record(z2.string(), z2.unknown());

// server/validators/ai.ts
var aiTaskTypeSchema = z3.enum([
  "instructional-design",
  "needs-analysis",
  "learning-objectives",
  "course-architecture",
  "methodology",
  "lesson-content",
  "learning-activity",
  "assessment",
  "rubric",
  "quality-review",
  "presence-coaching"
]);
var aiTaskParamSchema = z3.object({
  task: aiTaskTypeSchema
});
var generateAiProposalSchema = z3.object({
  task: aiTaskTypeSchema,
  projectId: z3.number().int().positive().nullable().optional(),
  studio: z3.string().trim().min(1).max(100).optional(),
  prompt: z3.string().trim().min(5, "Prompt must be at least 5 characters.").max(8e3),
  language: languageCodeSchema.optional(),
  parameters: jsonObjectSchema.optional()
}).strict();
var generateAiTaskBodySchema = z3.object({
  projectId: z3.number().int().positive().nullable().optional(),
  studio: z3.string().trim().min(1).max(100).optional(),
  prompt: z3.string().trim().min(5, "Prompt must be at least 5 characters.").max(8e3),
  language: languageCodeSchema.optional(),
  parameters: jsonObjectSchema.optional()
}).strict();
var createAiRequestSchema = z3.object({
  projectId: z3.number().int().positive().nullable().optional(),
  studio: z3.string().trim().min(1, "Studio identifier is required.").max(100),
  prompt: z3.string().trim().min(5, "Prompt must be at least 5 characters.").max(8e3),
  language: languageCodeSchema.optional(),
  contextSummary: shortTextSchema.optional()
}).strict();
var listAiRequestsQuerySchema = z3.object({
  projectId: z3.coerce.number().int().positive().optional(),
  limit: z3.coerce.number().int().min(1).max(100).default(25)
});

// server/routes/aiRoutes.ts
var HEALTH_WINDOW_MS = 6e4;
var HEALTH_LIMIT_PER_USER = 6;
var HEALTH_LIMIT_GLOBAL = 30;
var healthHitsByUser = /* @__PURE__ */ new Map();
var globalHealthHits = [];
function pruneWindow2(timestamps, cutoff) {
  return timestamps.filter((ts) => ts > cutoff);
}
function throttleAiHealth(req, res, next) {
  const userId = getRequiredUserId(req);
  const now = Date.now();
  const cutoff = now - HEALTH_WINDOW_MS;
  if (healthHitsByUser.size > 500) {
    for (const [key, list14] of healthHitsByUser.entries()) {
      const pruned = pruneWindow2(list14, cutoff);
      if (pruned.length === 0) {
        healthHitsByUser.delete(key);
      } else {
        healthHitsByUser.set(key, pruned);
      }
    }
  }
  globalHealthHits = pruneWindow2(globalHealthHits, cutoff);
  const userHits = pruneWindow2(healthHitsByUser.get(userId) ?? [], cutoff);
  if (userHits.length >= HEALTH_LIMIT_PER_USER || globalHealthHits.length >= HEALTH_LIMIT_GLOBAL) {
    const oldestRelevant = userHits.length >= HEALTH_LIMIT_PER_USER ? userHits[0] : globalHealthHits[0];
    const retryAfterSec = Math.max(1, Math.ceil(((oldestRelevant ?? now) + HEALTH_WINDOW_MS - now) / 1e3));
    res.setHeader("Retry-After", String(retryAfterSec));
    next(
      new AppError(
        429,
        "AI_HEALTH_RATE_LIMIT",
        "Too many AI health check requests. Please wait before retrying."
      )
    );
    return;
  }
  userHits.push(now);
  globalHealthHits.push(now);
  healthHitsByUser.set(userId, userHits);
  next();
}
var aiRouter = Router();
aiRouter.use(...authenticate);
aiRouter.get("/status", asyncHandler(status));
aiRouter.get("/health", throttleAiHealth, asyncHandler(health));
aiRouter.get("/usage", asyncHandler(usage));
aiRouter.get("/requests", validateQuery(listAiRequestsQuerySchema), asyncHandler(list));
aiRouter.post("/requests", validateBody(createAiRequestSchema), asyncHandler(create));
aiRouter.post(
  "/generate",
  validateBody(generateAiProposalSchema),
  asyncHandler(generate)
);
aiRouter.post(
  "/services/:task",
  validateParams(aiTaskParamSchema),
  validateBody(generateAiTaskBodySchema),
  asyncHandler(generateForTask)
);

// server/routes/authRoutes.ts
import { Router as Router2 } from "express";

// server/controllers/authController.ts
async function getMe(req, res) {
  const userId = getRequiredUserId(req);
  const [profile, preferences] = await Promise.all([
    getUserProfile(userId),
    getUserPreferences(userId)
  ]);
  res.status(200).json({
    user: profile,
    preferences,
    auth: {
      uid: req.user?.uid,
      emailVerified: req.user?.emailVerified ?? false
    }
  });
}
async function getProfile(req, res) {
  const userId = getRequiredUserId(req);
  const profile = await getUserProfile(userId);
  res.status(200).json({ profile });
}
async function patchProfile(req, res) {
  const userId = getRequiredUserId(req);
  const profile = await updateUserProfile(userId, req.body);
  res.status(200).json({ profile });
}
async function getPreferences(req, res) {
  const userId = getRequiredUserId(req);
  const preferences = await getUserPreferences(userId);
  res.status(200).json({ preferences });
}
async function putPreferences(req, res) {
  const userId = getRequiredUserId(req);
  const preferences = await upsertUserPreferences(userId, req.body);
  res.status(200).json({ preferences });
}

// server/validators/profile.ts
import { z as z4 } from "zod";
var experienceLevelSchema = z4.enum(["beginner", "intermediate", "advanced"]);
var updateProfileSchema = z4.object({
  fullName: z4.string().trim().min(1).max(160).optional(),
  country: z4.string().trim().max(100).optional(),
  preferredLanguage: languageCodeSchema.optional(),
  professionalRole: z4.string().trim().max(120).optional(),
  experienceLevel: experienceLevelSchema.optional()
}).strict();
var upsertPreferencesSchema = z4.object({
  language: languageCodeSchema.optional(),
  theme: z4.enum(["light", "dark", "system"]).optional(),
  guidanceMode: z4.enum(["guided", "standard", "expert"]).optional(),
  notificationPreferences: z4.record(z4.string().max(64), z4.boolean()).optional()
}).strict();

// server/routes/authRoutes.ts
var authRouter = Router2();
authRouter.use(...authenticate, authUserRateLimit);
authRouter.get("/me", asyncHandler(getMe));
var profileRouter = Router2();
profileRouter.use(...authenticate, authUserRateLimit);
profileRouter.get("/", asyncHandler(getProfile));
profileRouter.patch("/", validateBody(updateProfileSchema), asyncHandler(patchProfile));
profileRouter.get("/preferences", asyncHandler(getPreferences));
profileRouter.put(
  "/preferences",
  validateBody(upsertPreferencesSchema),
  asyncHandler(putPreferences)
);

// server/routes/designEngineRoutes.ts
import { Router as Router3 } from "express";
import { z as z7 } from "zod";
init_instructionalDesignEngine();
var conceptAnalysisSchema = z7.object({
  learningProblem: z7.string().max(4e3).optional(),
  intendedTransformation: z7.string().max(4e3).optional(),
  subject: z7.string().max(300).optional(),
  targetLearners: z7.string().max(1e3).optional(),
  learningContext: z7.string().max(1500).optional(),
  deliveryConstraints: z7.string().max(2e3).optional(),
  evidenceOrTriggers: z7.string().max(3e3).optional(),
  scopeBoundaries: z7.string().max(3e3).optional()
});
var needsAnalysisSchema = z7.object({
  learnerProfile: z7.string().max(4e3).optional(),
  priorKnowledge: z7.string().max(4e3).optional(),
  learningGaps: z7.string().max(4e3).optional(),
  requiredCompetencies: z7.string().max(4e3).optional(),
  learningContext: z7.string().max(4e3).optional(),
  constraints: z7.string().max(4e3).optional(),
  availableResources: z7.string().max(4e3).optional()
});
var validateObjectiveSchema = z7.object({
  actionVerb: z7.string().max(120).default(""),
  expectedPerformance: z7.string().max(2e3).default(""),
  domain: z7.enum(["cognitive", "affective", "psychomotor"]).optional(),
  conditions: z7.string().max(1e3).optional(),
  criteriaForSuccess: z7.string().max(1e3).optional(),
  language: z7.enum(["en", "fr", "ar"]).optional()
});
var recommendMethodologySchema = z7.object({
  objectiveFocus: z7.enum(["foundation", "application", "synthesis"]).optional(),
  learnerLevel: z7.enum(["novice", "intermediate", "advanced"]).optional(),
  contentNature: z7.enum(["conceptual", "procedural", "applied"]).optional(),
  deliveryFormat: z7.enum(["face-to-face", "online", "blended"]).optional(),
  contextConstraints: z7.string().max(3e3).optional()
});
var alignmentCheckBodySchema = z7.object({
  saveReport: z7.boolean().optional().default(false)
});
var designEngineRouter = Router3();
designEngineRouter.use(...authenticate);
designEngineRouter.post(
  "/objectives/validate",
  validateBody(validateObjectiveSchema),
  asyncHandler(async (req, res) => {
    const result = validateBloomObjective(req.body);
    res.status(200).json({ validation: result });
  })
);
designEngineRouter.post(
  "/projects/:projectId/concept-analysis/evaluate",
  validateParams(projectIdParamSchema),
  validateBody(conceptAnalysisSchema),
  asyncHandler(async (req, res) => {
    const evaluation = evaluateConceptAnalysis(req.body);
    res.status(200).json({ evaluation });
  })
);
designEngineRouter.put(
  "/projects/:projectId/concept-analysis",
  validateParams(projectIdParamSchema),
  validateBody(conceptAnalysisSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params["projectId"]);
    const result = await saveApprovedConceptAnalysis(projectId, ownerId, req.body);
    res.status(200).json(result);
  })
);
designEngineRouter.post(
  "/projects/:projectId/needs-analysis/evaluate",
  validateParams(projectIdParamSchema),
  validateBody(needsAnalysisSchema),
  asyncHandler(async (req, res) => {
    const evaluation = evaluateNeedsAnalysis(req.body);
    res.status(200).json({ evaluation });
  })
);
designEngineRouter.put(
  "/projects/:projectId/needs-analysis",
  validateParams(projectIdParamSchema),
  validateBody(needsAnalysisSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params["projectId"]);
    const result = await saveApprovedNeedsAnalysis(projectId, ownerId, req.body);
    res.status(200).json(result);
  })
);
designEngineRouter.get(
  "/projects/:projectId/objectives/audit",
  validateParams(projectIdParamSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params["projectId"]);
    const audit = await auditProjectObjectives(projectId, ownerId);
    res.status(200).json({ audit });
  })
);
designEngineRouter.get(
  "/projects/:projectId/architecture/audit",
  validateParams(projectIdParamSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params["projectId"]);
    const audit = await auditCourseArchitecture(projectId, ownerId);
    res.status(200).json({ audit });
  })
);
designEngineRouter.post(
  "/projects/:projectId/methodology/recommend",
  validateParams(projectIdParamSchema),
  validateBody(recommendMethodologySchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params["projectId"]);
    const recommendation = await recommendFrameworksAndMethods(projectId, ownerId, req.body);
    res.status(200).json({ recommendation });
  })
);
designEngineRouter.get(
  "/projects/:projectId/alignment/check",
  validateParams(projectIdParamSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params["projectId"]);
    const alignment = await checkInstructionalAlignment(projectId, ownerId, { saveReport: false });
    res.status(200).json({ alignment });
  })
);
designEngineRouter.post(
  "/projects/:projectId/alignment/check",
  validateParams(projectIdParamSchema),
  validateBody(alignmentCheckBodySchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params["projectId"]);
    const alignment = await checkInstructionalAlignment(projectId, ownerId, {
      saveReport: Boolean(req.body.saveReport)
    });
    res.status(200).json({ alignment });
  })
);

// server/routes/domainExtrasRoutes.ts
import { Router as Router4 } from "express";
import { z as z8 } from "zod";
init_courseDesignService();
init_domainExtrasService();
var projectModuleParamSchema = z8.object({
  projectId: positiveIntSchema,
  moduleId: z8.string().uuid("Invalid module ID.")
});
var projectSessionParamSchema = z8.object({
  projectId: positiveIntSchema,
  sessionId: z8.string().uuid("Invalid session ID.")
});
var projectContentParamSchema = z8.object({
  projectId: positiveIntSchema,
  contentId: z8.string().uuid("Invalid content ID.")
});
var aiInteractionsRouter = Router4();
aiInteractionsRouter.use(...authenticate);
aiInteractionsRouter.get(
  "/",
  validateQuery(listAiRequestsQuerySchema),
  asyncHandler(async (req, res) => {
    const userId = getRequiredUserId(req);
    const query = res.locals["query"] ?? {};
    const interactions = await listAiInteractions(userId, query.projectId);
    res.status(200).json({ interactions });
  })
);
function registerProjectExtraRoutes(projectRouter2) {
  projectRouter2.get(
    "/:projectId/needs-analysis",
    validateParams(projectIdParamSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params["projectId"]);
      const needsAnalysis = await getNeedsAnalysis(projectId, ownerId);
      res.status(200).json({ needsAnalysis });
    })
  );
  projectRouter2.put(
    "/:projectId/needs-analysis",
    validateParams(projectIdParamSchema),
    validateBody(upsertNeedsAnalysisSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params["projectId"]);
      const needsAnalysis = await upsertNeedsAnalysis(projectId, ownerId, req.body);
      res.status(200).json({ needsAnalysis });
    })
  );
  projectRouter2.get(
    "/:projectId/modules",
    validateParams(projectIdParamSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params["projectId"]);
      const modules = await listCourseModules(projectId, ownerId);
      res.status(200).json({ modules });
    })
  );
  projectRouter2.post(
    "/:projectId/modules",
    validateParams(projectIdParamSchema),
    validateBody(createCourseModuleSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params["projectId"]);
      const module = await createCourseModule(projectId, ownerId, req.body);
      res.status(201).json({ module });
    })
  );
  projectRouter2.patch(
    "/:projectId/modules/:moduleId",
    validateParams(projectModuleParamSchema),
    validateBody(updateCourseModuleSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params["projectId"]);
      const moduleId = String(req.params["moduleId"]);
      const module = await updateCourseModule(projectId, moduleId, ownerId, req.body);
      res.status(200).json({ module });
    })
  );
  projectRouter2.delete(
    "/:projectId/modules/:moduleId",
    validateParams(projectModuleParamSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params["projectId"]);
      const moduleId = String(req.params["moduleId"]);
      await deleteCourseModule(projectId, moduleId, ownerId);
      res.status(204).end();
    })
  );
  projectRouter2.get(
    "/:projectId/modules/:moduleId/sessions",
    validateParams(projectModuleParamSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params["projectId"]);
      const moduleId = String(req.params["moduleId"]);
      const sessions = await listCourseSessions(projectId, moduleId, ownerId);
      res.status(200).json({ sessions });
    })
  );
  projectRouter2.post(
    "/:projectId/modules/:moduleId/sessions",
    validateParams(projectModuleParamSchema),
    validateBody(createCourseSessionSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params["projectId"]);
      const moduleId = String(req.params["moduleId"]);
      const session = await createCourseSession(projectId, moduleId, ownerId, req.body);
      res.status(201).json({ session });
    })
  );
  projectRouter2.patch(
    "/:projectId/sessions/:sessionId",
    validateParams(projectSessionParamSchema),
    validateBody(updateCourseSessionSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params["projectId"]);
      const sessionId = String(req.params["sessionId"]);
      const session = await updateCourseSession(projectId, sessionId, ownerId, req.body);
      res.status(200).json({ session });
    })
  );
  projectRouter2.delete(
    "/:projectId/sessions/:sessionId",
    validateParams(projectSessionParamSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params["projectId"]);
      const sessionId = String(req.params["sessionId"]);
      await deleteCourseSession(projectId, sessionId, ownerId);
      res.status(204).end();
    })
  );
  projectRouter2.get(
    "/:projectId/sessions/:sessionId/contents",
    validateParams(projectSessionParamSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params["projectId"]);
      const sessionId = String(req.params["sessionId"]);
      const contents = await listLearningContents(projectId, sessionId, ownerId);
      res.status(200).json({ contents });
    })
  );
  projectRouter2.post(
    "/:projectId/sessions/:sessionId/contents",
    validateParams(projectSessionParamSchema),
    validateBody(createLearningContentSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params["projectId"]);
      const sessionId = String(req.params["sessionId"]);
      const content = await createLearningContent(projectId, sessionId, ownerId, req.body);
      res.status(201).json({ content });
    })
  );
  projectRouter2.patch(
    "/:projectId/contents/:contentId",
    validateParams(projectContentParamSchema),
    validateBody(updateLearningContentSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params["projectId"]);
      const contentId = String(req.params["contentId"]);
      const content = await updateLearningContent(projectId, contentId, ownerId, req.body);
      res.status(200).json({ content });
    })
  );
  projectRouter2.delete(
    "/:projectId/contents/:contentId",
    validateParams(projectContentParamSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params["projectId"]);
      const contentId = String(req.params["contentId"]);
      await deleteLearningContent(projectId, contentId, ownerId);
      res.status(204).end();
    })
  );
  projectRouter2.get(
    "/:projectId/quality-reports",
    validateParams(projectIdParamSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params["projectId"]);
      const reports = await listQualityReports(projectId, ownerId);
      res.status(200).json({ reports });
    })
  );
  projectRouter2.post(
    "/:projectId/quality-reports",
    validateParams(projectIdParamSchema),
    validateBody(createQualityReportSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params["projectId"]);
      const report = await createQualityReport(projectId, ownerId, req.body);
      res.status(201).json({ report });
    })
  );
  projectRouter2.get(
    "/:projectId/project-versions",
    validateParams(projectIdParamSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params["projectId"]);
      const versions = await listProjectVersions(projectId, ownerId);
      res.status(200).json({ versions });
    })
  );
}

// server/routes/exportRoutes.ts
init_client();
import { and as and9, eq as eq10 } from "drizzle-orm";
import { Router as Router5 } from "express";
import { z as z9 } from "zod";

// server/services/export/docxGenerator.ts
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  LevelFormat,
  Packer,
  PageBreak,
  PageNumber,
  PageOrientation,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType
} from "docx";

// server/services/export/bidi.ts
var ARABIC_BASE_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
var ARABIC_NSM_RE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/;
var ARABIC_INDIC_DIGIT_RE = /[\u0660-\u0669\u06F0-\u06F9]/;
var OPEN_TO_CLOSE = /* @__PURE__ */ new Map([
  ["(", ")"],
  ["[", "]"],
  ["{", "}"],
  ["\xAB", "\xBB"],
  ["<", ">"]
]);
var CLOSE_TO_OPEN = /* @__PURE__ */ new Map([
  [")", "("],
  ["]", "["],
  ["}", "{"],
  ["\xBB", "\xAB"],
  [">", "<"]
]);
var MIRROR_MAP = /* @__PURE__ */ new Map([
  ["(", ")"],
  [")", "("],
  ["[", "]"],
  ["]", "["],
  ["{", "}"],
  ["}", "{"],
  ["\xAB", "\xBB"],
  ["\xBB", "\xAB"],
  ["<", ">"],
  [">", "<"]
]);
function isArabicChar(ch) {
  return ARABIC_BASE_RE.test(ch) && !ARABIC_INDIC_DIGIT_RE.test(ch);
}
function classifyChar(ch) {
  if (ch === " " || ch === "	" || ch === "\xA0") return "WS";
  if (ARABIC_NSM_RE.test(ch)) return "NSM";
  if (ARABIC_INDIC_DIGIT_RE.test(ch) || ch >= "0" && ch <= "9") return "EN";
  if (isArabicChar(ch)) {
    if (ch === "\u060C" || ch === "\u061B" || ch === "\u061F") return "ON";
    if (ch === "\u066A") return "ET";
    return "AL";
  }
  if (ch === "+" || ch === "-") return "ES";
  if (ch === "%" || ch === "$" || ch === "\u20AC" || ch === "\xA3" || ch === "\xB0") return "ET";
  if (ch === "." || ch === "," || ch === ":" || ch === "/" || ch === "\u202F") return "CS";
  if (/[A-Za-z\u00C0-\u024F\u0370-\u03FF\u0400-\u04FF]/.test(ch)) return "L";
  if (OPEN_TO_CLOSE.has(ch) || CLOSE_TO_OPEN.has(ch)) return "ON";
  if (/[!?;#"'`&*=~^|@—–•…]/.test(ch)) return "ON";
  return "ON";
}
function mirrorIfRtl(ch, level) {
  if (level % 2 === 1) {
    return MIRROR_MAP.get(ch) ?? ch;
  }
  return ch;
}
function reorderLineBidi(line, baseDirection) {
  const chars = Array.from(line);
  const n = chars.length;
  if (n === 0) return [];
  const baseLevel = baseDirection === "rtl" ? 1 : 0;
  const e = baseLevel === 1 ? "R" : "L";
  const origClasses = chars.map(classifyChar);
  const types = [...origClasses];
  for (let i2 = 0; i2 < n; i2++) {
    if (types[i2] === "NSM") {
      types[i2] = i2 > 0 ? types[i2 - 1] : e;
    }
  }
  let lastStrong = e;
  for (let i2 = 0; i2 < n; i2++) {
    const t = types[i2];
    if (t === "L" || t === "AL") {
      lastStrong = t;
    } else if (t === "EN" && lastStrong === "AL") {
      types[i2] = "EN";
    }
  }
  for (let i2 = 0; i2 < n - 1; i2++) {
    if (chars[i2] === "#" && types[i2 + 1] === "EN") {
      types[i2] = "EN";
    }
  }
  const dirTypes = types.map(
    (t) => t === "AL" ? "R" : t === "NSM" ? e : t
  );
  for (let i2 = 1; i2 < n - 1; i2++) {
    if ((dirTypes[i2] === "ES" || dirTypes[i2] === "CS") && dirTypes[i2 - 1] === "EN" && dirTypes[i2 + 1] === "EN") {
      dirTypes[i2] = "EN";
    }
  }
  for (let i2 = 0; i2 < n; i2++) {
    if (dirTypes[i2] === "ET") {
      let leftEn = false;
      for (let j = i2 - 1; j >= 0 && (dirTypes[j] === "ET" || dirTypes[j] === "EN"); j--) {
        if (dirTypes[j] === "EN") {
          leftEn = true;
          break;
        }
      }
      let rightEn = false;
      for (let j = i2 + 1; j < n && (dirTypes[j] === "ET" || dirTypes[j] === "EN"); j++) {
        if (dirTypes[j] === "EN") {
          rightEn = true;
          break;
        }
      }
      if (leftEn || rightEn) dirTypes[i2] = "EN";
    }
  }
  for (let i2 = 0; i2 < n; i2++) {
    if (dirTypes[i2] === "ES" || dirTypes[i2] === "ET" || dirTypes[i2] === "CS") {
      dirTypes[i2] = "ON";
    }
  }
  let strongForEn = e;
  for (let i2 = 0; i2 < n; i2++) {
    if (dirTypes[i2] === "L" || dirTypes[i2] === "R") {
      strongForEn = dirTypes[i2];
    } else if (dirTypes[i2] === "EN" && strongForEn === "L") {
      dirTypes[i2] = "L";
    }
  }
  const stack = [];
  const pairs = [];
  for (let i2 = 0; i2 < n; i2++) {
    const ch = chars[i2];
    if (OPEN_TO_CLOSE.has(ch)) {
      stack.push({ ch, idx: i2 });
    } else if (CLOSE_TO_OPEN.has(ch)) {
      const expectedOpen = CLOSE_TO_OPEN.get(ch);
      for (let s = stack.length - 1; s >= 0; s--) {
        if (stack[s].ch === expectedOpen) {
          pairs.push([stack[s].idx, i2]);
          stack.length = s;
          break;
        }
      }
    }
  }
  pairs.sort((a, b) => a[0] - b[0]);
  const strongDir = (t) => {
    if (t === "L") return "L";
    if (t === "R" || t === "EN") return "R";
    return null;
  };
  for (const [openIdx, closeIdx] of pairs) {
    let foundEmbedding = false;
    let foundOpposite = false;
    for (let k = openIdx + 1; k < closeIdx; k++) {
      const sd = strongDir(dirTypes[k]);
      if (sd === e) {
        foundEmbedding = true;
        break;
      }
      if (sd && sd !== e) {
        foundOpposite = true;
      }
    }
    if (foundEmbedding) {
      dirTypes[openIdx] = e;
      dirTypes[closeIdx] = e;
    } else if (foundOpposite) {
      let prevStrong = e;
      for (let k = openIdx - 1; k >= 0; k--) {
        const sd = strongDir(dirTypes[k]);
        if (sd) {
          prevStrong = sd;
          break;
        }
      }
      const chosen = prevStrong === e ? e : prevStrong;
      dirTypes[openIdx] = chosen;
      dirTypes[closeIdx] = chosen;
    }
  }
  let i = 0;
  while (i < n) {
    if (dirTypes[i] === "ON" || dirTypes[i] === "WS") {
      const start = i;
      while (i < n && (dirTypes[i] === "ON" || dirTypes[i] === "WS")) i++;
      const prev = start > 0 ? strongDir(dirTypes[start - 1]) ?? e : e;
      const next = i < n ? strongDir(dirTypes[i]) ?? e : e;
      const resolved = prev === next ? prev : e;
      for (let k = start; k < i; k++) dirTypes[k] = resolved;
    } else {
      i++;
    }
  }
  const levels = dirTypes.map((t) => {
    if (baseLevel === 0) {
      if (t === "R") return 1;
      if (t === "EN") return 2;
      return 0;
    }
    if (t === "L" || t === "EN") return 2;
    return 1;
  });
  const visualChars = chars.map((ch, idx) => ({
    ch: mirrorIfRtl(ch, levels[idx]),
    level: levels[idx],
    isArabic: origClasses[idx] === "AL" || origClasses[idx] === "NSM" && idx > 0 && origClasses[idx - 1] === "AL"
  }));
  for (let idx = 1; idx < n; idx++) {
    if (origClasses[idx] === "NSM" && visualChars[idx - 1].isArabic) {
      visualChars[idx].isArabic = true;
    }
  }
  let maxLevel = 0;
  for (const lvl of levels) {
    if (lvl > maxLevel) maxLevel = lvl;
  }
  for (let lvl = maxLevel; lvl >= 1; lvl--) {
    let idx = 0;
    while (idx < n) {
      if (visualChars[idx].level >= lvl) {
        const start = idx;
        while (idx < n && visualChars[idx].level >= lvl) idx++;
        let l = start;
        let r = idx - 1;
        while (l < r) {
          const tmp = visualChars[l];
          visualChars[l] = visualChars[r];
          visualChars[r] = tmp;
          l++;
          r--;
        }
      } else {
        idx++;
      }
    }
  }
  const segments = [];
  let pos = 0;
  while (pos < visualChars.length) {
    const isAr = visualChars[pos].isArabic;
    const lvl = visualChars[pos].level;
    let end = pos + 1;
    while (end < visualChars.length && visualChars[end].isArabic === isAr && visualChars[end].level === lvl) {
      end++;
    }
    const slice = visualChars.slice(pos, end);
    const text2 = isAr ? slice.map((s) => s.ch).reverse().join("") : slice.map((s) => s.ch).join("");
    segments.push({ text: text2, isArabic: isAr, level: lvl });
    pos = end;
  }
  return segments;
}
function splitDirectionalRunsForDocx(text2, baseDirection) {
  if (!text2) return [];
  const chars = Array.from(text2);
  const runs = [];
  const isBaseRtl = baseDirection === "rtl";
  const isStrongArabic = (ch) => isArabicChar(ch) || ARABIC_NSM_RE.test(ch);
  const isStrongLatinOrDigit = (ch) => /[A-Za-z0-9\u00C0-\u024F\u0370-\u03FF\u0400-\u04FF]/.test(ch);
  const hasAnyArabic = chars.some(isStrongArabic);
  if (!hasAnyArabic) {
    return [{ text: text2, isRtl: false }];
  }
  let curText = "";
  let curRtl = isStrongArabic(chars[0]) ? true : isStrongLatinOrDigit(chars[0]) ? false : isBaseRtl;
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    let targetRtl;
    if (isStrongArabic(ch)) {
      targetRtl = true;
    } else if (isStrongLatinOrDigit(ch)) {
      targetRtl = false;
    } else {
      const prevLtr = i > 0 && isStrongLatinOrDigit(chars[i - 1]);
      let nextLtr = false;
      for (let j = i + 1; j < chars.length; j++) {
        if (isStrongArabic(chars[j])) break;
        if (isStrongLatinOrDigit(chars[j])) {
          nextLtr = true;
          break;
        }
      }
      targetRtl = prevLtr && nextLtr ? false : isBaseRtl && !prevLtr && ch !== "%" && ch !== "#" ? curRtl : curRtl;
    }
    if (curText && targetRtl !== curRtl) {
      runs.push({ text: curText, isRtl: curRtl });
      curText = ch;
      curRtl = targetRtl;
    } else {
      curText += ch;
      curRtl = targetRtl;
    }
  }
  if (curText) {
    runs.push({ text: curText, isRtl: curRtl });
  }
  return runs;
}

// server/services/export/fontResolver.ts
import fs from "node:fs";
var LATIN_REGULAR_CANDIDATES = [
  "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf",
  "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
  "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"
];
var LATIN_BOLD_CANDIDATES = [
  "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
  "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
  "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
];
var LATIN_ITALIC_CANDIDATES = [
  "/usr/share/fonts/truetype/noto/NotoSans-Italic.ttf",
  "/usr/share/fonts/truetype/dejavu/DejaVuSans-Oblique.ttf",
  "/usr/share/fonts/truetype/liberation/LiberationSans-Italic.ttf"
];
var ARABIC_REGULAR_CANDIDATES = [
  "/usr/share/fonts/truetype/noto/NotoNaskhArabic-Regular.ttf",
  "/usr/share/fonts/truetype/noto/NotoSansArabic-Regular.ttf"
];
var ARABIC_BOLD_CANDIDATES = [
  "/usr/share/fonts/truetype/noto/NotoNaskhArabic-Bold.ttf",
  "/usr/share/fonts/truetype/noto/NotoSansArabic-Bold.ttf"
];
var FALLBACK_REGULAR_CANDIDATES = [
  "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
];
var FALLBACK_BOLD_CANDIDATES = [
  "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
  "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
];
var ARABIC_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
function firstExisting(candidates) {
  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) return candidate;
    } catch {
    }
  }
  return null;
}
var cachedFonts = null;
function resolveExportFonts() {
  if (cachedFonts) return cachedFonts;
  const latinRegular = firstExisting(LATIN_REGULAR_CANDIDATES);
  const latinBold = firstExisting(LATIN_BOLD_CANDIDATES) ?? latinRegular;
  const latinItalic = firstExisting(LATIN_ITALIC_CANDIDATES) ?? latinRegular;
  const arabicRegular = firstExisting(ARABIC_REGULAR_CANDIDATES);
  const arabicBold = firstExisting(ARABIC_BOLD_CANDIDATES) ?? arabicRegular;
  const fallbackRegular = firstExisting(FALLBACK_REGULAR_CANDIDATES);
  const fallbackBold = firstExisting(FALLBACK_BOLD_CANDIDATES) ?? fallbackRegular;
  cachedFonts = {
    latinRegular,
    latinBold,
    latinItalic,
    arabicRegular,
    arabicBold,
    fallbackRegular,
    fallbackBold,
    latinFontName: latinRegular?.includes("NotoSans") ? "Noto Sans" : "Arial",
    arabicFontName: arabicRegular?.includes("NotoNaskh") ? "Noto Naskh Arabic" : "Noto Sans Arabic",
    hasUnicodeLatin: Boolean(latinRegular),
    hasArabicFont: Boolean(arabicRegular)
  };
  return cachedFonts;
}
function containsArabicText(text2) {
  return ARABIC_REGEX.test(text2);
}

// server/services/export/types.ts
var DOCUMENT_MIME_TYPES = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
};
var DEFAULT_A4_MARGINS_PT = {
  top: 52,
  right: 46,
  bottom: 52,
  left: 46
};
function normalizeDocumentLanguage(raw) {
  const lower = String(raw ?? "").trim().toLowerCase();
  if (lower.startsWith("fr")) return "fr";
  if (lower.startsWith("ar")) return "ar";
  return "en";
}
function directionForLanguage(language) {
  return language === "ar" ? "rtl" : "ltr";
}

// server/services/export/docxGenerator.ts
var A4_WIDTH_TWIPS = 11906;
var A4_HEIGHT_TWIPS = 16838;
var COLORS = {
  ink: "0F172A",
  body: "1E293B",
  muted: "475569",
  subtle: "64748B",
  accent: "312E81",
  accentMid: "4338CA",
  accentSoft: "EEF2FF",
  surfaceAlt: "F8FAFC",
  border: "CBD5E1",
  hairline: "E2E8F0",
  infoBg: "F0F9FF",
  infoBorder: "0284C7",
  warnBg: "FFFBEB",
  warnBorder: "D97706",
  disclaimerBg: "F1F5F9",
  disclaimerBorder: "475569"
};
function ptToTwips(pt) {
  return Math.round(pt * 20);
}
function ptToHalfPoints(pt) {
  return Math.round(pt * 2);
}
function buildFontProp(latinName, arabicName) {
  return {
    ascii: latinName,
    hAnsi: latinName,
    cs: arabicName,
    eastAsia: latinName
  };
}
function pageWordLabels(language) {
  if (language === "fr") return { page: "Page ", of: " sur ", refs: "R\xE9f\xE9rences" };
  if (language === "ar") return { page: "\u0635\u0641\u062D\u0629 ", of: " \u0645\u0646 ", refs: "\u0627\u0644\u0645\u0631\u0627\u062C\u0639" };
  return { page: "Page ", of: " of ", refs: "References" };
}
function normalizeColumnWidths(headers, percentages) {
  const count3 = headers.length;
  if (count3 === 0) return [];
  if (percentages && percentages.length === count3) {
    const sum = percentages.reduce((s, n) => s + (n > 0 ? n : 1), 0);
    return percentages.map((p) => Math.max(5, Math.round(Math.max(1, p) / sum * 100)));
  }
  const even = Math.floor(100 / count3);
  return headers.map((_, idx) => idx === count3 - 1 ? 100 - even * (count3 - 1) : even);
}
async function generateDocxBuffer(documentModel, options = {}) {
  const fonts = resolveExportFonts();
  const fontProp = buildFontProp(fonts.latinFontName, fonts.arabicFontName);
  const orientation = options.orientation ?? "portrait";
  const isLandscape = orientation === "landscape";
  const isRtl = documentModel.direction === "rtl";
  const defaultAlign = isRtl ? AlignmentType.RIGHT : AlignmentType.LEFT;
  const showPageNumbers = options.showPageNumbers ?? true;
  const includeCoverBlock = options.includeCoverBlock ?? true;
  const labels = pageWordLabels(documentModel.language);
  const margins = {
    top: options.margins?.top ?? DEFAULT_A4_MARGINS_PT.top,
    right: options.margins?.right ?? DEFAULT_A4_MARGINS_PT.right,
    bottom: options.margins?.bottom ?? DEFAULT_A4_MARGINS_PT.bottom,
    left: options.margins?.left ?? DEFAULT_A4_MARGINS_PT.left
  };
  const makeRun = (text2, opts = {}) => {
    const { sizePt = 10, forceRtl, ...rest } = opts;
    return new TextRun({
      text: text2,
      font: fontProp,
      size: ptToHalfPoints(sizePt),
      rightToLeft: forceRtl ? true : void 0,
      ...rest
    });
  };
  const makeRuns = (text2, opts = {}) => {
    if (!text2) return [makeRun("", opts)];
    const parts = splitDirectionalRunsForDocx(text2, documentModel.direction);
    if (parts.length === 0) return [makeRun("", opts)];
    return parts.map((part) => makeRun(part.text, { ...opts, forceRtl: part.isRtl }));
  };
  const makeParagraph = (children, opts = {}) => new Paragraph({
    alignment: opts.alignment ?? defaultAlign,
    ...isRtl ? { bidirectional: true } : {},
    ...opts,
    children
  });
  const orderedListRefs = [];
  let nextOrderedListIndex = 0;
  const contentChildren = [];
  if (includeCoverBlock) {
    const brandText = (documentModel.metadata.institution || "WISMU").toUpperCase();
    contentChildren.push(
      makeParagraph(makeRuns(brandText, { bold: true, color: COLORS.accentMid, sizePt: 9 }), {
        spacing: { before: 40, after: 80 },
        border: {
          top: { color: COLORS.accent, style: BorderStyle.SINGLE, size: 24, space: 10 }
        }
      })
    );
    contentChildren.push(
      makeParagraph(makeRuns(documentModel.title, { bold: true, color: COLORS.ink, sizePt: 22 }), {
        heading: HeadingLevel.TITLE,
        spacing: { after: 100 }
      })
    );
    if (documentModel.subtitle) {
      contentChildren.push(
        makeParagraph(makeRuns(documentModel.subtitle, { color: COLORS.muted, sizePt: 11.5 }), {
          spacing: { after: 120 }
        })
      );
    }
    const metaParts = [];
    if (documentModel.metadata.version) metaParts.push(`v${documentModel.metadata.version}`);
    if (documentModel.metadata.status) metaParts.push(documentModel.metadata.status);
    metaParts.push(documentModel.language.toUpperCase());
    if (documentModel.metadata.generatedAt) {
      metaParts.push(documentModel.metadata.generatedAt.slice(0, 10));
    }
    if (documentModel.metadata.author) metaParts.push(documentModel.metadata.author);
    contentChildren.push(
      makeParagraph(makeRuns(metaParts.join("  \u2022  "), { color: COLORS.subtle, sizePt: 8.5 }), {
        spacing: { after: 240 },
        border: {
          bottom: { color: COLORS.border, style: BorderStyle.SINGLE, size: 6, space: 8 }
        }
      })
    );
  }
  const pushBlock = (block) => {
    switch (block.type) {
      case "pageBreak":
        contentChildren.push(new Paragraph({ children: [new PageBreak()] }));
        return;
      case "spacer":
        contentChildren.push(
          makeParagraph([makeRun("")], {
            spacing: { after: ptToTwips(block.height ?? 10) }
          })
        );
        return;
      case "heading": {
        const headingLevel = block.level === 1 ? HeadingLevel.HEADING_1 : block.level === 2 ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3;
        const sizePt = block.level === 1 ? 14 : block.level === 2 ? 12 : 10.5;
        contentChildren.push(
          makeParagraph(
            makeRuns(block.text, {
              bold: true,
              sizePt,
              color: block.level === 1 ? COLORS.accent : COLORS.ink
            }),
            {
              heading: headingLevel,
              keepNext: true,
              spacing: { before: block.level === 1 ? 220 : 140, after: 80 }
            }
          )
        );
        return;
      }
      case "paragraph":
        contentChildren.push(
          makeParagraph(
            makeRuns(block.text, {
              bold: block.bold,
              italics: block.italic,
              sizePt: 10,
              color: block.muted ? COLORS.muted : COLORS.body
            }),
            { spacing: { after: 110, line: 276 } }
          )
        );
        return;
      case "list": {
        if (block.ordered) {
          const ref = `wismu-ordered-${nextOrderedListIndex++}`;
          orderedListRefs.push(ref);
          for (const item of block.items) {
            contentChildren.push(
              makeParagraph(makeRuns(item, { sizePt: 9.5, color: COLORS.body }), {
                numbering: { reference: ref, level: 0 },
                spacing: { after: 60, line: 260 }
              })
            );
          }
        } else {
          for (const item of block.items) {
            contentChildren.push(
              makeParagraph(makeRuns(item, { sizePt: 9.5, color: COLORS.body }), {
                bullet: { level: 0 },
                spacing: { after: 60, line: 260 }
              })
            );
          }
        }
        return;
      }
      case "table": {
        if (block.headers.length === 0) return;
        if (block.caption) {
          contentChildren.push(
            makeParagraph(
              makeRuns(block.caption, { bold: true, sizePt: 9.5, color: COLORS.muted }),
              { keepNext: true, spacing: { before: 80, after: 60 } }
            )
          );
        }
        const colPercents = normalizeColumnWidths(block.headers, block.columnWidths);
        const headerRow = new TableRow({
          tableHeader: true,
          cantSplit: true,
          children: block.headers.map(
            (header, idx) => new TableCell({
              width: { size: colPercents[idx], type: WidthType.PERCENTAGE },
              shading: { fill: COLORS.accentSoft, type: ShadingType.CLEAR, color: "auto" },
              margins: { top: 90, bottom: 90, left: 110, right: 110 },
              borders: {
                top: { style: BorderStyle.SINGLE, size: 4, color: COLORS.hairline },
                bottom: { style: BorderStyle.SINGLE, size: 12, color: COLORS.accentMid },
                left: { style: BorderStyle.SINGLE, size: 4, color: COLORS.hairline },
                right: { style: BorderStyle.SINGLE, size: 4, color: COLORS.hairline }
              },
              children: [
                makeParagraph(makeRuns(header, { bold: true, sizePt: 9, color: COLORS.ink }), {
                  spacing: { after: 0 }
                })
              ]
            })
          )
        });
        const dataRows = block.rows.map(
          (row, rowIdx) => new TableRow({
            cantSplit: true,
            children: block.headers.map((_, colIdx) => {
              const value = String(row[colIdx] ?? "");
              return new TableCell({
                width: { size: colPercents[colIdx], type: WidthType.PERCENTAGE },
                shading: rowIdx % 2 === 1 ? { fill: COLORS.surfaceAlt, type: ShadingType.CLEAR, color: "auto" } : void 0,
                margins: { top: 75, bottom: 75, left: 110, right: 110 },
                borders: {
                  top: { style: BorderStyle.SINGLE, size: 4, color: COLORS.hairline },
                  bottom: { style: BorderStyle.SINGLE, size: 4, color: COLORS.hairline },
                  left: { style: BorderStyle.SINGLE, size: 4, color: COLORS.hairline },
                  right: { style: BorderStyle.SINGLE, size: 4, color: COLORS.hairline }
                },
                children: [
                  makeParagraph(makeRuns(value, { sizePt: 8.8, color: COLORS.body }), {
                    spacing: { after: 0, line: 240 }
                  })
                ]
              });
            })
          })
        );
        contentChildren.push(
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            ...isRtl ? { visuallyRightToLeft: true } : {},
            rows: [headerRow, ...dataRows]
          })
        );
        contentChildren.push(makeParagraph([makeRun("")], { spacing: { after: 100 } }));
        return;
      }
      case "note": {
        const fill = block.variant === "warning" ? COLORS.warnBg : block.variant === "disclaimer" ? COLORS.disclaimerBg : COLORS.infoBg;
        const accentColor = block.variant === "warning" ? COLORS.warnBorder : block.variant === "disclaimer" ? COLORS.disclaimerBorder : COLORS.infoBorder;
        const noneBorder = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
        const accentBorder = { style: BorderStyle.SINGLE, size: 24, color: accentColor };
        const noteParagraphs = [];
        if (block.title) {
          noteParagraphs.push(
            makeParagraph(makeRuns(block.title, { bold: true, sizePt: 9.5, color: COLORS.ink }), {
              spacing: { after: 50 }
            })
          );
        }
        noteParagraphs.push(
          makeParagraph(makeRuns(block.text, { sizePt: 9, color: COLORS.body }), {
            spacing: { after: 0, line: 250 }
          })
        );
        contentChildren.push(
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            ...isRtl ? { visuallyRightToLeft: true } : {},
            rows: [
              new TableRow({
                cantSplit: true,
                children: [
                  new TableCell({
                    width: { size: 100, type: WidthType.PERCENTAGE },
                    shading: { fill, type: ShadingType.CLEAR, color: "auto" },
                    margins: { top: 120, bottom: 120, left: 160, right: 160 },
                    borders: {
                      top: noneBorder,
                      bottom: noneBorder,
                      left: isRtl ? noneBorder : accentBorder,
                      right: isRtl ? accentBorder : noneBorder
                    },
                    children: noteParagraphs
                  })
                ]
              })
            ]
          })
        );
        contentChildren.push(makeParagraph([makeRun("")], { spacing: { after: 100 } }));
        return;
      }
      case "keyValue": {
        const rows = block.pairs.map(
          (pair) => new TableRow({
            cantSplit: true,
            children: [
              new TableCell({
                width: { size: 34, type: WidthType.PERCENTAGE },
                shading: { fill: COLORS.surfaceAlt, type: ShadingType.CLEAR, color: "auto" },
                margins: { top: 75, bottom: 75, left: 100, right: 100 },
                borders: {
                  top: { style: BorderStyle.SINGLE, size: 4, color: COLORS.hairline },
                  bottom: { style: BorderStyle.SINGLE, size: 4, color: COLORS.hairline },
                  left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
                  right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" }
                },
                children: [
                  makeParagraph(
                    makeRuns(pair.label, { bold: true, sizePt: 9, color: COLORS.muted }),
                    { spacing: { after: 0 } }
                  )
                ]
              }),
              new TableCell({
                width: { size: 66, type: WidthType.PERCENTAGE },
                margins: { top: 75, bottom: 75, left: 100, right: 100 },
                borders: {
                  top: { style: BorderStyle.SINGLE, size: 4, color: COLORS.hairline },
                  bottom: { style: BorderStyle.SINGLE, size: 4, color: COLORS.hairline },
                  left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
                  right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" }
                },
                children: [
                  makeParagraph(makeRuns(pair.value || "\u2014", { sizePt: 9, color: COLORS.body }), {
                    spacing: { after: 0 }
                  })
                ]
              })
            ]
          })
        );
        if (rows.length > 0) {
          contentChildren.push(
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              ...isRtl ? { visuallyRightToLeft: true } : {},
              rows
            })
          );
          contentChildren.push(makeParagraph([makeRun("")], { spacing: { after: 100 } }));
        }
      }
    }
  };
  for (const section of documentModel.sections) {
    if (section.pageBreakBefore) {
      contentChildren.push(new Paragraph({ children: [new PageBreak()] }));
    }
    contentChildren.push(
      makeParagraph(
        makeRuns(section.title, { bold: true, sizePt: 14, color: COLORS.accent }),
        {
          heading: HeadingLevel.HEADING_1,
          keepNext: true,
          spacing: { before: 240, after: section.subtitle ? 40 : 100 },
          border: {
            bottom: { color: COLORS.accentSoft, style: BorderStyle.SINGLE, size: 10, space: 4 }
          }
        }
      )
    );
    if (section.subtitle) {
      contentChildren.push(
        makeParagraph(
          makeRuns(section.subtitle, { italics: true, sizePt: 9, color: COLORS.subtle }),
          { keepNext: true, spacing: { after: 100 } }
        )
      );
    }
    for (const block of section.blocks) {
      pushBlock(block);
    }
  }
  if (documentModel.references && documentModel.references.length > 0) {
    contentChildren.push(
      makeParagraph(makeRuns(labels.refs, { bold: true, sizePt: 14, color: COLORS.accent }), {
        heading: HeadingLevel.HEADING_1,
        keepNext: true,
        spacing: { before: 240, after: 100 }
      })
    );
    pushBlock({ type: "list", ordered: true, items: documentModel.references });
  }
  const headerText = (documentModel.headerText || documentModel.title).slice(0, 96);
  const footerText = documentModel.footerText || "WISMU \u2014 AI-Powered Learning Design Ecosystem";
  const footerRuns = makeRuns(footerText, { sizePt: 8, color: COLORS.subtle });
  if (showPageNumbers) {
    footerRuns.push(
      ...makeRuns(`   |   ${labels.page}`, { sizePt: 8, color: COLORS.subtle }),
      new TextRun({
        children: [PageNumber.CURRENT],
        font: fontProp,
        size: ptToHalfPoints(8),
        color: COLORS.subtle
      }),
      ...makeRuns(labels.of, { sizePt: 8, color: COLORS.subtle }),
      new TextRun({
        children: [PageNumber.TOTAL_PAGES],
        font: fontProp,
        size: ptToHalfPoints(8),
        color: COLORS.subtle
      })
    );
  }
  const doc = new Document({
    title: documentModel.title,
    subject: documentModel.metadata.subject || documentModel.subtitle || documentModel.title,
    creator: documentModel.metadata.author || documentModel.metadata.institution || "WISMU",
    description: documentModel.subtitle || documentModel.title,
    keywords: (documentModel.metadata.keywords ?? ["WISMU", documentModel.language]).join(", "),
    styles: {
      default: {
        document: {
          run: {
            font: fontProp,
            size: ptToHalfPoints(10),
            color: COLORS.body
          },
          paragraph: {
            alignment: defaultAlign,
            ...isRtl ? { bidirectional: true } : {}
          }
        },
        heading1: {
          run: {
            font: fontProp,
            size: ptToHalfPoints(14),
            bold: true,
            color: COLORS.accent
          }
        },
        heading2: {
          run: {
            font: fontProp,
            size: ptToHalfPoints(12),
            bold: true,
            color: COLORS.ink
          }
        },
        heading3: {
          run: {
            font: fontProp,
            size: ptToHalfPoints(10.5),
            bold: true,
            color: COLORS.ink
          }
        }
      }
    },
    numbering: {
      config: orderedListRefs.map((ref) => ({
        reference: ref,
        levels: [
          {
            level: 0,
            format: LevelFormat.DECIMAL,
            text: "%1.",
            alignment: isRtl ? AlignmentType.RIGHT : AlignmentType.LEFT,
            style: {
              paragraph: {
                indent: { left: 420, hanging: 240 }
              }
            }
          }
        ]
      }))
    },
    sections: [
      {
        properties: {
          titlePage: includeCoverBlock,
          page: {
            size: {
              // docx v9 swaps width & height internally when orientation is LANDSCAPE
              width: A4_WIDTH_TWIPS,
              height: A4_HEIGHT_TWIPS,
              orientation: isLandscape ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT
            },
            margin: {
              top: ptToTwips(margins.top),
              right: ptToTwips(margins.right),
              bottom: ptToTwips(margins.bottom),
              left: ptToTwips(margins.left),
              header: 420,
              footer: 420
            }
          }
        },
        headers: {
          default: new Header({
            children: [
              makeParagraph(makeRuns(headerText, { sizePt: 8, color: COLORS.subtle }), {
                spacing: { after: 60 },
                border: {
                  bottom: { color: COLORS.hairline, style: BorderStyle.SINGLE, size: 4, space: 4 }
                }
              })
            ]
          }),
          first: new Header({ children: [] })
        },
        footers: {
          default: new Footer({
            children: [
              makeParagraph(footerRuns, {
                spacing: { before: 60 },
                border: {
                  top: { color: COLORS.hairline, style: BorderStyle.SINGLE, size: 4, space: 4 }
                }
              })
            ]
          }),
          first: new Footer({
            children: [
              makeParagraph(footerRuns, {
                spacing: { before: 60 },
                border: {
                  top: { color: COLORS.hairline, style: BorderStyle.SINGLE, size: 4, space: 4 }
                }
              })
            ]
          })
        },
        children: contentChildren
      }
    ]
  });
  return Buffer.from(await Packer.toBuffer(doc));
}

// server/services/export/filename.ts
import path from "node:path";
function stripUnsafeChars(input) {
  return input.replace(/[\x00-\x1f\x7f]/g, "").replace(/[/\\:*?"<>|;]/g, " ").replace(/\.\.+/g, " ").trim();
}
function sanitizeExportFilename(rawStem, format, fallback = "wismu-document") {
  const baseName = path.basename(stripUnsafeChars(rawStem));
  const safeUnicodeStem = baseName.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff\u00c0-\u024f_-]+/gi, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 72) || fallback;
  const safeAsciiStem = baseName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 72) || fallback;
  const filename = `${safeUnicodeStem}.${format}`;
  const asciiFilename = `${safeAsciiStem}.${format}`;
  const encodedUnicode = encodeURIComponent(filename).replace(
    /['()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`
  );
  const contentDisposition = `attachment; filename="${asciiFilename}"; filename*=UTF-8''${encodedUnicode}`;
  return { filename, asciiFilename, contentDisposition };
}

// server/services/export/pdfGenerator.ts
import PDFDocument from "pdfkit";
var A4_WIDTH_PT = 595.28;
var A4_HEIGHT_PT = 841.89;
var PALETTE = {
  ink: "#0F172A",
  body: "#1E293B",
  muted: "#475569",
  subtle: "#64748B",
  accent: "#312E81",
  accentMid: "#4338CA",
  accentSoft: "#EEF2FF",
  surfaceAlt: "#F8FAFC",
  border: "#CBD5E1",
  hairline: "#E2E8F0",
  infoBg: "#F0F9FF",
  infoBorder: "#0284C7",
  warnBg: "#FFFBEB",
  warnBorder: "#D97706",
  disclaimerBg: "#F1F5F9",
  disclaimerBorder: "#475569",
  white: "#FFFFFF"
};
function registerFonts(doc, fonts) {
  if (fonts.latinRegular) doc.registerFont("wismu-latin", fonts.latinRegular);
  if (fonts.latinBold) doc.registerFont("wismu-latin-bold", fonts.latinBold);
  if (fonts.latinItalic) doc.registerFont("wismu-latin-italic", fonts.latinItalic);
  if (fonts.arabicRegular) doc.registerFont("wismu-arabic", fonts.arabicRegular);
  if (fonts.arabicBold) doc.registerFont("wismu-arabic-bold", fonts.arabicBold);
  if (fonts.fallbackRegular) doc.registerFont("wismu-fallback", fonts.fallbackRegular);
  if (fonts.fallbackBold) doc.registerFont("wismu-fallback-bold", fonts.fallbackBold);
  const latin = fonts.latinRegular ? "wismu-latin" : "Helvetica";
  const latinBold = fonts.latinBold ? "wismu-latin-bold" : "Helvetica-Bold";
  return {
    latin,
    latinBold,
    latinItalic: fonts.latinItalic ? "wismu-latin-italic" : "Helvetica-Oblique",
    arabic: fonts.arabicRegular ? "wismu-arabic" : latin,
    arabicBold: fonts.arabicBold ? "wismu-arabic-bold" : fonts.arabicRegular ? "wismu-arabic" : latinBold,
    fallback: fonts.fallbackRegular ? "wismu-fallback" : latin,
    fallbackBold: fonts.fallbackBold ? "wismu-fallback-bold" : fonts.fallbackRegular ? "wismu-fallback" : latinBold
  };
}
function formatPageNumberLabel(page, total, language) {
  if (language === "fr") return `Page ${page} sur ${total}`;
  if (language === "ar") return `\u0635\u0641\u062D\u0629 ${page} \u0645\u0646 ${total}`;
  return `Page ${page} of ${total}`;
}
function activeFontSupportsCodePoint(doc, cp) {
  try {
    const internal = doc;
    const fn = internal._font?.font?.hasGlyphForCodePoint;
    if (typeof fn === "function") {
      return fn.call(internal._font.font, cp);
    }
  } catch {
  }
  return true;
}
function segmentToFontRuns(doc, seg, fontSize, bold, italic, keys) {
  if (!seg.text) return [];
  const baseLatin = bold ? keys.latinBold : italic ? keys.latinItalic : keys.latin;
  const fallbackFont = bold ? keys.fallbackBold : keys.fallback;
  if (seg.isArabic) {
    const arFont = bold ? keys.arabicBold : keys.arabic;
    doc.font(arFont).fontSize(fontSize);
    return [{ text: seg.text, font: arFont, width: doc.widthOfString(seg.text) }];
  }
  doc.font(baseLatin).fontSize(fontSize);
  const chars = Array.from(seg.text);
  const runs = [];
  for (const ch of chars) {
    const cp = ch.codePointAt(0) ?? 32;
    const useFallback = fallbackFont !== baseLatin && cp > 127 && !activeFontSupportsCodePoint(doc, cp);
    const chosenFont = useFallback ? fallbackFont : baseLatin;
    const prev = runs[runs.length - 1];
    if (prev && prev.font === chosenFont) {
      prev.text += ch;
    } else {
      runs.push({ text: ch, font: chosenFont });
    }
  }
  return runs.map((r) => {
    doc.font(r.font).fontSize(fontSize);
    return { text: r.text, font: r.font, width: doc.widthOfString(r.text) };
  });
}
function measureLogicalLineRuns(doc, line, direction, fontSize, bold, italic, keys) {
  const visualSegments = reorderLineBidi(line, direction);
  const runs = [];
  let totalWidth = 0;
  for (const seg of visualSegments) {
    const segRuns = segmentToFontRuns(doc, seg, fontSize, bold, italic, keys);
    for (const r of segRuns) {
      runs.push(r);
      totalWidth += r.width;
    }
  }
  return { runs, totalWidth };
}
function wrapTextIntoLines(doc, text2, maxWidth, direction, fontSize, bold, italic, keys) {
  const safeMax = Math.max(24, maxWidth);
  const paragraphs = text2.replace(/\r\n/g, "\n").split("\n");
  const wrapped = [];
  const measureCandidate = (candidate) => measureLogicalLineRuns(doc, candidate, direction, fontSize, bold, italic, keys).totalWidth;
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      wrapped.push("");
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (measureCandidate(candidate) <= safeMax) {
        current = candidate;
      } else {
        wrapped.push(current);
        current = words[i];
      }
    }
    if (current) wrapped.push(current);
  }
  return wrapped;
}
function truncateToWidthWordBoundary(doc, text2, maxWidth, direction, fontSize, keys) {
  const clean = text2.trim();
  if (!clean) return "";
  if (measureLogicalLineRuns(doc, clean, direction, fontSize, false, false, keys).totalWidth <= maxWidth) {
    return clean;
  }
  const words = clean.split(/\s+/);
  let acc = "";
  for (const word of words) {
    const next = acc ? `${acc} ${word}` : word;
    if (measureLogicalLineRuns(doc, `${next}\u2026`, direction, fontSize, false, false, keys).totalWidth <= maxWidth) {
      acc = next;
    } else {
      break;
    }
  }
  return acc ? `${acc}\u2026` : clean.slice(0, 12) + "\u2026";
}
function needsBidiPipeline(text2, direction) {
  if (direction === "rtl") return true;
  if (containsArabicText(text2)) return true;
  return /[^\x00-\u024F\u2010-\u2027\u2030-\u205F\u20AC\u00AB\u00BB]/.test(text2);
}
function measureTextHeight(doc, text2, width, style, keys) {
  const safeText = text2 || " ";
  const dir = style.direction ?? "ltr";
  const lineGap = style.lineGap ?? 3;
  if (needsBidiPipeline(safeText, dir)) {
    const lines = wrapTextIntoLines(
      doc,
      safeText,
      Math.max(24, width),
      dir,
      style.fontSize,
      Boolean(style.bold),
      Boolean(style.italic),
      keys
    );
    const lineHeight = style.fontSize * (dir === "rtl" || containsArabicText(safeText) ? 1.42 : 1.28) + lineGap;
    return Math.max(lineHeight, lines.length * lineHeight);
  }
  const fontKey = style.bold ? keys.latinBold : style.italic ? keys.latinItalic : keys.latin;
  doc.font(fontKey).fontSize(style.fontSize);
  return Math.max(
    style.fontSize * 1.25,
    doc.heightOfString(safeText, { width: Math.max(24, width), lineGap })
  );
}
function drawStyledText(doc, text2, x, y, width, style, keys) {
  const safeText = text2 ?? "";
  const color = style.color ?? PALETTE.body;
  const lineGap = style.lineGap ?? 3;
  const dir = style.direction ?? "ltr";
  const align = style.align ?? (dir === "rtl" ? "right" : "left");
  const safeWidth = Math.max(24, width);
  if (needsBidiPipeline(safeText, dir)) {
    const lines = wrapTextIntoLines(
      doc,
      safeText,
      safeWidth,
      dir,
      style.fontSize,
      Boolean(style.bold),
      Boolean(style.italic),
      keys
    );
    const lineHeight = style.fontSize * (dir === "rtl" || containsArabicText(safeText) ? 1.42 : 1.28) + lineGap;
    let cursorY = y;
    doc.fillColor(color).fontSize(style.fontSize);
    for (const line of lines) {
      if (line) {
        const { runs, totalWidth } = measureLogicalLineRuns(
          doc,
          line,
          dir,
          style.fontSize,
          Boolean(style.bold),
          Boolean(style.italic),
          keys
        );
        let cursorX = x;
        if (align === "right") {
          cursorX = x + safeWidth - totalWidth;
        } else if (align === "center") {
          cursorX = x + (safeWidth - totalWidth) / 2;
        }
        for (const run of runs) {
          doc.font(run.font).fontSize(style.fontSize).fillColor(color);
          doc.text(run.text, cursorX, cursorY, { lineBreak: false });
          cursorX += run.width;
        }
      }
      cursorY += lineHeight;
    }
    return Math.max(lineHeight, cursorY - y);
  }
  const fontKey = style.bold ? keys.latinBold : style.italic ? keys.latinItalic : keys.latin;
  doc.font(fontKey).fontSize(style.fontSize).fillColor(color);
  const h = doc.heightOfString(safeText || " ", { width: safeWidth, lineGap });
  doc.text(safeText, x, y, {
    width: safeWidth,
    align,
    lineGap
  });
  return h;
}
function resolveColumnWidths(headers, contentWidth, percentages) {
  const count3 = headers.length;
  if (count3 === 0) return [];
  if (percentages && percentages.length === count3) {
    const total = percentages.reduce((s, n) => s + (n > 0 ? n : 1), 0);
    return percentages.map((p) => Math.max(1, p) / total * contentWidth);
  }
  const even = contentWidth / count3;
  return Array.from({ length: count3 }, () => even);
}
async function generatePdfBuffer(documentModel, options = {}) {
  const fonts = resolveExportFonts();
  const orientation = options.orientation ?? "portrait";
  const isLandscape = orientation === "landscape";
  const pageWidth = isLandscape ? A4_HEIGHT_PT : A4_WIDTH_PT;
  const pageHeight = isLandscape ? A4_WIDTH_PT : A4_HEIGHT_PT;
  const margins = {
    top: options.margins?.top ?? DEFAULT_A4_MARGINS_PT.top,
    right: options.margins?.right ?? DEFAULT_A4_MARGINS_PT.right,
    bottom: options.margins?.bottom ?? DEFAULT_A4_MARGINS_PT.bottom,
    left: options.margins?.left ?? DEFAULT_A4_MARGINS_PT.left
  };
  const showPageNumbers = options.showPageNumbers ?? true;
  const includeCoverBlock = options.includeCoverBlock ?? true;
  const isRtl = documentModel.direction === "rtl";
  const contentWidth = pageWidth - margins.left - margins.right;
  const maxBodyY = pageHeight - margins.bottom - 18;
  const doc = new PDFDocument({
    size: "A4",
    layout: orientation,
    margins,
    bufferPages: true,
    autoFirstPage: true,
    info: {
      Title: documentModel.title,
      Author: documentModel.metadata.author || documentModel.metadata.institution || "WISMU",
      Subject: documentModel.metadata.subject || documentModel.subtitle || documentModel.title,
      Keywords: (documentModel.metadata.keywords ?? ["WISMU", documentModel.language]).join(", "),
      Creator: "WISMU Document Export Engine",
      Producer: "WISMU (PDFKit)",
      CreationDate: documentModel.metadata.generatedAt ? new Date(documentModel.metadata.generatedAt) : /* @__PURE__ */ new Date()
    }
  });
  const keys = registerFonts(doc, fonts);
  const chunks = [];
  const finishPromise = new Promise((resolve, reject) => {
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });
  let cursorY = margins.top;
  const addNewPage = () => {
    doc.addPage({ size: "A4", layout: orientation, margins });
    cursorY = margins.top;
  };
  const ensureSpace = (neededHeight) => {
    if (cursorY + neededHeight > maxBodyY && cursorY > margins.top + 4) {
      addNewPage();
    }
  };
  if (includeCoverBlock) {
    doc.rect(margins.left, cursorY, contentWidth, 4).fill(PALETTE.accent);
    cursorY += 16;
    const brandText = documentModel.metadata.institution || "WISMU";
    cursorY += drawStyledText(
      doc,
      brandText.toUpperCase(),
      margins.left,
      cursorY,
      contentWidth,
      {
        fontSize: 8.5,
        bold: true,
        color: PALETTE.accentMid,
        direction: containsArabicText(brandText) ? "rtl" : "ltr",
        align: isRtl ? "right" : "left",
        lineGap: 2
      },
      keys
    );
    cursorY += 4;
    cursorY += drawStyledText(
      doc,
      documentModel.title,
      margins.left,
      cursorY,
      contentWidth,
      {
        fontSize: 21,
        bold: true,
        color: PALETTE.ink,
        direction: documentModel.direction,
        align: isRtl ? "right" : "left",
        lineGap: 4
      },
      keys
    );
    if (documentModel.subtitle) {
      cursorY += 4;
      cursorY += drawStyledText(
        doc,
        documentModel.subtitle,
        margins.left,
        cursorY,
        contentWidth,
        {
          fontSize: 11.5,
          color: PALETTE.muted,
          direction: documentModel.direction,
          align: isRtl ? "right" : "left",
          lineGap: 3
        },
        keys
      );
    }
    const metaItems = [];
    if (documentModel.metadata.version) metaItems.push(`v${documentModel.metadata.version}`);
    if (documentModel.metadata.status) metaItems.push(documentModel.metadata.status);
    metaItems.push(documentModel.language.toUpperCase());
    if (documentModel.metadata.generatedAt) {
      metaItems.push(documentModel.metadata.generatedAt.slice(0, 10));
    }
    if (documentModel.metadata.author) metaItems.push(documentModel.metadata.author);
    cursorY += 8;
    const metaLine = metaItems.join("  \u2022  ");
    cursorY += drawStyledText(
      doc,
      metaLine,
      margins.left,
      cursorY,
      contentWidth,
      {
        fontSize: 8.5,
        color: PALETTE.subtle,
        direction: containsArabicText(metaLine) ? "rtl" : "ltr",
        align: isRtl ? "right" : "left",
        lineGap: 2
      },
      keys
    );
    cursorY += 10;
    doc.moveTo(margins.left, cursorY).lineTo(margins.left + contentWidth, cursorY).lineWidth(0.75).strokeColor(PALETTE.border).stroke();
    cursorY += 18;
  }
  const renderTable = (block) => {
    const colCount = block.headers.length;
    if (colCount === 0) return;
    const rawWidths = resolveColumnWidths(block.headers, contentWidth, block.columnWidths);
    const orderedHeaders = isRtl ? [...block.headers].reverse() : block.headers;
    const orderedWidths = isRtl ? [...rawWidths].reverse() : rawWidths;
    const cellPadX = 6;
    const cellPadY = 5;
    if (block.caption) {
      ensureSpace(26);
      cursorY += drawStyledText(
        doc,
        block.caption,
        margins.left,
        cursorY,
        contentWidth,
        {
          fontSize: 9.5,
          bold: true,
          color: PALETTE.muted,
          direction: documentModel.direction,
          align: isRtl ? "right" : "left",
          lineGap: 2
        },
        keys
      );
      cursorY += 4;
    }
    const headerStyle = {
      fontSize: 8.5,
      bold: true,
      color: PALETTE.ink,
      direction: documentModel.direction,
      align: isRtl ? "right" : "left",
      lineGap: 2
    };
    const bodyStyle = {
      fontSize: 8.5,
      color: PALETTE.body,
      direction: documentModel.direction,
      align: isRtl ? "right" : "left",
      lineGap: 2
    };
    const measureRowHeight = (cells, style) => {
      let maxH = style.fontSize * 1.3;
      for (let i = 0; i < colCount; i++) {
        const text2 = cells[i] ?? "";
        const innerW = Math.max(20, orderedWidths[i] - cellPadX * 2);
        const h = measureTextHeight(doc, text2, innerW, style, keys);
        if (h > maxH) maxH = h;
      }
      return maxH + cellPadY * 2;
    };
    const headerHeight = measureRowHeight(orderedHeaders, headerStyle);
    const drawHeaderRow = () => {
      doc.rect(margins.left, cursorY, contentWidth, headerHeight).fill(PALETTE.accentSoft);
      let cellX = margins.left;
      for (let i = 0; i < colCount; i++) {
        const w = orderedWidths[i];
        drawStyledText(
          doc,
          orderedHeaders[i] ?? "",
          cellX + cellPadX,
          cursorY + cellPadY,
          Math.max(20, w - cellPadX * 2),
          headerStyle,
          keys
        );
        cellX += w;
      }
      doc.moveTo(margins.left, cursorY + headerHeight).lineTo(margins.left + contentWidth, cursorY + headerHeight).lineWidth(1).strokeColor(PALETTE.accentMid).stroke();
      cursorY += headerHeight;
    };
    const firstRow = block.rows[0] ? isRtl ? [...block.rows[0]].reverse() : block.rows[0] : null;
    const firstRowH = firstRow ? measureRowHeight(firstRow, bodyStyle) : 22;
    ensureSpace(Math.min(headerHeight + firstRowH, maxBodyY - margins.top - 10));
    drawHeaderRow();
    for (let rowIdx = 0; rowIdx < block.rows.length; rowIdx++) {
      const logicalRow = block.rows[rowIdx] ?? [];
      const paddedRow = Array.from({ length: colCount }, (_, i) => String(logicalRow[i] ?? ""));
      const orderedRow = isRtl ? [...paddedRow].reverse() : paddedRow;
      const rowHeight = measureRowHeight(orderedRow, bodyStyle);
      if (cursorY + rowHeight > maxBodyY && cursorY > margins.top + headerHeight + 4) {
        addNewPage();
        drawHeaderRow();
      }
      if (rowIdx % 2 === 1) {
        doc.rect(margins.left, cursorY, contentWidth, rowHeight).fill(PALETTE.surfaceAlt);
      }
      let cellX = margins.left;
      for (let i = 0; i < colCount; i++) {
        const w = orderedWidths[i];
        drawStyledText(
          doc,
          orderedRow[i] ?? "",
          cellX + cellPadX,
          cursorY + cellPadY,
          Math.max(20, w - cellPadX * 2),
          bodyStyle,
          keys
        );
        cellX += w;
      }
      doc.moveTo(margins.left, cursorY + rowHeight).lineTo(margins.left + contentWidth, cursorY + rowHeight).lineWidth(0.5).strokeColor(PALETTE.hairline).stroke();
      cursorY += rowHeight;
    }
    cursorY += 12;
  };
  const renderBlock = (block) => {
    switch (block.type) {
      case "pageBreak":
        addNewPage();
        return;
      case "spacer":
        cursorY += block.height ?? 10;
        if (cursorY > maxBodyY) addNewPage();
        return;
      case "heading": {
        const fontSize = block.level === 1 ? 14.5 : block.level === 2 ? 12 : 10.5;
        const spaceBefore = block.level === 1 ? 10 : 7;
        const textH = measureTextHeight(
          doc,
          block.text,
          contentWidth,
          { fontSize, bold: true, direction: documentModel.direction, lineGap: 2 },
          keys
        );
        ensureSpace(spaceBefore + textH + 28);
        cursorY += spaceBefore;
        cursorY += drawStyledText(
          doc,
          block.text,
          margins.left,
          cursorY,
          contentWidth,
          {
            fontSize,
            bold: true,
            color: block.level === 1 ? PALETTE.accent : PALETTE.ink,
            direction: documentModel.direction,
            align: isRtl ? "right" : "left",
            lineGap: 2
          },
          keys
        );
        if (block.level === 1) {
          cursorY += 3;
          doc.moveTo(margins.left, cursorY).lineTo(margins.left + contentWidth, cursorY).lineWidth(0.6).strokeColor(PALETTE.hairline).stroke();
        }
        cursorY += 6;
        return;
      }
      case "paragraph": {
        const style = {
          fontSize: 9.75,
          bold: block.bold,
          italic: block.italic,
          color: block.muted ? PALETTE.muted : PALETTE.body,
          direction: documentModel.direction,
          align: isRtl ? "right" : "left",
          lineGap: 3
        };
        const h = measureTextHeight(doc, block.text, contentWidth, style, keys);
        ensureSpace(Math.min(h, 80));
        cursorY += drawStyledText(doc, block.text, margins.left, cursorY, contentWidth, style, keys);
        cursorY += 7;
        return;
      }
      case "list": {
        const markerW = 16;
        const itemW = contentWidth - markerW;
        for (let i = 0; i < block.items.length; i++) {
          const item = block.items[i] ?? "";
          const marker = block.ordered ? `${i + 1}.` : "\u2022";
          const style = {
            fontSize: 9.5,
            color: PALETTE.body,
            direction: documentModel.direction,
            align: isRtl ? "right" : "left",
            lineGap: 2.5
          };
          const h = measureTextHeight(doc, item, itemW, style, keys);
          ensureSpace(Math.min(h + 4, 60));
          doc.font(keys.latinBold).fontSize(9.5).fillColor(PALETTE.accentMid);
          if (isRtl) {
            doc.text(marker, margins.left + contentWidth - markerW + 2, cursorY, {
              width: markerW - 2,
              align: "right",
              lineBreak: false
            });
            cursorY += drawStyledText(doc, item, margins.left, cursorY, itemW, style, keys);
          } else {
            doc.text(marker, margins.left + 2, cursorY, {
              width: markerW - 2,
              align: "left",
              lineBreak: false
            });
            cursorY += drawStyledText(
              doc,
              item,
              margins.left + markerW,
              cursorY,
              itemW,
              style,
              keys
            );
          }
          cursorY += 4;
        }
        cursorY += 4;
        return;
      }
      case "table":
        renderTable(block);
        return;
      case "note": {
        const bg = block.variant === "warning" ? PALETTE.warnBg : block.variant === "disclaimer" ? PALETTE.disclaimerBg : PALETTE.infoBg;
        const barColor = block.variant === "warning" ? PALETTE.warnBorder : block.variant === "disclaimer" ? PALETTE.disclaimerBorder : PALETTE.infoBorder;
        const padX = 12;
        const padY = 8;
        const innerW = contentWidth - padX * 2 - 4;
        const titleH = block.title ? measureTextHeight(
          doc,
          block.title,
          innerW,
          { fontSize: 9.2, bold: true, direction: documentModel.direction, lineGap: 2 },
          keys
        ) + 3 : 0;
        const bodyH = measureTextHeight(
          doc,
          block.text,
          innerW,
          { fontSize: 9, direction: documentModel.direction, lineGap: 2.5 },
          keys
        );
        const boxH = padY * 2 + titleH + bodyH;
        ensureSpace(Math.min(boxH + 8, maxBodyY - margins.top));
        doc.rect(margins.left, cursorY, contentWidth, boxH).fill(bg);
        if (isRtl) {
          doc.rect(margins.left + contentWidth - 3.5, cursorY, 3.5, boxH).fill(barColor);
        } else {
          doc.rect(margins.left, cursorY, 3.5, boxH).fill(barColor);
        }
        let innerY = cursorY + padY;
        const innerX = isRtl ? margins.left + padX : margins.left + padX + 4;
        if (block.title) {
          innerY += drawStyledText(
            doc,
            block.title,
            innerX,
            innerY,
            innerW,
            {
              fontSize: 9.2,
              bold: true,
              color: PALETTE.ink,
              direction: documentModel.direction,
              align: isRtl ? "right" : "left",
              lineGap: 2
            },
            keys
          );
          innerY += 3;
        }
        drawStyledText(
          doc,
          block.text,
          innerX,
          innerY,
          innerW,
          {
            fontSize: 9,
            color: PALETTE.body,
            direction: documentModel.direction,
            align: isRtl ? "right" : "left",
            lineGap: 2.5
          },
          keys
        );
        cursorY += boxH + 10;
        return;
      }
      case "keyValue": {
        const labelW = Math.min(165, contentWidth * 0.34);
        const valW = contentWidth - labelW - 14;
        for (const pair of block.pairs) {
          const lH = measureTextHeight(
            doc,
            pair.label,
            labelW,
            { fontSize: 9, bold: true, direction: documentModel.direction, lineGap: 2 },
            keys
          );
          const vH = measureTextHeight(
            doc,
            pair.value || "\u2014",
            valW,
            { fontSize: 9, direction: documentModel.direction, lineGap: 2 },
            keys
          );
          const rowH = Math.max(lH, vH) + 6;
          ensureSpace(Math.min(rowH, 60));
          if (isRtl) {
            drawStyledText(
              doc,
              pair.label,
              margins.left + contentWidth - labelW,
              cursorY + 2,
              labelW,
              {
                fontSize: 9,
                bold: true,
                color: PALETTE.muted,
                direction: documentModel.direction,
                align: "right",
                lineGap: 2
              },
              keys
            );
            drawStyledText(
              doc,
              pair.value || "\u2014",
              margins.left,
              cursorY + 2,
              valW,
              {
                fontSize: 9,
                color: PALETTE.body,
                direction: documentModel.direction,
                align: "right",
                lineGap: 2
              },
              keys
            );
          } else {
            drawStyledText(
              doc,
              pair.label,
              margins.left,
              cursorY + 2,
              labelW,
              {
                fontSize: 9,
                bold: true,
                color: PALETTE.muted,
                direction: documentModel.direction,
                align: "left",
                lineGap: 2
              },
              keys
            );
            drawStyledText(
              doc,
              pair.value || "\u2014",
              margins.left + labelW + 14,
              cursorY + 2,
              valW,
              {
                fontSize: 9,
                color: PALETTE.body,
                direction: documentModel.direction,
                align: "left",
                lineGap: 2
              },
              keys
            );
          }
          cursorY += rowH;
          doc.moveTo(margins.left, cursorY).lineTo(margins.left + contentWidth, cursorY).lineWidth(0.4).strokeColor(PALETTE.hairline).stroke();
        }
        cursorY += 10;
      }
    }
  };
  for (const section of documentModel.sections) {
    if (section.pageBreakBefore && cursorY > margins.top + 8) {
      addNewPage();
    }
    const headingH = measureTextHeight(
      doc,
      section.title,
      contentWidth,
      { fontSize: 13.5, bold: true, direction: documentModel.direction, lineGap: 2 },
      keys
    );
    const firstBlock = section.blocks[0];
    const subtitleReserve = section.subtitle ? 16 : 0;
    const contentReserve = firstBlock?.type === "table" ? 112 : firstBlock?.type === "note" ? 76 : firstBlock?.type === "keyValue" ? 64 : 54;
    ensureSpace(headingH + subtitleReserve + contentReserve);
    cursorY += drawStyledText(
      doc,
      section.title,
      margins.left,
      cursorY,
      contentWidth,
      {
        fontSize: 13.5,
        bold: true,
        color: PALETTE.accent,
        direction: documentModel.direction,
        align: isRtl ? "right" : "left",
        lineGap: 2
      },
      keys
    );
    if (section.subtitle) {
      cursorY += 2;
      cursorY += drawStyledText(
        doc,
        section.subtitle,
        margins.left,
        cursorY,
        contentWidth,
        {
          fontSize: 9,
          italic: true,
          color: PALETTE.subtle,
          direction: documentModel.direction,
          align: isRtl ? "right" : "left",
          lineGap: 2
        },
        keys
      );
    }
    cursorY += 3;
    doc.moveTo(margins.left, cursorY).lineTo(margins.left + contentWidth, cursorY).lineWidth(0.85).strokeColor(PALETTE.accentSoft).stroke();
    cursorY += 10;
    for (const block of section.blocks) {
      renderBlock(block);
    }
    cursorY += 6;
  }
  if (documentModel.references && documentModel.references.length > 0) {
    const refTitle = documentModel.language === "fr" ? "R\xE9f\xE9rences" : documentModel.language === "ar" ? "\u0627\u0644\u0645\u0631\u0627\u062C\u0639" : "References";
    renderBlock({ type: "heading", level: 1, text: refTitle });
    renderBlock({ type: "list", ordered: true, items: documentModel.references });
  }
  const range = doc.bufferedPageRange();
  const totalPages = range.count;
  const headerTitle = truncateToWidthWordBoundary(
    doc,
    documentModel.headerText || documentModel.title,
    contentWidth,
    documentModel.direction,
    8,
    keys
  );
  const footerLeft = documentModel.footerText || "WISMU \u2014 AI-Powered Learning Design Ecosystem";
  for (let i = range.start; i < range.start + totalPages; i++) {
    doc.switchToPage(i);
    const pageNumber = i - range.start + 1;
    const savedBottomMargin = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    if (pageNumber > 1 || !includeCoverBlock) {
      const headerY = Math.max(18, margins.top - 28);
      drawStyledText(
        doc,
        headerTitle,
        margins.left,
        headerY,
        contentWidth,
        {
          fontSize: 8,
          color: PALETTE.subtle,
          direction: documentModel.direction,
          align: isRtl ? "right" : "left",
          lineGap: 1
        },
        keys
      );
      doc.moveTo(margins.left, headerY + 13).lineTo(margins.left + contentWidth, headerY + 13).lineWidth(0.4).strokeColor(PALETTE.hairline).stroke();
    }
    const footerY = pageHeight - margins.bottom + 14;
    doc.moveTo(margins.left, footerY - 6).lineTo(margins.left + contentWidth, footerY - 6).lineWidth(0.4).strokeColor(PALETTE.hairline).stroke();
    const pageLabel = showPageNumbers ? formatPageNumberLabel(pageNumber, totalPages, documentModel.language) : "";
    const numWidth = showPageNumbers ? 110 : 0;
    const footerTextW = contentWidth - numWidth - 10;
    if (isRtl) {
      drawStyledText(
        doc,
        footerLeft,
        margins.left + numWidth + 10,
        footerY,
        footerTextW,
        { fontSize: 7.5, color: PALETTE.subtle, direction: containsArabicText(footerLeft) ? "rtl" : "ltr", align: "right", lineGap: 1 },
        keys
      );
      if (showPageNumbers) {
        drawStyledText(
          doc,
          pageLabel,
          margins.left,
          footerY,
          numWidth,
          { fontSize: 7.5, color: PALETTE.subtle, direction: "rtl", align: "left", lineGap: 1 },
          keys
        );
      }
    } else {
      doc.font(keys.latin).fontSize(7.5).fillColor(PALETTE.subtle).text(footerLeft, margins.left, footerY, {
        width: footerTextW,
        align: "left",
        lineBreak: false
      });
      if (showPageNumbers) {
        doc.font(keys.latin).fontSize(7.5).fillColor(PALETTE.subtle).text(pageLabel, margins.left + footerTextW + 10, footerY, {
          width: numWidth,
          align: "right",
          lineBreak: false
        });
      }
    }
    doc.page.margins.bottom = savedBottomMargin;
  }
  doc.end();
  return finishPromise;
}

// server/services/export/documentBuilders.ts
var LABELS = {
  en: {
    institution: "WISMU",
    footer: "WISMU \u2014 AI-Powered Learning Design Ecosystem",
    blueprintSubtitle: "Instructional Design Project Blueprint",
    overview: "1. Project Overview & Concept",
    needsAnalysis: "2. Needs Analysis",
    objectives: "3. Learning Objectives",
    architecture: "4. Course Architecture",
    methodology: "5. Instructional Methodology",
    content: "6. Learning Content Overview",
    activities: "7. Learning Activities",
    assessments: "8. Assessments & Evaluation",
    resources: "9. Saved Learning Resources",
    resourceSubtitle: "Approved Learning Resource",
    resourceMeta: "Resource Metadata",
    instructions: "Instructions & Usage Notes",
    resourceBody: "Resource Content",
    qaTitle: "Pedagogical Quality Assurance Report",
    qaSubtitle: "Deterministic Structural & Coherence Evaluation",
    qaScoreSummary: "Quality Score Summary",
    qaDisclaimerTitle: "Non-Accreditation Notice",
    qaDimensionsTable: "Review Dimensions Overview",
    qaDetailedFindings: "Detailed Dimension Findings",
    qaAlignmentGaps: "Objective Alignment Gaps",
    qaRecommendations: "Prioritized Improvement Recommendations",
    noneRecorded: "No records saved for this section yet.",
    headers: {
      verb: "Action Verb",
      domain: "Domain",
      performance: "Expected Performance",
      criteria: "Success Criteria",
      module: "Module",
      session: "Session",
      duration: "Duration",
      outcomes: "Outcomes",
      title: "Title",
      category: "Category",
      output: "Expected Output",
      type: "Type",
      timing: "Timing",
      weight: "Weight",
      version: "Version",
      status: "Status",
      dimension: "Dimension",
      priority: "Priority",
      points: "Points",
      finding: "Finding"
    },
    fields: {
      subject: "Subject",
      audience: "Target Audience",
      level: "Education Level",
      format: "Delivery Format",
      duration: "Duration",
      language: "Language",
      context: "Educational Context",
      constraints: "Constraints",
      priorKnowledge: "Prior Knowledge",
      learningGaps: "Learning Gaps",
      availableResources: "Available Resources",
      selectedMethods: "Selected Methods",
      rationale: "Pedagogical Rationale",
      version: "Version",
      status: "Status",
      score: "Quality Score",
      projectId: "Project ID",
      generatedAt: "Generated At",
      recommendedImprovement: "Recommended Improvement"
    }
  },
  fr: {
    institution: "WISMU",
    footer: "WISMU \u2014 \xC9cosyst\xE8me de conception p\xE9dagogique assist\xE9 par IA",
    blueprintSubtitle: "Plan directeur du projet p\xE9dagogique",
    overview: "1. Aper\xE7u et concept du projet",
    needsAnalysis: "2. Analyse des besoins",
    objectives: "3. Objectifs d\u2019apprentissage",
    architecture: "4. Architecture du cours",
    methodology: "5. M\xE9thodologie p\xE9dagogique",
    content: "6. Aper\xE7u des contenus",
    activities: "7. Activit\xE9s d\u2019apprentissage",
    assessments: "8. \xC9valuations",
    resources: "9. Ressources p\xE9dagogiques enregistr\xE9es",
    resourceSubtitle: "Ressource p\xE9dagogique valid\xE9e",
    resourceMeta: "M\xE9tadonn\xE9es de la ressource",
    instructions: "Instructions et consignes d\u2019utilisation",
    resourceBody: "Contenu de la ressource",
    qaTitle: "Rapport d\u2019assurance qualit\xE9 p\xE9dagogique",
    qaSubtitle: "\xC9valuation d\xE9terministe de la structure et de la coh\xE9rence",
    qaScoreSummary: "Synth\xE8se du score qualit\xE9",
    qaDisclaimerTitle: "Avis de non-accr\xE9ditation",
    qaDimensionsTable: "Vue d\u2019ensemble des dimensions \xE9valu\xE9es",
    qaDetailedFindings: "Constats d\xE9taill\xE9s par dimension",
    qaAlignmentGaps: "\xC9carts d\u2019alignement des objectifs",
    qaRecommendations: "Recommandations d\u2019am\xE9lioration prioritaires",
    noneRecorded: "Aucune donn\xE9e enregistr\xE9e pour cette section.",
    headers: {
      verb: "Verbe d\u2019action",
      domain: "Domaine",
      performance: "Performance attendue",
      criteria: "Crit\xE8res de r\xE9ussite",
      module: "Module",
      session: "S\xE9ance",
      duration: "Dur\xE9e",
      outcomes: "R\xE9sultats",
      title: "Titre",
      category: "Cat\xE9gorie",
      output: "Production attendue",
      type: "Type",
      timing: "Moment",
      weight: "Pond\xE9ration",
      version: "Version",
      status: "Statut",
      dimension: "Dimension",
      priority: "Priorit\xE9",
      points: "Points",
      finding: "Constat"
    },
    fields: {
      subject: "Discipline / Sujet",
      audience: "Public cible",
      level: "Niveau \xE9ducatif",
      format: "Modalit\xE9 de formation",
      duration: "Dur\xE9e",
      language: "Langue",
      context: "Contexte p\xE9dagogique",
      constraints: "Contraintes",
      priorKnowledge: "Pr\xE9requis / Acquis",
      learningGaps: "Besoins / \xC9carts identifi\xE9s",
      availableResources: "Ressources disponibles",
      selectedMethods: "M\xE9thodes retenues",
      rationale: "Justification p\xE9dagogique",
      version: "Version",
      status: "Statut",
      score: "Score qualit\xE9",
      projectId: "ID du projet",
      generatedAt: "G\xE9n\xE9r\xE9 le",
      recommendedImprovement: "Am\xE9lioration recommand\xE9e"
    }
  },
  ar: {
    institution: "WISMU",
    footer: "\u0648\u0633\u0645\u0648 \u2014 \u0645\u0646\u0638\u0648\u0645\u0629 \u062A\u0635\u0645\u064A\u0645 \u0627\u0644\u062A\u0639\u0644\u0645 \u0627\u0644\u0645\u062F\u0639\u0648\u0645\u0629 \u0628\u0627\u0644\u0630\u0643\u0627\u0621 \u0627\u0644\u0627\u0635\u0637\u0646\u0627\u0639\u064A",
    blueprintSubtitle: "\u0627\u0644\u0645\u062E\u0637\u0637 \u0627\u0644\u062A\u0646\u0641\u064A\u0630\u064A \u0644\u0645\u0634\u0631\u0648\u0639 \u0627\u0644\u062A\u0635\u0645\u064A\u0645 \u0627\u0644\u062A\u0639\u0644\u064A\u0645\u064A",
    overview: "1. \u0646\u0638\u0631\u0629 \u0639\u0627\u0645\u0629 \u0639\u0644\u0649 \u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u0648\u0627\u0644\u0645\u0641\u0647\u0648\u0645",
    needsAnalysis: "2. \u062A\u062D\u0644\u064A\u0644 \u0627\u0644\u0627\u062D\u062A\u064A\u0627\u062C\u0627\u062A",
    objectives: "3. \u0627\u0644\u0623\u0647\u062F\u0627\u0641 \u0627\u0644\u062A\u0639\u0644\u064A\u0645\u064A\u0629",
    architecture: "4. \u0647\u064A\u0643\u0644\u0629 \u0627\u0644\u0645\u0633\u0627\u0642",
    methodology: "5. \u0627\u0644\u0645\u0646\u0647\u062C\u064A\u0629 \u0627\u0644\u062A\u0639\u0644\u064A\u0645\u064A\u0629",
    content: "6. \u0645\u0644\u062E\u0635 \u0627\u0644\u0645\u062D\u062A\u0648\u0649 \u0627\u0644\u062A\u0639\u0644\u064A\u0645\u064A",
    activities: "7. \u0627\u0644\u0623\u0646\u0634\u0637\u0629 \u0627\u0644\u062A\u0639\u0644\u064A\u0645\u064A\u0629",
    assessments: "8. \u0627\u0644\u062A\u0642\u064A\u064A\u0645 \u0648\u0627\u0644\u0642\u064A\u0627\u0633",
    resources: "9. \u0627\u0644\u0645\u0648\u0627\u0631\u062F \u0627\u0644\u062A\u0639\u0644\u064A\u0645\u064A\u0629 \u0627\u0644\u0645\u062D\u0641\u0648\u0638\u0629",
    resourceSubtitle: "\u0645\u0648\u0631\u062F \u062A\u0639\u0644\u064A\u0645\u064A \u0645\u0639\u062A\u0645\u062F",
    resourceMeta: "\u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0648\u0635\u0641\u064A\u0629 \u0644\u0644\u0645\u0648\u0631\u062F",
    instructions: "\u0627\u0644\u0625\u0631\u0634\u0627\u062F\u0627\u062A \u0648\u0645\u0644\u0627\u062D\u0638\u0627\u062A \u0627\u0644\u0627\u0633\u062A\u062E\u062F\u0627\u0645",
    resourceBody: "\u0645\u062D\u062A\u0648\u0649 \u0627\u0644\u0645\u0648\u0631\u062F \u0627\u0644\u062A\u0639\u0644\u064A\u0645\u064A",
    qaTitle: "\u062A\u0642\u0631\u064A\u0631 \u0636\u0645\u0627\u0646 \u0627\u0644\u062C\u0648\u062F\u0629 \u0627\u0644\u0628\u064A\u062F\u0627\u063A\u0648\u062C\u064A\u0629",
    qaSubtitle: "\u062A\u0642\u064A\u064A\u0645 \u062D\u062A\u0645\u064A \u0644\u0644\u0628\u0646\u064A\u0629 \u0648\u0627\u0644\u062A\u0645\u0627\u0633\u0643 \u0627\u0644\u0628\u064A\u062F\u0627\u063A\u0648\u062C\u064A",
    qaScoreSummary: "\u0645\u0644\u062E\u0635 \u0645\u0624\u0634\u0631 \u0627\u0644\u062C\u0648\u062F\u0629",
    qaDisclaimerTitle: "\u062A\u0646\u0648\u064A\u0647 \u0639\u062F\u0645 \u0627\u0644\u0627\u0639\u062A\u0645\u0627\u062F",
    qaDimensionsTable: "\u0645\u0644\u062E\u0635 \u0623\u0628\u0639\u0627\u062F \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629",
    qaDetailedFindings: "\u0627\u0644\u0646\u062A\u0627\u0626\u062C \u0627\u0644\u062A\u0641\u0635\u064A\u0644\u064A\u0629 \u0644\u0643\u0644 \u0628\u064F\u0639\u062F",
    qaAlignmentGaps: "\u0641\u062C\u0648\u0627\u062A \u0645\u0648\u0627\u0621\u0645\u0629 \u0627\u0644\u0623\u0647\u062F\u0627\u0641",
    qaRecommendations: "\u062A\u0648\u0635\u064A\u0627\u062A \u0627\u0644\u062A\u062D\u0633\u064A\u0646 \u062D\u0633\u0628 \u0627\u0644\u0623\u0648\u0644\u0648\u064A\u0629",
    noneRecorded: "\u0644\u0627 \u062A\u0648\u062C\u062F \u0628\u064A\u0627\u0646\u0627\u062A \u0645\u062D\u0641\u0648\u0638\u0629 \u0644\u0647\u0630\u0627 \u0627\u0644\u0642\u0633\u0645 \u0628\u0639\u062F.",
    headers: {
      verb: "\u0627\u0644\u0641\u0639\u0644 \u0627\u0644\u0625\u062C\u0631\u0627\u0626\u064A",
      domain: "\u0627\u0644\u0645\u062C\u0627\u0644",
      performance: "\u0627\u0644\u0623\u062F\u0627\u0621 \u0627\u0644\u0645\u062A\u0648\u0642\u0639",
      criteria: "\u0645\u0639\u0627\u064A\u064A\u0631 \u0627\u0644\u0646\u062C\u0627\u062D",
      module: "\u0627\u0644\u0648\u062D\u062F\u0629",
      session: "\u0627\u0644\u062C\u0644\u0633\u0629",
      duration: "\u0627\u0644\u0645\u062F\u0629",
      outcomes: "\u0627\u0644\u0645\u062E\u0631\u062C\u0627\u062A",
      title: "\u0627\u0644\u0639\u0646\u0648\u0627\u0646",
      category: "\u0627\u0644\u0641\u0626\u0629",
      output: "\u0627\u0644\u0645\u062E\u0631\u062C \u0627\u0644\u0645\u062A\u0648\u0642\u0639",
      type: "\u0627\u0644\u0646\u0648\u0639",
      timing: "\u0627\u0644\u062A\u0648\u0642\u064A\u062A",
      weight: "\u0627\u0644\u0648\u0632\u0646",
      version: "\u0627\u0644\u0625\u0635\u062F\u0627\u0631",
      status: "\u0627\u0644\u062D\u0627\u0644\u0629",
      dimension: "\u0627\u0644\u0628\u064F\u0639\u062F",
      priority: "\u0627\u0644\u0623\u0648\u0644\u0648\u064A\u0629",
      points: "\u0627\u0644\u0646\u0642\u0627\u0637",
      finding: "\u0627\u0644\u0646\u062A\u064A\u062C\u0629"
    },
    fields: {
      subject: "\u0627\u0644\u0645\u0648\u0636\u0648\u0639",
      audience: "\u0627\u0644\u0641\u0626\u0629 \u0627\u0644\u0645\u0633\u062A\u0647\u062F\u0641\u0629",
      level: "\u0627\u0644\u0645\u0633\u062A\u0648\u0649 \u0627\u0644\u062A\u0639\u0644\u064A\u0645\u064A",
      format: "\u0646\u0645\u0637 \u0627\u0644\u062A\u0642\u062F\u064A\u0645",
      duration: "\u0627\u0644\u0645\u062F\u0629",
      language: "\u0627\u0644\u0644\u063A\u0629",
      context: "\u0627\u0644\u0633\u064A\u0627\u0642 \u0627\u0644\u062A\u0639\u0644\u064A\u0645\u064A",
      constraints: "\u0627\u0644\u0642\u064A\u0648\u062F",
      priorKnowledge: "\u0627\u0644\u0645\u0639\u0631\u0641\u0629 \u0627\u0644\u0645\u0633\u0628\u0642\u0629",
      learningGaps: "\u0641\u062C\u0648\u0627\u062A \u0627\u0644\u062A\u0639\u0644\u0645",
      availableResources: "\u0627\u0644\u0645\u0648\u0627\u0631\u062F \u0627\u0644\u0645\u062A\u0627\u062D\u0629",
      selectedMethods: "\u0627\u0644\u0623\u0633\u0627\u0644\u064A\u0628 \u0627\u0644\u0645\u062E\u062A\u0627\u0631\u0629",
      rationale: "\u0627\u0644\u0645\u0628\u0631\u0631 \u0627\u0644\u0628\u064A\u062F\u0627\u063A\u0648\u062C\u064A",
      version: "\u0627\u0644\u0625\u0635\u062F\u0627\u0631",
      status: "\u0627\u0644\u062D\u0627\u0644\u0629",
      score: "\u062F\u0631\u062C\u0629 \u0627\u0644\u062C\u0648\u062F\u0629",
      projectId: "\u0645\u0639\u0631\u0651\u0641 \u0627\u0644\u0645\u0634\u0631\u0648\u0639",
      generatedAt: "\u062A\u0627\u0631\u064A\u062E \u0627\u0644\u0625\u0646\u0634\u0627\u0621",
      recommendedImprovement: "\u0627\u0644\u062A\u062D\u0633\u064A\u0646 \u0627\u0644\u0645\u0642\u062A\u0631\u062D"
    }
  }
};
function stripInlineMarkdown(text2) {
  return text2.replace(/\*\*(.*?)\*\*/g, "$1").replace(/__(.*?)__/g, "$1").replace(/\*(.*?)\*/g, "$1").replace(/`([^`]+)`/g, "$1").trim();
}
function parseTableRow(line) {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => stripInlineMarkdown(cell));
}
function isMarkdownTableSeparator(line) {
  return /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(line.trim());
}
function parseMarkdownToBlocks(markdown) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const raw = lines[i] ?? "";
    const trimmed = raw.trim();
    if (!trimmed) {
      i += 1;
      continue;
    }
    const headingMatch = /^(#{1,3})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = Math.min(3, headingMatch[1].length);
      blocks.push({ type: "heading", level, text: stripInlineMarkdown(headingMatch[2]) });
      i += 1;
      continue;
    }
    if (trimmed.includes("|") && i + 1 < lines.length && isMarkdownTableSeparator(lines[i + 1] ?? "")) {
      const headers = parseTableRow(trimmed);
      i += 2;
      const rows = [];
      while (i < lines.length) {
        const rowLine = (lines[i] ?? "").trim();
        if (!rowLine || !rowLine.includes("|")) break;
        rows.push(parseTableRow(rowLine));
        i += 1;
      }
      if (headers.length > 0) {
        blocks.push({ type: "table", headers, rows });
      }
      continue;
    }
    if (trimmed.startsWith(">")) {
      const noteLines = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith(">")) {
        noteLines.push(stripInlineMarkdown((lines[i] ?? "").trim().replace(/^>\s?/, "")));
        i += 1;
      }
      blocks.push({ type: "note", variant: "info", text: noteLines.join(" ") });
      continue;
    }
    if (/^[-*+]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*+]\s+/.test((lines[i] ?? "").trim())) {
        items.push(stripInlineMarkdown((lines[i] ?? "").trim().replace(/^[-*+]\s+/, "")));
        i += 1;
      }
      blocks.push({ type: "list", ordered: false, items });
      continue;
    }
    if (/^\d+[.)]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+[.)]\s+/.test((lines[i] ?? "").trim())) {
        items.push(stripInlineMarkdown((lines[i] ?? "").trim().replace(/^\d+[.)]\s+/, "")));
        i += 1;
      }
      blocks.push({ type: "list", ordered: true, items });
      continue;
    }
    const paraLines = [];
    while (i < lines.length) {
      const cur = (lines[i] ?? "").trim();
      if (!cur || /^#{1,3}\s+/.test(cur) || cur.startsWith(">") || /^[-*+]\s+/.test(cur) || /^\d+[.)]\s+/.test(cur) || cur.includes("|") && i + 1 < lines.length && isMarkdownTableSeparator(lines[i + 1] ?? "")) {
        break;
      }
      paraLines.push(stripInlineMarkdown(cur));
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: "paragraph", text: paraLines.join(" ") });
    }
  }
  return blocks;
}
function buildProjectBlueprintDocument(workspace2, options = {}) {
  const { project } = workspace2;
  const language = options.language ?? normalizeDocumentLanguage(project.instructionLanguage);
  const L = LABELS[language];
  const sections = [];
  const overviewBlocks = [
    {
      type: "keyValue",
      pairs: [
        { label: L.fields.subject, value: project.subject || "\u2014" },
        { label: L.fields.audience, value: project.targetAudience || "\u2014" },
        { label: L.fields.level, value: project.educationLevel || "\u2014" },
        { label: L.fields.format, value: project.deliveryFormat || "\u2014" },
        { label: L.fields.duration, value: project.duration || "\u2014" },
        { label: L.fields.language, value: project.instructionLanguage.toUpperCase() },
        { label: L.fields.context, value: project.educationalContext || "\u2014" },
        { label: L.fields.constraints, value: project.learningConstraints || "\u2014" }
      ]
    }
  ];
  if (project.description?.trim()) {
    overviewBlocks.push({ type: "paragraph", text: project.description.trim() });
  }
  sections.push({ title: L.overview, blocks: overviewBlocks });
  const needs = workspace2.needsAnalysis;
  sections.push({
    title: L.needsAnalysis,
    blocks: needs ? [
      {
        type: "keyValue",
        pairs: [
          { label: L.fields.audience, value: needs.learnerProfile || "\u2014" },
          { label: L.fields.priorKnowledge, value: needs.priorKnowledge || "\u2014" },
          { label: L.fields.learningGaps, value: needs.learningGaps || "\u2014" },
          { label: L.fields.context, value: needs.learningContext || "\u2014" },
          { label: L.fields.constraints, value: needs.constraints || "\u2014" },
          { label: L.fields.availableResources, value: needs.availableResources || "\u2014" }
        ]
      }
    ] : [{ type: "paragraph", text: L.noneRecorded, muted: true, italic: true }]
  });
  sections.push({
    title: L.objectives,
    blocks: workspace2.objectives.length > 0 ? [
      {
        type: "table",
        headers: [L.headers.verb, L.headers.domain, L.headers.performance, L.headers.criteria],
        columnWidths: [16, 14, 40, 30],
        rows: workspace2.objectives.map((o) => [
          o.actionVerb,
          o.domain,
          o.expectedPerformance || o.statement,
          o.criteriaForSuccess || "\u2014"
        ])
      }
    ] : [{ type: "paragraph", text: L.noneRecorded, muted: true, italic: true }]
  });
  const moduleTitles = new Map(workspace2.modules.map((m) => [m.id, m.title]));
  sections.push({
    title: L.architecture,
    blocks: workspace2.sessions.length > 0 ? [
      {
        type: "table",
        headers: [L.headers.module, L.headers.session, L.headers.duration, L.headers.outcomes],
        columnWidths: [24, 26, 12, 38],
        rows: workspace2.sessions.map((s) => [
          moduleTitles.get(s.moduleId) ?? "\u2014",
          s.title,
          s.durationMinutes ? `${s.durationMinutes} ${language === "ar" ? "\u062F\u0642\u064A\u0642\u0629" : "min"}` : "\u2014",
          Array.isArray(s.learningOutcomes) && s.learningOutcomes.length > 0 ? s.learningOutcomes.join("; ") : "\u2014"
        ])
      }
    ] : workspace2.modules.length > 0 ? [
      {
        type: "list",
        ordered: true,
        items: workspace2.modules.map((m) => `${m.title}${m.description ? ` \u2014 ${m.description}` : ""}`)
      }
    ] : [{ type: "paragraph", text: L.noneRecorded, muted: true, italic: true }]
  });
  const method = workspace2.methodology;
  sections.push({
    title: L.methodology,
    blocks: method ? [
      {
        type: "keyValue",
        pairs: [
          {
            label: L.fields.selectedMethods,
            value: method.selectedMethods?.length ? method.selectedMethods.join(", ") : "\u2014"
          },
          { label: L.fields.constraints, value: method.contextConstraints || "\u2014" },
          { label: L.fields.rationale, value: method.rationale || "\u2014" }
        ]
      }
    ] : [{ type: "paragraph", text: L.noneRecorded, muted: true, italic: true }]
  });
  const contentSections = workspace2.contentSections ?? [];
  sections.push({
    title: L.content,
    blocks: workspace2.contents.length > 0 ? [
      {
        type: "table",
        headers: [
          L.headers.title,
          L.headers.type,
          language === "fr" ? "R\xE9sum\xE9" : language === "ar" ? "\u0627\u0644\u0645\u0644\u062E\u0635" : "Summary"
        ],
        columnWidths: [28, 18, 54],
        rows: workspace2.contents.map((c) => [
          c.title,
          c.contentType,
          (c.contentBody || "").slice(0, 220)
        ])
      }
    ] : contentSections.length > 0 ? [
      {
        type: "table",
        headers: [
          L.headers.title,
          language === "fr" ? "R\xE9sum\xE9" : language === "ar" ? "\u0627\u0644\u0645\u0644\u062E\u0635" : "Summary"
        ],
        columnWidths: [30, 70],
        rows: contentSections.map((cs) => [
          cs.heading,
          (cs.explanation || cs.example || cs.keyTakeaway || "").slice(0, 320)
        ])
      }
    ] : [{ type: "paragraph", text: L.noneRecorded, muted: true, italic: true }]
  });
  sections.push({
    title: L.activities,
    blocks: workspace2.activities.length > 0 ? [
      {
        type: "table",
        headers: [L.headers.title, L.headers.category, L.headers.duration, L.headers.output],
        columnWidths: [28, 18, 14, 40],
        rows: workspace2.activities.map((a) => [
          a.title,
          a.category,
          a.durationMinutes ? `${a.durationMinutes} ${language === "ar" ? "\u062F\u0642\u064A\u0642\u0629" : "min"}` : "\u2014",
          a.expectedOutput || a.instructions.slice(0, 140) || "\u2014"
        ])
      }
    ] : [{ type: "paragraph", text: L.noneRecorded, muted: true, italic: true }]
  });
  sections.push({
    title: L.assessments,
    blocks: workspace2.assessments.length > 0 ? [
      {
        type: "table",
        headers: [L.headers.title, L.headers.type, L.headers.timing, L.headers.weight],
        columnWidths: [38, 22, 24, 16],
        rows: workspace2.assessments.map((a) => [
          a.title,
          a.type,
          a.timing || "\u2014",
          a.weightPercent ? `${a.weightPercent}%` : "\u2014"
        ])
      }
    ] : [{ type: "paragraph", text: L.noneRecorded, muted: true, italic: true }]
  });
  sections.push({
    title: L.resources,
    blocks: workspace2.resources.length > 0 ? [
      {
        type: "table",
        headers: [L.headers.title, L.headers.type, L.headers.version, L.headers.status],
        columnWidths: [42, 28, 14, 16],
        rows: workspace2.resources.map((r) => [
          r.title,
          r.resourceType,
          `v${r.version}`,
          r.status
        ])
      }
    ] : [{ type: "paragraph", text: L.noneRecorded, muted: true, italic: true }]
  });
  return {
    title: project.title,
    subtitle: L.blueprintSubtitle,
    baseFilename: `${project.title}-blueprint`,
    language,
    direction: directionForLanguage(language),
    metadata: {
      author: options.author,
      institution: options.institution || L.institution,
      subject: project.subject || L.blueprintSubtitle,
      keywords: ["WISMU", "blueprint", project.subject].filter(Boolean),
      generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
      projectId: project.id,
      status: project.status
    },
    headerText: `${project.title} \u2014 ${L.blueprintSubtitle}`,
    footerText: L.footer,
    sections
  };
}
function buildLearningResourceDocument(resource, projectTitle, options = {}) {
  const language = options.language ?? normalizeDocumentLanguage(resource.language);
  const L = LABELS[language];
  const sections = [
    {
      title: L.resourceMeta,
      blocks: [
        {
          type: "keyValue",
          pairs: [
            { label: L.headers.type, value: resource.resourceType },
            { label: L.fields.audience, value: resource.targetAudience || "\u2014" },
            { label: L.fields.version, value: `v${resource.version}` },
            { label: L.fields.status, value: resource.status },
            { label: L.fields.language, value: resource.language.toUpperCase() },
            { label: L.fields.projectId, value: `${projectTitle} (#${resource.projectId})` }
          ]
        }
      ]
    }
  ];
  if (resource.instructions?.trim()) {
    sections.push({
      title: L.instructions,
      blocks: [{ type: "note", variant: "info", text: resource.instructions.trim() }]
    });
  }
  const parsedBlocks = parseMarkdownToBlocks(resource.content || "");
  sections.push({
    title: L.resourceBody,
    blocks: parsedBlocks.length > 0 ? parsedBlocks : [{ type: "paragraph", text: resource.content || L.noneRecorded }]
  });
  return {
    title: resource.title,
    subtitle: `${L.resourceSubtitle} \u2014 ${projectTitle}`,
    baseFilename: `${resource.title}-v${resource.version}`,
    language,
    direction: directionForLanguage(language),
    metadata: {
      author: options.author,
      institution: options.institution || L.institution,
      subject: resource.resourceType,
      keywords: ["WISMU", resource.resourceType, projectTitle],
      version: String(resource.version),
      generatedAt: new Date(resource.updatedAt).toISOString(),
      projectId: resource.projectId,
      status: resource.status
    },
    headerText: `${resource.title} (v${resource.version})`,
    footerText: L.footer,
    sections
  };
}
function buildQualityReportDocument(report, projectTitle, options = {}) {
  const language = options.language ?? "en";
  const L = LABELS[language];
  const rawFindings = Array.isArray(report.findings) ? report.findings : [];
  const findings = rawFindings.map((item) => item);
  const rawRecs = Array.isArray(report.recommendations) ? report.recommendations : [];
  const scoreMeta = rawRecs.find(
    (r) => typeof r === "object" && r !== null && r["type"] === "score-calculation"
  );
  const improvementRecs = rawRecs.filter(
    (r) => typeof r === "object" && r !== null && r["type"] !== "score-calculation"
  ).map((r) => r);
  const DEFAULT_EN_DISCLAIMER = "This report reflects deterministic structural and pedagogical coherence checks computed strictly from saved project records. It does not represent accreditation, certification, regulatory approval, or an AI confidence score.";
  const LOCALIZED_DISCLAIMERS = {
    en: DEFAULT_EN_DISCLAIMER,
    fr: "Ce rapport refl\xE8te des v\xE9rifications d\xE9terministes de structure et de coh\xE9rence p\xE9dagogique calcul\xE9es strictement \xE0 partir des enregistrements sauvegard\xE9s. Il ne constitue ni une accr\xE9ditation, ni une certification, ni une validation r\xE9glementaire, ni un score de confiance IA.",
    ar: "\u064A\u0639\u0643\u0633 \u0647\u0630\u0627 \u0627\u0644\u062A\u0642\u0631\u064A\u0631 \u0641\u062D\u0648\u0635\u0627\u062A \u062D\u062A\u0645\u064A\u0629 \u0644\u0644\u0628\u0646\u064A\u0629 \u0648\u0627\u0644\u062A\u0645\u0627\u0633\u0643 \u0627\u0644\u0628\u064A\u062F\u0627\u063A\u0648\u062C\u064A \u0645\u062D\u0633\u0648\u0628\u0629 \u062D\u0635\u0631\u064A\u0627\u064B \u0645\u0646 \u0633\u062C\u0644\u0627\u062A \u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u0627\u0644\u0645\u062D\u0641\u0648\u0638\u0629\u060C \u0648\u0644\u0627 \u064A\u0645\u062B\u0651\u0644 \u0627\u0639\u062A\u0645\u0627\u062F\u0627\u064B \u0623\u0643\u0627\u062F\u064A\u0645\u064A\u0627\u064B \u0623\u0648 \u0634\u0647\u0627\u062F\u0629 \u0623\u0648 \u0645\u0648\u0627\u0641\u0642\u0629 \u062A\u0646\u0638\u064A\u0645\u064A\u0629 \u0623\u0648 \u0645\u0624\u0634\u0631 \u062B\u0642\u0629 \u0644\u0644\u0630\u0643\u0627\u0621 \u0627\u0644\u0627\u0635\u0637\u0646\u0627\u0639\u064A."
  };
  const rawDisclaimer = typeof scoreMeta?.["disclaimer"] === "string" ? scoreMeta["disclaimer"].trim() : "";
  const disclaimer = !rawDisclaimer || language !== "en" && rawDisclaimer === DEFAULT_EN_DISCLAIMER ? LOCALIZED_DISCLAIMERS[language] : rawDisclaimer;
  const counts = scoreMeta?.["counts"] ?? {};
  const formula = typeof scoreMeta?.["formula"] === "string" ? scoreMeta["formula"] : "";
  const sections = [
    {
      title: L.qaScoreSummary,
      blocks: [
        {
          type: "keyValue",
          pairs: [
            { label: L.fields.score, value: `${report.alignmentScore}%` },
            { label: L.fields.projectId, value: `${projectTitle} (#${report.projectId})` },
            { label: L.fields.generatedAt, value: new Date(report.createdAt).toISOString().slice(0, 19).replace("T", " ") + " UTC" },
            ...counts["applicable"] !== void 0 ? [
              {
                label: language === "fr" ? "R\xE9partition des dimensions" : language === "ar" ? "\u062A\u0648\u0632\u064A\u0639 \u0627\u0644\u0623\u0628\u0639\u0627\u062F" : "Dimensions Breakdown",
                value: `${counts["satisfactory"] ?? 0} / ${counts["needsImprovement"] ?? 0} / ${counts["missingInformation"] ?? 0} (N/A: ${counts["notApplicable"] ?? 0})`
              }
            ] : []
          ]
        },
        ...formula ? [{ type: "paragraph", text: formula, muted: true, italic: true }] : [],
        {
          type: "note",
          variant: "disclaimer",
          title: L.qaDisclaimerTitle,
          text: disclaimer
        }
      ]
    },
    {
      title: L.qaDimensionsTable,
      blocks: findings.length > 0 ? [
        {
          type: "table",
          headers: [
            L.headers.dimension,
            L.headers.status,
            L.headers.priority,
            L.headers.points,
            L.headers.finding
          ],
          columnWidths: [25, 16, 11, 10, 38],
          rows: findings.map((f) => [
            String(f["dimension"] ?? ""),
            String(f["status"] ?? ""),
            String(f["priority"] ?? ""),
            f["points"] === null || f["points"] === void 0 ? "N/A" : String(f["points"]),
            String(f["finding"] ?? "")
          ])
        }
      ] : [{ type: "paragraph", text: L.noneRecorded, muted: true, italic: true }]
    },
    {
      title: L.qaDetailedFindings,
      blocks: findings.flatMap((f) => {
        const explLabel = language === "fr" ? "Explication" : language === "ar" ? "\u0627\u0644\u062A\u0641\u0633\u064A\u0631" : "Explanation";
        const evidLabel = language === "fr" ? "Preuve" : language === "ar" ? "\u0627\u0644\u062F\u0644\u064A\u0644" : "Evidence";
        return [
          {
            type: "heading",
            level: 2,
            text: `${String(f["dimension"] ?? L.headers.dimension)} \u2014 [${String(f["status"] ?? "")}]`
          },
          {
            type: "list",
            ordered: false,
            items: [
              `${L.headers.finding}: ${String(f["finding"] ?? "\u2014")}`,
              `${explLabel}: ${String(f["explanation"] ?? "\u2014")}`,
              `${evidLabel}: ${String(f["evidence"] ?? "\u2014")}`,
              `${L.headers.priority}: ${String(f["priority"] ?? "\u2014")}`
            ]
          }
        ];
      })
    }
  ];
  const alignmentGaps = scoreMeta?.["alignmentGaps"];
  if (alignmentGaps) {
    const noneLabel = language === "fr" ? "Aucun" : language === "ar" ? "\u0644\u0627 \u064A\u0648\u062C\u062F" : "None";
    const gapLabels = language === "fr" ? {
      content: "Objectifs sans contenu",
      activities: "Objectifs sans activit\xE9s",
      assessments: "Objectifs sans \xE9valuations"
    } : language === "ar" ? {
      content: "\u0623\u0647\u062F\u0627\u0641 \u0628\u062F\u0648\u0646 \u0645\u062D\u062A\u0648\u0649",
      activities: "\u0623\u0647\u062F\u0627\u0641 \u0628\u062F\u0648\u0646 \u0623\u0646\u0634\u0637\u0629",
      assessments: "\u0623\u0647\u062F\u0627\u0641 \u0628\u062F\u0648\u0646 \u062A\u0642\u064A\u064A\u0645\u0627\u062A"
    } : {
      content: "Objectives without content",
      activities: "Objectives without activities",
      assessments: "Objectives without assessments"
    };
    const formatGapList = (key) => {
      const arr = Array.isArray(alignmentGaps[key]) ? alignmentGaps[key] : [];
      if (arr.length === 0) return noneLabel;
      return arr.map((item) => String(item["statement"] ?? item["actionVerb"] ?? "Objective")).join("; ");
    };
    sections.push({
      title: L.qaAlignmentGaps,
      blocks: [
        {
          type: "keyValue",
          pairs: [
            { label: gapLabels.content, value: formatGapList("objectivesWithoutContent") },
            { label: gapLabels.activities, value: formatGapList("objectivesWithoutActivities") },
            { label: gapLabels.assessments, value: formatGapList("objectivesWithoutAssessments") }
          ]
        }
      ]
    });
  }
  if (improvementRecs.length > 0) {
    sections.push({
      title: L.qaRecommendations,
      blocks: [
        {
          type: "table",
          headers: [L.headers.dimension, L.headers.priority, L.fields.recommendedImprovement],
          columnWidths: [28, 12, 60],
          rows: improvementRecs.map((r) => [
            String(r["dimension"] ?? ""),
            String(r["priority"] ?? ""),
            String(r["recommendedImprovement"] ?? "")
          ])
        }
      ]
    });
  }
  const shortId = report.id.slice(0, 8);
  return {
    title: L.qaTitle,
    subtitle: `${projectTitle} \u2014 ${L.qaSubtitle}`,
    baseFilename: `wismu-qa-report-${report.projectId}-${shortId}`,
    language,
    direction: directionForLanguage(language),
    metadata: {
      author: options.author,
      institution: options.institution || L.institution,
      subject: L.qaSubtitle,
      keywords: ["WISMU", "quality-assurance", "pedagogical-review"],
      generatedAt: new Date(report.createdAt).toISOString(),
      projectId: report.projectId,
      status: `${report.alignmentScore}%`
    },
    headerText: `${L.qaTitle} \u2014 ${projectTitle}`,
    footerText: L.footer,
    sections
  };
}

// server/services/export/index.ts
async function generateExportedDocument(doc, format, options = {}) {
  const { filename, asciiFilename, contentDisposition } = sanitizeExportFilename(
    doc.baseFilename,
    format
  );
  const buffer = format === "pdf" ? await generatePdfBuffer(doc, options) : await generateDocxBuffer(doc, options);
  return {
    format,
    filename,
    asciiFilename,
    mimeType: DOCUMENT_MIME_TYPES[format],
    contentDisposition,
    buffer
  };
}

// server/routes/exportRoutes.ts
init_projectService();

// server/services/resourceService.ts
init_client();
init_errors();
init_projectService();
import { and as and8, desc as desc4, eq as eq9 } from "drizzle-orm";
async function assertFileOwner(fileId, ownerId) {
  const [file] = await db.select({ id: schema_exports.files.id }).from(schema_exports.files).where(and8(eq9(schema_exports.files.id, fileId), eq9(schema_exports.files.ownerId, ownerId))).limit(1);
  if (!file) {
    throw badRequest("Referenced file does not exist or is not accessible.");
  }
}
async function listResources(projectId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    return await db.select().from(schema_exports.learningResources).where(
      and8(
        eq9(schema_exports.learningResources.projectId, projectId),
        eq9(schema_exports.learningResources.ownerId, ownerId)
      )
    ).orderBy(desc4(schema_exports.learningResources.updatedAt));
  } catch (err) {
    handleDbError("resourceService.listResources", err);
  }
}
async function getResourceById(projectId, resourceId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [resource] = await db.select().from(schema_exports.learningResources).where(
      and8(
        eq9(schema_exports.learningResources.id, resourceId),
        eq9(schema_exports.learningResources.projectId, projectId),
        eq9(schema_exports.learningResources.ownerId, ownerId)
      )
    ).limit(1);
    if (!resource) throw notFound("Learning resource not found.");
    return resource;
  } catch (err) {
    handleDbError("resourceService.getResourceById", err);
  }
}
async function createResource(projectId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  try {
    if (input.fileId !== void 0 && input.fileId !== null) {
      await assertFileOwner(input.fileId, ownerId);
    }
    const [created] = await db.insert(schema_exports.learningResources).values({
      projectId,
      ownerId,
      resourceType: input.resourceType,
      title: input.title,
      targetAudience: input.targetAudience ?? "",
      language: input.language ?? "en",
      instructions: input.instructions ?? "",
      filePath: input.filePath ?? "",
      content: input.content ?? "",
      version: input.version ?? 1,
      status: input.status ?? "draft",
      fileId: input.fileId ?? null
    }).returning();
    if (!created) throw new Error("Resource creation returned no record.");
    return created;
  } catch (err) {
    handleDbError("resourceService.createResource", err);
  }
}
async function updateResource(projectId, resourceId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  try {
    if (input.fileId !== void 0 && input.fileId !== null) {
      await assertFileOwner(input.fileId, ownerId);
    }
    const [updated] = await db.update(schema_exports.learningResources).set({ ...input, updatedAt: /* @__PURE__ */ new Date() }).where(
      and8(
        eq9(schema_exports.learningResources.id, resourceId),
        eq9(schema_exports.learningResources.projectId, projectId),
        eq9(schema_exports.learningResources.ownerId, ownerId)
      )
    ).returning();
    if (!updated) throw notFound("Learning resource not found.");
    return updated;
  } catch (err) {
    handleDbError("resourceService.updateResource", err);
  }
}
async function deleteResource(projectId, resourceId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const deleted = await db.delete(schema_exports.learningResources).where(
      and8(
        eq9(schema_exports.learningResources.id, resourceId),
        eq9(schema_exports.learningResources.projectId, projectId),
        eq9(schema_exports.learningResources.ownerId, ownerId)
      )
    ).returning({ id: schema_exports.learningResources.id });
    if (deleted.length === 0) throw notFound("Learning resource not found.");
  } catch (err) {
    handleDbError("resourceService.deleteResource", err);
  }
}

// server/routes/exportRoutes.ts
init_errors();
var exportQuerySchema = z9.object({
  format: z9.enum(["pdf", "docx"]),
  orientation: z9.enum(["portrait", "landscape"]).optional(),
  language: z9.enum(["en", "fr", "ar"]).optional()
});
var resourceExportParamSchema = z9.object({
  projectId: positiveIntSchema,
  resourceId: positiveIntSchema
});
var qualityReportExportParamSchema = z9.object({
  projectId: positiveIntSchema,
  reportId: z9.string().uuid("Invalid report ID.")
});
function sendExportedDocument(res, exported) {
  res.setHeader("Content-Type", exported.mimeType);
  res.setHeader("Content-Disposition", exported.contentDisposition);
  res.setHeader("Content-Length", String(exported.buffer.byteLength));
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "private, no-store");
  res.status(200).send(exported.buffer);
}
var exportRouter = Router5();
exportRouter.use(...authenticate, exportRateLimit);
exportRouter.get(
  "/projects/:projectId/blueprint",
  validateParams(projectIdParamSchema),
  validateQuery(exportQuerySchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params["projectId"]);
    const query = res.locals["query"] ?? {};
    const workspace2 = await getProjectWorkspace(projectId, ownerId);
    const docModel = buildProjectBlueprintDocument(workspace2, {
      language: query.language,
      author: req.appUser?.fullName || void 0
    });
    const exported = await generateExportedDocument(docModel, query.format, {
      orientation: query.orientation
    });
    sendExportedDocument(res, exported);
  })
);
exportRouter.get(
  "/projects/:projectId/resources/:resourceId",
  validateParams(resourceExportParamSchema),
  validateQuery(exportQuerySchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params["projectId"]);
    const resourceId = Number(req.params["resourceId"]);
    const query = res.locals["query"] ?? {};
    const project = await assertProjectOwner(projectId, ownerId);
    const resource = await getResourceById(projectId, resourceId, ownerId);
    const docModel = buildLearningResourceDocument(resource, project.title, {
      language: query.language,
      author: req.appUser?.fullName || void 0
    });
    const exported = await generateExportedDocument(docModel, query.format, {
      orientation: query.orientation
    });
    sendExportedDocument(res, exported);
  })
);
exportRouter.get(
  "/projects/:projectId/quality-reports/:reportId",
  validateParams(qualityReportExportParamSchema),
  validateQuery(exportQuerySchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params["projectId"]);
    const reportId = String(req.params["reportId"]);
    const query = res.locals["query"] ?? {};
    const project = await assertProjectOwner(projectId, ownerId);
    const [report] = await db.select().from(schema_exports.qualityReports).where(
      and9(
        eq10(schema_exports.qualityReports.id, reportId),
        eq10(schema_exports.qualityReports.projectId, projectId),
        eq10(schema_exports.qualityReports.ownerId, ownerId)
      )
    ).limit(1);
    if (!report) throw notFound("Quality report not found.");
    const docModel = buildQualityReportDocument(report, project.title, {
      language: query.language,
      author: req.appUser?.fullName || void 0
    });
    const exported = await generateExportedDocument(docModel, query.format, {
      orientation: query.orientation
    });
    sendExportedDocument(res, exported);
  })
);

// server/routes/fileRoutes.ts
import { Router as Router6 } from "express";
import multer from "multer";

// server/services/fileService.ts
init_client();
init_errors();
init_logger();
import crypto2 from "node:crypto";
import path3 from "node:path";
import { and as and10, desc as desc5, eq as eq11 } from "drizzle-orm";

// server/validators/files.ts
import { z as z10 } from "zod";
var ALLOWED_MIME_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain",
  "text/markdown",
  "text/csv",
  "application/json",
  "image/png",
  "image/jpeg",
  "image/webp"
];
var ALLOWED_MIME_SET = new Set(ALLOWED_MIME_TYPES);
var MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;
var createFileMetadataSchema = z10.object({
  projectId: z10.number().int().positive().nullable().optional(),
  originalName: z10.string().trim().min(1, "File name is required.").max(255).refine((name) => !name.includes("..") && !name.includes("/") && !name.includes("\\"), {
    message: "File name must not contain path separators."
  }),
  mimeType: z10.enum(ALLOWED_MIME_TYPES),
  sizeBytes: z10.number().int().min(1).max(MAX_FILE_SIZE_BYTES),
  visibility: z10.enum(["private", "project"]).optional()
}).strict();
var uploadFileFieldsSchema = z10.object({
  projectId: z10.preprocess(
    (val) => val === "" || val === null || val === void 0 ? void 0 : val,
    z10.coerce.number().int().positive().optional()
  ),
  visibility: z10.enum(["private", "project"]).optional()
}).strict();
var listFilesQuerySchema = z10.object({
  projectId: z10.coerce.number().int().positive().optional(),
  limit: z10.coerce.number().int().min(1).max(100).default(50)
});

// server/services/gcsStorageService.ts
init_errors();
init_logger();
import fs2 from "node:fs/promises";
import path2 from "node:path";
import { Storage } from "@google-cloud/storage";
var LOCAL_UPLOAD_ROOT = path2.resolve(process.cwd(), "storage", "uploads");
var GCS_BUCKET_NAME_REGEX = /^[a-z0-9][a-z0-9._-]{1,61}[a-z0-9]$/;
var DEFAULT_READINESS_CACHE_MS = 6e4;
var DEFAULT_SIGNED_URL_SECONDS = 300;
var MIN_SIGNED_URL_SECONDS = 60;
var MAX_SIGNED_URL_SECONDS = 900;
var DELETE_MAX_RETRIES = 2;
var DELETE_RETRY_BASE_MS = 40;
function isRetryableGcsError(err) {
  const code = typeof err === "object" && err !== null && "code" in err ? err.code : void 0;
  const numeric = typeof code === "number" ? code : Number(code);
  if (numeric === 429 || numeric === 500 || numeric === 502 || numeric === 503 || numeric === 504) {
    return true;
  }
  const msg = err instanceof Error ? err.message.toLowerCase() : "";
  return msg.includes("econnreset") || msg.includes("etimedout") || msg.includes("socket hang up") || msg.includes("temporarily unavailable");
}
async function sleep2(ms) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}
var cachedStorage = null;
var cachedBucket = null;
var cachedBucketKey = "";
var cachedReadiness = null;
var cachedReadinessAt = 0;
var customClientFactory = null;
function validateBucketName(bucketName) {
  if (!bucketName || bucketName.includes("..") || !GCS_BUCKET_NAME_REGEX.test(bucketName)) {
    return false;
  }
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(bucketName)) {
    return false;
  }
  return true;
}
function resolveStorageConfig() {
  const rawMode = (process.env["STORAGE_PROVIDER"] ?? "").trim().toLowerCase();
  if (rawMode !== "" && rawMode !== "local" && rawMode !== "gcs") {
    return {
      mode: "gcs",
      bucketName: "",
      projectId: void 0,
      configured: false,
      configError: 'Invalid STORAGE_PROVIDER setting. Supported values are "local" and "gcs".'
    };
  }
  const mode = rawMode === "gcs" ? "gcs" : "local";
  if (mode === "local") {
    return {
      mode: "local",
      bucketName: "",
      projectId: void 0,
      configured: false,
      configError: null
    };
  }
  const bucketName = (process.env["GCS_BUCKET_NAME"] ?? "").trim();
  const projectId = (process.env["GCS_PROJECT_ID"] ?? "").trim() || void 0;
  if (!bucketName) {
    return {
      mode: "gcs",
      bucketName: "",
      projectId,
      configured: false,
      configError: "Google Cloud Storage is enabled (STORAGE_PROVIDER=gcs), but GCS_BUCKET_NAME is not configured."
    };
  }
  if (!validateBucketName(bucketName)) {
    return {
      mode: "gcs",
      bucketName,
      projectId,
      configured: false,
      configError: "GCS_BUCKET_NAME is not a valid Google Cloud Storage bucket name."
    };
  }
  return {
    mode: "gcs",
    bucketName,
    projectId,
    configured: true,
    configError: null
  };
}
function getActiveStorageMode() {
  const config = resolveStorageConfig();
  if (config.mode === "gcs" && config.configError && config.configError.startsWith("Invalid STORAGE_PROVIDER")) {
    throw new AppError(503, "STORAGE_CONFIG_ERROR", config.configError);
  }
  return config.mode;
}
function getActiveStorageProvider() {
  const config = resolveStorageConfig();
  if (config.mode === "local") {
    return "local-storage";
  }
  if (!config.configured) {
    throw new AppError(
      503,
      "STORAGE_CONFIG_ERROR",
      config.configError ?? "Google Cloud Storage is not properly configured."
    );
  }
  return "gcs";
}
function mapGcsErrorToAppError(err, context) {
  if (err instanceof AppError) {
    const readinessState = err.code === "STORAGE_ACCESS_DENIED" ? "access-denied" : err.code === "STORAGE_AUTH_UNAVAILABLE" ? "auth-unavailable" : err.code === "STORAGE_BUCKET_NOT_FOUND" ? "bucket-not-found" : err.code === "STORAGE_CONFIG_ERROR" ? "unconfigured" : "unavailable";
    return { appError: err, readinessState };
  }
  const message = err instanceof Error ? err.message : String(err);
  const code = typeof err === "object" && err !== null && "code" in err ? err.code : void 0;
  const numericCode = typeof code === "number" ? code : Number(code);
  const lower = message.toLowerCase();
  if (lower.includes("could not load the default credentials") || lower.includes("default credentials") || lower.includes("unable to detect a project id") || lower.includes("invalid_grant") || lower.includes("metadata.google.internal") || numericCode === 401) {
    return {
      readinessState: "auth-unavailable",
      appError: new AppError(
        503,
        "STORAGE_AUTH_UNAVAILABLE",
        `Cloud storage authentication is unavailable for ${context}. Verify Application Default Credentials on the runtime service account.`
      )
    };
  }
  if (numericCode === 403 || lower.includes("does not have") || lower.includes("permission") && lower.includes("denied") || lower.includes("forbidden")) {
    return {
      readinessState: "access-denied",
      appError: new AppError(
        503,
        "STORAGE_ACCESS_DENIED",
        `Cloud storage access was denied for ${context}. Verify the runtime service account has roles/storage.objectUser on the bucket.`
      )
    };
  }
  if (numericCode === 404 || lower.includes("specified bucket does not exist") || lower.includes("bucket not found")) {
    return {
      readinessState: "bucket-not-found",
      appError: new AppError(
        503,
        "STORAGE_BUCKET_NOT_FOUND",
        `Configured cloud storage bucket is unavailable for ${context}. Verify GCS_BUCKET_NAME exists in the target project.`
      )
    };
  }
  return {
    readinessState: "unavailable",
    appError: new AppError(
      503,
      "STORAGE_UNAVAILABLE",
      `Cloud storage service is currently unavailable for ${context}.`
    )
  };
}
function getBucket() {
  const config = resolveStorageConfig();
  if (config.mode !== "gcs") {
    throw new AppError(
      503,
      "STORAGE_MODE_MISMATCH",
      "Google Cloud Storage is disabled in local storage mode."
    );
  }
  if (!config.configured) {
    throw new AppError(
      503,
      "STORAGE_CONFIG_ERROR",
      config.configError ?? "Google Cloud Storage is not properly configured."
    );
  }
  const bucketKey = `${config.projectId ?? ""}:${config.bucketName}`;
  if (cachedBucket && cachedBucketKey === bucketKey) {
    return cachedBucket;
  }
  if (customClientFactory) {
    cachedBucket = customClientFactory.createBucket({
      bucketName: config.bucketName,
      projectId: config.projectId
    });
    cachedBucketKey = bucketKey;
    return cachedBucket;
  }
  try {
    cachedStorage = new Storage({
      ...config.projectId ? { projectId: config.projectId } : {}
    });
    cachedBucket = cachedStorage.bucket(config.bucketName);
    cachedBucketKey = bucketKey;
    return cachedBucket;
  } catch (err) {
    const { appError } = mapGcsErrorToAppError(err, "initialization");
    throw appError;
  }
}
async function checkStorageReadiness(options) {
  const config = resolveStorageConfig();
  const now = Date.now();
  if (config.mode === "local") {
    const result = {
      mode: "local",
      provider: "local-storage",
      configured: false,
      ready: true,
      readinessState: "ready",
      message: "Local development storage is active.",
      checkedAt: new Date(now).toISOString()
    };
    cachedReadiness = result;
    cachedReadinessAt = now;
    return result;
  }
  if (!config.configured) {
    const result = {
      mode: "gcs",
      provider: "gcs",
      configured: false,
      ready: false,
      readinessState: "unconfigured",
      message: config.configError ?? "Google Cloud Storage is not configured.",
      checkedAt: new Date(now).toISOString()
    };
    cachedReadiness = result;
    cachedReadinessAt = now;
    return result;
  }
  if (!options?.force && cachedReadiness && now - cachedReadinessAt < DEFAULT_READINESS_CACHE_MS) {
    return cachedReadiness;
  }
  try {
    const bucket = getBucket();
    await bucket.getFiles({ maxResults: 1, autoPaginate: false });
    const result = {
      mode: "gcs",
      provider: "gcs",
      configured: true,
      ready: true,
      readinessState: "ready",
      message: "Google Cloud Storage is ready (authenticated via ADC).",
      checkedAt: new Date(now).toISOString()
    };
    cachedReadiness = result;
    cachedReadinessAt = now;
    return result;
  } catch (err) {
    const { appError, readinessState } = mapGcsErrorToAppError(err, "readiness check");
    const result = {
      mode: "gcs",
      provider: "gcs",
      configured: true,
      ready: false,
      readinessState,
      message: appError.message,
      checkedAt: new Date(now).toISOString()
    };
    cachedReadiness = result;
    cachedReadinessAt = now;
    return result;
  }
}
function getStorageConfigStatus() {
  const config = resolveStorageConfig();
  if (config.mode === "local") {
    return {
      mode: "local",
      configured: false,
      provider: "local-storage",
      ready: true,
      readinessState: "ready",
      message: "Local development storage is active.",
      maxFileSizeBytes: MAX_FILE_SIZE_BYTES,
      allowedMimeTypes: ALLOWED_MIME_TYPES
    };
  }
  if (!config.configured) {
    return {
      mode: "gcs",
      configured: false,
      provider: "gcs",
      ready: false,
      readinessState: "unconfigured",
      message: config.configError ?? "Google Cloud Storage is not configured.",
      maxFileSizeBytes: MAX_FILE_SIZE_BYTES,
      allowedMimeTypes: ALLOWED_MIME_TYPES
    };
  }
  const ready = cachedReadiness?.mode === "gcs" ? cachedReadiness.ready : false;
  const readinessState = cachedReadiness?.mode === "gcs" ? cachedReadiness.readinessState : "unavailable";
  const message = cachedReadiness?.mode === "gcs" ? cachedReadiness.message : "Google Cloud Storage readiness has not been verified yet.";
  return {
    mode: "gcs",
    configured: true,
    provider: "gcs",
    ready,
    readinessState,
    message,
    maxFileSizeBytes: MAX_FILE_SIZE_BYTES,
    allowedMimeTypes: ALLOWED_MIME_TYPES
  };
}
function assertValidStorageKey(storageKey) {
  const trimmed = storageKey.trim();
  if (!trimmed || trimmed.startsWith("/") || trimmed.startsWith("\\") || trimmed.includes("..") || trimmed.includes("\\") || trimmed.includes("\0") || !/^users\/\d+\/[a-zA-Z0-9._-]+$/.test(trimmed)) {
    throw badRequest("Invalid storage key.");
  }
  return trimmed;
}
function assertOwnedStorageKey(storageKey, ownerId) {
  const safeKey = assertValidStorageKey(storageKey);
  if (!Number.isInteger(ownerId) || ownerId <= 0 || !safeKey.startsWith(`users/${ownerId}/`)) {
    throw new AppError(403, "FORBIDDEN", "You do not have permission to access this file.");
  }
  return safeKey;
}
function resolveLocalPath(storageKey) {
  const safeKey = assertValidStorageKey(storageKey);
  const fullPath = path2.resolve(LOCAL_UPLOAD_ROOT, safeKey);
  const rootPrefix = LOCAL_UPLOAD_ROOT.endsWith(path2.sep) ? LOCAL_UPLOAD_ROOT : `${LOCAL_UPLOAD_ROOT}${path2.sep}`;
  if (!fullPath.startsWith(rootPrefix)) {
    throw badRequest("Invalid file storage path.");
  }
  return fullPath;
}
function sanitizeHeaderFilename(rawName) {
  const stripped = rawName.replace(/[\r\n\0"\\/]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 180);
  return stripped || "download";
}
function buildContentDisposition(originalName) {
  const clean = sanitizeHeaderFilename(originalName);
  const asciiFallback = clean.replace(/[^\x20-\x7e]/g, "_").replace(/"/g, "_") || "download";
  const encoded = encodeURIComponent(clean).replace(
    /['()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`
  );
  return `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encoded}`;
}
async function uploadStorageObject(params) {
  const safeKey = assertValidStorageKey(params.storageKey);
  const targetProvider = params.providerOverride ?? getActiveStorageProvider();
  if (targetProvider === "gcs") {
    try {
      const bucket = getBucket();
      const file = bucket.file(safeKey);
      await file.save(params.buffer, {
        resumable: false,
        validation: "crc32c",
        metadata: {
          contentType: params.mimeType,
          contentDisposition: buildContentDisposition(params.originalName),
          cacheControl: "private, max-age=0, no-transform",
          metadata: {
            originalName: sanitizeHeaderFilename(params.originalName)
          }
        }
      });
      return { provider: "gcs" };
    } catch (err) {
      const { appError } = mapGcsErrorToAppError(err, "file upload");
      logger.error("gcs_upload_failed", {
        code: appError.code,
        provider: "gcs"
      });
      throw appError;
    }
  }
  const diskPath = resolveLocalPath(safeKey);
  await fs2.mkdir(path2.dirname(diskPath), { recursive: true });
  await fs2.writeFile(diskPath, params.buffer);
  return { provider: "local-storage" };
}
async function downloadStorageObject(params) {
  const safeKey = assertValidStorageKey(params.storageKey);
  if (params.provider === "gcs") {
    try {
      const bucket = getBucket();
      const [buffer] = await bucket.file(safeKey).download();
      return buffer;
    } catch (err) {
      const code = typeof err === "object" && err !== null && "code" in err ? Number(err.code) : void 0;
      const lowerMsg = err instanceof Error ? err.message.toLowerCase() : "";
      if (code === 404 && !lowerMsg.includes("bucket")) {
        return null;
      }
      const { appError } = mapGcsErrorToAppError(err, "file download");
      logger.error("gcs_download_failed", {
        code: appError.code,
        provider: "gcs"
      });
      throw appError;
    }
  }
  if (params.provider === "local-storage" || params.provider === "gcs-staged") {
    const diskPath = resolveLocalPath(safeKey);
    try {
      return await fs2.readFile(diskPath);
    } catch (err) {
      const code = typeof err === "object" && err !== null && "code" in err ? String(err.code) : "";
      if (code === "ENOENT") return null;
      throw err;
    }
  }
  return null;
}
async function deleteStorageObject(params) {
  let safeKey;
  try {
    safeKey = params.ownerId !== void 0 ? assertOwnedStorageKey(params.storageKey, params.ownerId) : assertValidStorageKey(params.storageKey);
  } catch (err) {
    return {
      deleted: false,
      notFound: false,
      error: err instanceof AppError ? err : new AppError(400, "BAD_REQUEST", "Invalid storage key.")
    };
  }
  if (params.provider === "gcs") {
    let bucket;
    try {
      bucket = getBucket();
    } catch (err) {
      const { appError: appError2 } = mapGcsErrorToAppError(err, "file deletion");
      logger.error("gcs_delete_failed", { provider: "gcs", code: appError2.code });
      return { deleted: false, notFound: false, error: appError2 };
    }
    let lastErr = null;
    for (let attempt = 0; attempt <= DELETE_MAX_RETRIES; attempt += 1) {
      try {
        await bucket.file(safeKey).delete({ ignoreNotFound: true });
        return { deleted: true, notFound: false };
      } catch (err) {
        const code = typeof err === "object" && err !== null && "code" in err ? Number(err.code) : void 0;
        const lowerMsg = err instanceof Error ? err.message.toLowerCase() : "";
        if (code === 404 && !lowerMsg.includes("bucket")) {
          return { deleted: true, notFound: true };
        }
        lastErr = err;
        if (attempt < DELETE_MAX_RETRIES && isRetryableGcsError(err)) {
          await sleep2(DELETE_RETRY_BASE_MS * Math.pow(2, attempt));
          continue;
        }
        break;
      }
    }
    const { appError } = mapGcsErrorToAppError(lastErr, "file deletion");
    logger.error("gcs_delete_failed", { provider: "gcs", code: appError.code });
    return { deleted: false, notFound: false, error: appError };
  }
  if (params.provider === "local-storage" || params.provider === "gcs-staged") {
    const diskPath = resolveLocalPath(safeKey);
    try {
      await fs2.unlink(diskPath);
      return { deleted: true, notFound: false };
    } catch (err) {
      const code = typeof err === "object" && err !== null && "code" in err ? String(err.code) : "";
      if (code === "ENOENT") {
        return { deleted: true, notFound: true };
      }
      logger.error("local_delete_failed", { provider: params.provider, code });
      return {
        deleted: false,
        notFound: false,
        error: new AppError(500, "STORAGE_DELETE_FAILED", "Unable to remove stored file.")
      };
    }
  }
  if (params.provider === "gcs-pending") {
    return { deleted: true, notFound: true };
  }
  return { deleted: true, notFound: true };
}
async function generateSignedDownloadUrlDetailed(params) {
  const mode = getActiveStorageMode();
  if (mode !== "gcs") {
    return { url: null, expiresInSeconds: null, reason: "LOCAL_MODE" };
  }
  let bucket;
  try {
    bucket = getBucket();
  } catch {
    return { url: null, expiresInSeconds: null, reason: "STORAGE_UNAVAILABLE" };
  }
  const safeKey = params.ownerId !== void 0 ? assertOwnedStorageKey(params.storageKey, params.ownerId) : assertValidStorageKey(params.storageKey);
  const requested = params.expiresInSeconds ?? DEFAULT_SIGNED_URL_SECONDS;
  const expiresInSeconds = Math.max(
    MIN_SIGNED_URL_SECONDS,
    Math.min(MAX_SIGNED_URL_SECONDS, Math.floor(requested))
  );
  const expires = Date.now() + expiresInSeconds * 1e3;
  try {
    const [url] = await bucket.file(safeKey).getSignedUrl({
      version: "v4",
      action: "read",
      expires,
      responseDisposition: buildContentDisposition(params.originalName)
    });
    return { url, expiresInSeconds, reason: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message.toLowerCase() : "";
    const isSigningMissing = msg.includes("signblob") || msg.includes("client_email") || msg.includes("private key") || msg.includes("credentials") || msg.includes("signing");
    const reason = isSigningMissing ? "SIGNING_CREDENTIALS_UNAVAILABLE" : "STORAGE_UNAVAILABLE";
    logger.debug("gcs_signed_url_unavailable", { reason });
    return { url: null, expiresInSeconds: null, reason };
  }
}

// server/services/fileService.ts
init_projectService();
var EXTENSION_TO_MIME = {
  ".pdf": "application/pdf",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".txt": "text/plain",
  ".md": "text/markdown",
  ".csv": "text/csv",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp"
};
function sanitizeExtension(originalName) {
  const parts = originalName.split(".");
  if (parts.length < 2) return "";
  const ext = parts[parts.length - 1].toLowerCase().replace(/[^a-z0-9]/g, "");
  return ext.length > 0 && ext.length <= 12 ? `.${ext}` : "";
}
function sanitizeOriginalFilename(raw) {
  const base = path3.basename(raw.replace(/\\/g, "/")).trim();
  const cleaned = base.replace(/[\r\n\0]+/g, "").slice(0, 255);
  return cleaned || "uploaded-file";
}
function resolveValidatedMimeType(rawMime, originalName) {
  const normalized = rawMime.split(";")[0].trim().toLowerCase();
  if (ALLOWED_MIME_SET.has(normalized)) {
    return normalized;
  }
  const ext = sanitizeExtension(originalName);
  const inferred = EXTENSION_TO_MIME[ext];
  if (inferred && ALLOWED_MIME_SET.has(inferred)) {
    return inferred;
  }
  throw badRequest("Unsupported file type.");
}
async function listFiles(ownerId, options) {
  if (options.projectId !== void 0) {
    await assertProjectOwner(options.projectId, ownerId);
  }
  try {
    const whereClause = options.projectId !== void 0 ? and10(eq11(schema_exports.files.ownerId, ownerId), eq11(schema_exports.files.projectId, options.projectId)) : eq11(schema_exports.files.ownerId, ownerId);
    return await db.select().from(schema_exports.files).where(whereClause).orderBy(desc5(schema_exports.files.createdAt)).limit(options.limit);
  } catch (err) {
    handleDbError("fileService.listFiles", err);
  }
}
async function getOwnedFileById(fileId, ownerId) {
  try {
    const [file] = await db.select().from(schema_exports.files).where(and10(eq11(schema_exports.files.id, fileId), eq11(schema_exports.files.ownerId, ownerId))).limit(1);
    if (!file) throw notFound("File record not found.");
    return file;
  } catch (err) {
    handleDbError("fileService.getOwnedFileById", err);
  }
}
async function createFileMetadata(ownerId, input) {
  if (input.projectId !== void 0 && input.projectId !== null) {
    await assertProjectOwner(input.projectId, ownerId);
  }
  const storageKey = `users/${ownerId}/${crypto2.randomUUID()}${sanitizeExtension(input.originalName)}`;
  const storageProvider = getActiveStorageProvider();
  try {
    const [created] = await db.insert(schema_exports.files).values({
      ownerId,
      projectId: input.projectId ?? null,
      originalName: input.originalName,
      mimeType: input.mimeType,
      sizeBytes: input.sizeBytes,
      storageKey,
      storageProvider,
      visibility: input.visibility ?? "private"
    }).returning();
    if (!created) throw new Error("File metadata creation returned no record.");
    return created;
  } catch (err) {
    handleDbError("fileService.createFileMetadata", err);
  }
}
async function uploadFile(input) {
  if (input.projectId !== void 0 && input.projectId !== null) {
    await assertProjectOwner(input.projectId, input.ownerId);
  }
  if (!input.buffer || input.buffer.byteLength === 0) {
    throw badRequest("Uploaded file is empty.");
  }
  if (input.buffer.byteLength > MAX_FILE_SIZE_BYTES) {
    throw badRequest("Uploaded file exceeds the 25 MB size limit.");
  }
  const originalName = sanitizeOriginalFilename(input.originalName);
  const mimeType = resolveValidatedMimeType(input.mimeType, originalName);
  const storageKey = `users/${input.ownerId}/${crypto2.randomUUID()}${sanitizeExtension(originalName)}`;
  const { provider } = await uploadStorageObject({
    storageKey,
    buffer: input.buffer,
    mimeType,
    originalName
  });
  try {
    const [created] = await db.insert(schema_exports.files).values({
      ownerId: input.ownerId,
      projectId: input.projectId ?? null,
      originalName,
      mimeType,
      sizeBytes: input.buffer.byteLength,
      storageKey,
      storageProvider: provider,
      visibility: input.visibility ?? "private"
    }).returning();
    if (!created) throw new Error("File record creation returned no row.");
    return created;
  } catch (err) {
    const cleanup = await deleteStorageObject({
      storageKey,
      provider,
      ownerId: input.ownerId
    });
    if (!cleanup.deleted) {
      logger.error("file_upload_rollback_failed", {
        provider,
        ownerId: input.ownerId,
        code: cleanup.error?.code
      });
    }
    handleDbError("fileService.uploadFile", err);
  }
}
async function downloadOwnedFile(fileId, ownerId) {
  const file = await getOwnedFileById(fileId, ownerId);
  const safeKey = assertOwnedStorageKey(file.storageKey, ownerId);
  const buffer = await downloadStorageObject({
    storageKey: safeKey,
    provider: file.storageProvider
  });
  if (!buffer) {
    throw notFound("File content is unavailable for this record.");
  }
  return { file, buffer };
}
async function getOwnedFileSignedUrl(fileId, ownerId) {
  const file = await getOwnedFileById(fileId, ownerId);
  const safeKey = assertOwnedStorageKey(file.storageKey, ownerId);
  if (file.storageProvider === "gcs") {
    const detailed = await generateSignedDownloadUrlDetailed({
      storageKey: safeKey,
      originalName: file.originalName,
      ownerId,
      expiresInSeconds: DEFAULT_SIGNED_URL_SECONDS
    });
    if (detailed.url && detailed.expiresInSeconds !== null) {
      return {
        url: detailed.url,
        provider: "gcs",
        expiresInSeconds: detailed.expiresInSeconds,
        signingStatus: "signed"
      };
    }
    return {
      url: `/api/v1/files/${file.id}/download`,
      provider: "stream",
      expiresInSeconds: null,
      signingStatus: detailed.reason === "SIGNING_CREDENTIALS_UNAVAILABLE" ? "stream-fallback-no-signing-creds" : detailed.reason === "LOCAL_MODE" ? "stream-local" : "stream-unavailable"
    };
  }
  return {
    url: `/api/v1/files/${file.id}/download`,
    provider: "stream",
    expiresInSeconds: null,
    signingStatus: "stream-local"
  };
}
async function deleteFileMetadata(fileId, ownerId) {
  const existing = await getOwnedFileById(fileId, ownerId);
  const safeKey = assertOwnedStorageKey(existing.storageKey, ownerId);
  const deletion = await deleteStorageObject({
    storageKey: safeKey,
    provider: existing.storageProvider,
    ownerId
  });
  if (!deletion.deleted) {
    throw deletion.error ?? new Error("Failed to delete backing storage object; database record was preserved.");
  }
  try {
    const rows = await db.delete(schema_exports.files).where(and10(eq11(schema_exports.files.id, fileId), eq11(schema_exports.files.ownerId, ownerId))).returning({ id: schema_exports.files.id });
    if (rows.length === 0) {
      throw notFound("File record not found.");
    }
  } catch (err) {
    handleDbError("fileService.deleteFileMetadata", err);
  }
}

// server/controllers/fileController.ts
init_errors();
async function status2(_req, res) {
  await checkStorageReadiness();
  res.status(200).json({ storage: getStorageConfigStatus() });
}
async function list2(req, res) {
  const ownerId = getRequiredUserId(req);
  const query = res.locals["query"] ?? {};
  const files2 = await listFiles(ownerId, {
    projectId: query.projectId,
    limit: query.limit ?? 50
  });
  res.status(200).json({ files: files2 });
}
async function create2(req, res) {
  const ownerId = getRequiredUserId(req);
  const file = await createFileMetadata(ownerId, req.body);
  res.status(201).json({ file });
}
async function upload(req, res) {
  const ownerId = getRequiredUserId(req);
  const uploaded = req.file;
  if (!uploaded) {
    throw badRequest('Please attach a file using the "file" field.');
  }
  const parsedFields = uploadFileFieldsSchema.safeParse(req.body ?? {});
  if (!parsedFields.success) {
    throw badRequest("Invalid file upload fields.", parsedFields.error.flatten());
  }
  const file = await uploadFile({
    ownerId,
    projectId: parsedFields.data.projectId ?? null,
    originalName: uploaded.originalname,
    mimeType: uploaded.mimetype,
    buffer: uploaded.buffer,
    visibility: parsedFields.data.visibility
  });
  res.status(201).json({ file });
}
async function download(req, res) {
  const ownerId = getRequiredUserId(req);
  const id = Number(req.params["id"]);
  const { file, buffer } = await downloadOwnedFile(id, ownerId);
  res.setHeader("Content-Type", file.mimeType);
  res.setHeader("Content-Disposition", buildContentDisposition(file.originalName));
  res.setHeader("Content-Length", String(buffer.byteLength));
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "private, no-store");
  res.status(200).send(buffer);
}
async function signedUrl(req, res) {
  const ownerId = getRequiredUserId(req);
  const id = Number(req.params["id"]);
  const result = await getOwnedFileSignedUrl(id, ownerId);
  res.status(200).json(result);
}
async function remove(req, res) {
  const ownerId = getRequiredUserId(req);
  const id = Number(req.params["id"]);
  await deleteFileMetadata(id, ownerId);
  res.status(204).end();
}

// server/routes/fileRoutes.ts
init_errors();
var uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1
  }
});
function handleSingleFileUpload(req, res, next) {
  uploadMiddleware.single("file")(req, res, (err) => {
    if (!err) {
      next();
      return;
    }
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        next(new AppError(413, "PAYLOAD_TOO_LARGE", "File exceeds the 25 MB maximum upload size."));
        return;
      }
      next(badRequest("Invalid file upload request."));
      return;
    }
    next(err);
  });
}
var fileRouter = Router6();
fileRouter.use(...authenticate, fileGeneralRateLimit);
fileRouter.get("/status", asyncHandler(status2));
fileRouter.get("/", validateQuery(listFilesQuerySchema), asyncHandler(list2));
fileRouter.post(
  "/",
  fileUploadRateLimit,
  validateBody(createFileMetadataSchema),
  asyncHandler(create2)
);
fileRouter.post(
  "/upload",
  fileUploadRateLimit,
  handleSingleFileUpload,
  asyncHandler(upload)
);
fileRouter.get(
  "/:id/download",
  validateParams(idParamSchema),
  asyncHandler(download)
);
fileRouter.get(
  "/:id/signed-url",
  validateParams(idParamSchema),
  asyncHandler(signedUrl)
);
fileRouter.delete("/:id", validateParams(idParamSchema), asyncHandler(remove));

// server/routes/presenceRoutes.ts
import { Router as Router7 } from "express";
import { z as z12 } from "zod";
init_domainExtrasService();

// server/services/presenceCoachingEngine.ts
import { randomUUID } from "node:crypto";
import { and as and11, asc as asc5, desc as desc6, eq as eq12 } from "drizzle-orm";
import { z as z11 } from "zod";

// src/data/presenceTeachingModules.ts
var TEACHING_MODULES = [
  {
    id: "t-01",
    pathway: "teaching",
    number: 1,
    title: "Classroom Presence",
    subtitle: "Establishing calm, attentive readiness from the opening minute",
    learningObjectives: [
      "Adopt a balanced standing posture and unhurried opening routine before speaking.",
      "Signal focus and psychological readiness through steady stillness and clear orientation."
    ],
    explanation: "Classroom presence is the observable alignment of posture, spatial orientation, stillness, and attentiveness before and during instruction. Learners decide within the first minute whether the room feels organized and purposeful. Arriving centered\u2014weight evenly distributed, shoulders relaxed, materials ready\u2014anchors attention without raising your voice.",
    demonstrationCue: {
      setting: "Front of seminar room or studio before greeting learners",
      observablePattern: "Step into the teaching zone, pause for two full seconds facing the room, then begin speaking.",
      timingNote: "Hold 2\u20133 seconds of composed stillness before your first sentence.",
      focusPoints: ["Even weight on both feet", "Notes placed calmly within reach", "Open orientation toward the full group"],
      visualMode: "spatial"
    },
    appropriateUse: [
      "Pausing quietly at the front center to gather attention instead of talking over side conversations.",
      "Resetting posture cleanly when transitioning from whiteboard work back to whole-group explanation."
    ],
    inappropriateUse: [
      "Speaking immediately while still unpacking slides, shuffling papers, or turning away toward a screen.",
      "Pacing continuously during key definitions when stillness would clarify importance."
    ],
    practiceActivity: {
      title: "The Quiet Three-Second Entry",
      durationMinutes: 5,
      instructions: "Stand at your teaching mark, place your materials down, take one silent breath, scan the room calmly across three zones, and deliver your opening welcome sentence.",
      observablePrompt: "Notice whether your feet remain still and your first sentence starts at an unhurried pace."
    },
    selfAssessment: [
      "I paused visibly before beginning my first sentence.",
      "My materials were ready so I did not speak while looking down or unpacking.",
      "My shoulders and stance appeared balanced and relaxed during the opening."
    ]
  },
  {
    id: "t-02",
    pathway: "teaching",
    number: 2,
    title: "Trainer Positioning",
    subtitle: "Using room geometry purposefully to support attention and participation",
    learningObjectives: [
      "Match physical position in the room to the instructional mode (explaining, listening, facilitating).",
      "Move deliberately between zones without blocking visuals or leaving corners unaddressed."
    ],
    explanation: 'Where you stand shapes what learners look at and who feels invited to contribute. Remaining fixed behind a lectern creates distance during discussion, while unpredictable wandering distracts from visual explanations. Intentional positioning pairs clear "anchor spots" (for instructions or key ideas) with proximity during group work.',
    demonstrationCue: {
      setting: "Rectangular or semi-circular room with board/screen at front",
      observablePattern: "Use three defined zones: presentation side, central instruction mark, and perimeter circulation path.",
      timingNote: "Change position during transitions, not mid-sentence during complex explanations.",
      focusPoints: ["Stand to the side of the board when pointing", "Avoid blocking sightlines", "Rotate evenly across room halves"],
      visualMode: "spatial"
    },
    appropriateUse: [
      "Stepping out from behind a podium to facilitate an open-floor seminar discussion.",
      "Standing slightly closer to quiet groups while remaining outside their personal comfort zone."
    ],
    inappropriateUse: [
      "Standing directly in front of projected text or diagrams during an explanation.",
      "Addressing only the nearest table while keeping your back turned to the opposite row."
    ],
    practiceActivity: {
      title: "Three-Zone Teaching Map",
      durationMinutes: 8,
      instructions: "Sketch your actual teaching room. Mark Zone A (key instructions), Zone B (visual explanation), and Zone C (facilitated discussion). Rehearse moving calmly between zones only between ideas.",
      observablePrompt: "Confirm you stay stationary while delivering core statements and walk only on transitions."
    },
    selfAssessment: [
      "My position kept all visual slides and board work fully visible.",
      "I paused in one clear anchor spot when delivering key instructions.",
      "All seating zones received balanced proximity over the session."
    ]
  },
  {
    id: "t-03",
    pathway: "teaching",
    number: 3,
    title: "Eye Contact",
    subtitle: "Distributing visual attention across every section of the learning space",
    learningObjectives: [
      "Maintain steady, inclusive gaze distribution across left, center, and right seating zones.",
      "Complete key phrases while looking toward learners rather than slides or notes."
    ],
    explanation: "In teaching, eye contact functions as an instructional feedback loop: it signals inclusion and lets you observe comprehension cues such as note-taking pace or raised hands. Rather than staring intently at a single individual, hold natural, brief gaze connections while moving smoothly across room sectors.",
    demonstrationCue: {
      setting: "Whole-group lecture or interactive workshop",
      observablePattern: "Divide the room into three or four visual zones and complete one thought per zone before shifting smoothly.",
      timingNote: "Brief 2\u20134 second gaze connections per phrase prevent scanning nervously.",
      focusPoints: ["Look up before finishing key sentences", "Include back rows and outer edges", "Limit screen glances to quick checks"],
      visualMode: "interaction"
    },
    appropriateUse: [
      "Glancing toward the back row periodically when asking if an example makes sense.",
      "Turning eyes toward a learner speaking from the side of the room and acknowledging them clearly."
    ],
    inappropriateUse: [
      "Reading entire paragraphs aloud while staring continuously at your laptop or projected slides.",
      "Sweeping your eyes rapidly side to side without resting briefly on any section."
    ],
    practiceActivity: {
      title: "One Phrase, One Zone",
      durationMinutes: 6,
      instructions: "Deliver a two-minute explanation of a familiar concept. Assign each complete sentence to a different room zone (left, center, right, back), lifting your gaze before the final three words of each sentence.",
      observablePrompt: "Check whether you avoided looking at your notes during transition phrases."
    },
    selfAssessment: [
      "I addressed left, center, right, and back zones evenly.",
      "I spoke key conclusions facing learners rather than the board or screen.",
      "My gaze shifts were steady and matched sentence boundaries."
    ]
  },
  {
    id: "t-04",
    pathway: "teaching",
    number: 4,
    title: "Facial Expression",
    subtitle: "Aligning visible expression with clarity, warmth, and subject seriousness",
    learningObjectives: [
      "Match visible facial cues to the instructional tone of the moment (welcoming, analytical, reflective).",
      "Reduce unintended tension cues such as prolonged brow furrowing during routine explanations."
    ],
    explanation: "Facial cues are visible signals that reinforce or contradict verbal messages. An approachable, neutral-to-warm resting expression encourages questions during check-ins, while calm focus fits complex or serious topics. This skill focuses strictly on visible congruence\u2014not inferring learners\u2019 inner emotions or honesty.",
    demonstrationCue: {
      setting: "Greeting learners, checking comprehension, and discussing nuanced topics",
      observablePattern: "Soften brow and open gaze slightly when inviting questions; hold neutral composure when presenting sensitive material.",
      timingNote: "Allow brief natural expressions to mark transitions (curiosity on questions, calm focus on core rules).",
      focusPoints: ["Relaxed jaw during pauses", "Attentive listening nod when learners speak", "Congruent tone on serious topics"],
      visualMode: "interaction"
    },
    appropriateUse: [
      "Offering a calm nod while listening fully to a learner\u2019s tentative answer before responding.",
      "Shifting to a composed, steady expression when introducing academic integrity or safety rules."
    ],
    inappropriateUse: [
      "Smiling broadly while giving critical safety warnings or announcing a serious error.",
      "Holding a tense, closed frown unintentionally while concentrating on a slide or listening to a question."
    ],
    practiceActivity: {
      title: "Tone-Expression Congruence Check",
      durationMinutes: 5,
      instructions: "Practise delivering three contrasting lines: (1) a welcoming opening, (2) a provocative analytical question, and (3) a clear safety/policy guideline. Observe how your brow and posture shift intentionally.",
      observablePrompt: "Check that your expression supports each message rather than defaulting to tension."
    },
    selfAssessment: [
      "My expression appeared approachable when inviting learner questions.",
      "I maintained visible attentiveness while learners were speaking.",
      "My facial tone matched the seriousness of policy or safety points."
    ]
  },
  {
    id: "t-05",
    pathway: "teaching",
    number: 5,
    title: "Explanatory Gestures",
    subtitle: "Making structure, scale, and sequence visible with purposeful hand movement",
    learningObjectives: [
      "Use open, clearly defined gestures to illustrate sequence, contrast, hierarchy, and proportion.",
      "Return hands calmly to a neutral resting zone between explanatory points."
    ],
    explanation: "Explanatory gestures act as live visual annotations in space. When you enumerate steps on your fingers, compare two concepts using left and right space, or indicate upward/downward trends, you help learners map abstract relationships. Unrelated fidgeting or constant waving adds visual noise without meaning.",
    demonstrationCue: {
      setting: "Explaining a process, contrast, timeline, or layered model",
      observablePattern: "Frame gestures cleanly between waist and shoulder height inside the width of your torso.",
      timingNote: "Hold each structural gesture momentarily on the key noun, then relax hands to neutral.",
      focusPoints: ["Consistent left-right spatial mapping", "Visible open palms", "Intentional stillness between points"],
      visualMode: "gesture"
    },
    appropriateUse: [
      'Placing "Option A" on your left side and "Option B" on your right consistently during a comparison.',
      "Counting off three concise steps visibly while giving instructions."
    ],
    inappropriateUse: [
      "Clicking a pen, adjusting cuffs, or gesturing continuously without tying movement to ideas.",
      "Keeping hands hidden in pockets or crossed tightly throughout an active explanation."
    ],
    practiceActivity: {
      title: "Three-Step Spatial Map",
      durationMinutes: 6,
      instructions: "Explain a three-part framework using one consistent gesture per part: step one on the left, step two centered, step three on the right. Return hands to neutral between segments.",
      observablePrompt: "Confirm every movement clarified structure rather than repeating aimlessly."
    },
    selfAssessment: [
      "My gestures reinforced sequence, comparison, or proportion.",
      "I returned my hands to a relaxed resting position between points.",
      "I avoided distracting fidgeting with pens, papers, or devices."
    ]
  },
  {
    id: "t-06",
    pathway: "teaching",
    number: 6,
    title: "Voice and Intonation",
    subtitle: "Using pitch variation, articulation, and volume control to clarify meaning",
    learningObjectives: [
      "Vary pitch, stress, and volume intentionally to highlight definitions, transitions, and examples.",
      "Articulate key technical terms distinctly at a comfortable listening volume."
    ],
    explanation: "A monotone delivery flattens hierarchy so important conclusions sound identical to side remarks. Strategic vocal variation\u2014slight downward cadence on decisive points, lifted curiosity on open questions, clear enunciation of unfamiliar terms\u2014guides learner attention like typographic formatting guides a reader.",
    demonstrationCue: {
      setting: "Explaining a core principle followed by an illustrative example",
      observablePattern: "Emphasize the single key verb or noun in each sentence, then lower energy slightly for supporting details.",
      timingNote: "Deliver unfamiliar terminology slightly slower with clean consonant endings.",
      focusPoints: ["Breath support from low ribs", "Clear downward endings on statements", "Audible back-row volume without shouting"],
      visualMode: "vocal"
    },
    appropriateUse: [
      "Slowing down and articulating syllables cleanly when introducing a new academic term.",
      "Lowering volume slightly after a loud activity to draw quiet focus back to a key insight."
    ],
    inappropriateUse: [
      'Ending declarative facts with rising pitch ("uptalk") so instructions sound uncertain.',
      "Maintaining maximum volume continuously until learners tune out vocal contrast."
    ],
    practiceActivity: {
      title: "Stress & Contrast Drill",
      durationMinutes: 7,
      instructions: "Take one paragraph from a lesson plan. Underline three key terms. Read it aloud twice: first flat, then varying pitch and volume strictly to separate headings, definitions, and examples.",
      observablePrompt: "Listen for crisp endings on key terms and clear vocal distinction between main points and asides."
    },
    selfAssessment: [
      "My volume stayed easily audible to the back of the room without straining.",
      "Key definitions stood out through clear stress and articulation.",
      "Statements ended decisively rather than drifting upward uncertainly."
    ]
  },
  {
    id: "t-07",
    pathway: "teaching",
    number: 7,
    title: "Pauses and Speaking Rhythm",
    subtitle: "Creating cognitive breathing room so learners can process and take notes",
    learningObjectives: [
      "Replace filler words with deliberate, silent pauses at transitions and after complex definitions.",
      "Modulate speaking tempo between brisk framing and slower analytical explanation."
    ],
    explanation: 'Speech without pauses floods working memory. Learners need short silences to decode terminology, jot down key phrases, and formulate questions. A calm 2-second pause before an essential takeaway signals importance far more reliably than saying "this is very important."',
    demonstrationCue: {
      setting: "Delivering dense conceptual steps or posing a question to the group",
      observablePattern: "State idea \u2192 hold 1\u20132 seconds of silence \u2192 check room \u2192 advance to next point.",
      timingNote: "Use at least 3\u20135 seconds of silent wait time after posing an open question.",
      focusPoints: ["Close mouth softly during pauses", 'Avoid filler syllables ("um", "so")', "Slow down on multi-step logic"],
      visualMode: "rhythm"
    },
    appropriateUse: [
      "Pausing silently for 4\u20135 seconds after asking a thoughtful question so multiple learners can think.",
      "Inserting brief micro-pauses between numbered instructions so learners can record steps."
    ],
    inappropriateUse: [
      "Rushing straight into answering your own question after one second of silence.",
      "Filling every transition with repetitive verbal fillers instead of taking a silent breath."
    ],
    practiceActivity: {
      title: "Pause-Marked Script",
      durationMinutes: 6,
      instructions: "Mark four vertical slash lines (/) inside a 90-second explanation: one after the hook, one before the core term, one after a question, and one before the summary. Practise holding a silent breath at each mark.",
      observablePrompt: "Count whether you completed all four pauses cleanly without adding filler words."
    },
    selfAssessment: [
      "I paused silently at major transitions instead of using filler words.",
      "I waited at least three seconds after posing questions before speaking again.",
      "My pace slowed naturally during dense or unfamiliar concepts."
    ]
  },
  {
    id: "t-08",
    pathway: "teaching",
    number: 8,
    title: "Giving Instructions",
    subtitle: "Sequencing concise, actionable directions so tasks start smoothly",
    learningObjectives: [
      "Sequence task instructions in a logical order: goal, steps, grouping, timing, and expected output.",
      "Verify comprehension before learners disperse or begin working."
    ],
    explanation: "Confusing activity starts waste valuable learning time and erode focus. Clear instructions separate *what* to do from *when* to move. Delivering directions first\u2014before handing out worksheets or opening breakout rooms\u2014keeps eyes and attention centered until every step is understood.",
    demonstrationCue: {
      setting: "Transitioning from explanation to individual, pair, or group activity",
      observablePattern: "Follow a 5-part cue: Purpose \u2192 Action Steps \u2192 Grouping \u2192 Time Limit \u2192 Output & Check.",
      timingNote: "Keep live instructions under 60\u201390 seconds; display detailed reference steps on screen or handout.",
      focusPoints: ["Give instructions before distributing materials", "Use numbered verbs", "Confirm one concrete detail with learners"],
      visualMode: "structure"
    },
    appropriateUse: [
      'Asking "How many minutes do we have, and what will each group share?" before starting the timer.',
      "Listing three numbered steps on the board while summarizing them verbally once."
    ],
    inappropriateUse: [
      "Handing out complex sheets and immediately shouting changing instructions over rustling paper.",
      'Ending directions with "Any questions?" instead of checking a specific step.'
    ],
    practiceActivity: {
      title: "Five-Part Instruction Script",
      durationMinutes: 7,
      instructions: "Rewrite instructions for one upcoming classroom task into five short lines: goal, numbered steps, grouping, exact duration, and deliverable. Read it aloud and time yourself.",
      observablePrompt: "Aim for clarity in under 60 seconds with one specific comprehension-check question."
    },
    selfAssessment: [
      "I stated the task goal, steps, grouping, timing, and deliverable clearly.",
      "I held material distribution until core instructions were complete.",
      'I checked understanding using a specific prompt rather than a generic "OK?".'
    ]
  },
  {
    id: "t-09",
    pathway: "teaching",
    number: 9,
    title: "Explaining Difficult Concepts",
    subtitle: "Bridging abstract ideas with concrete anchors and clear chunking",
    learningObjectives: [
      "Break complex concepts into digestible layers moving from familiar examples to formal terminology.",
      "Explicitly signpost what learners should notice and identify common misconceptions."
    ],
    explanation: 'Subject experts often compress steps without noticing ("the curse of knowledge"). Effective explanations unpack hidden links: state the big picture briefly, connect to something concrete, introduce the formal term second, walk through one crisp example, and check where confusion usually arises.',
    demonstrationCue: {
      setting: "Teaching a threshold concept, formula, or abstract theory",
      observablePattern: "Anchor (concrete) \u2192 Name (term) \u2192 Mechanism (step-by-step) \u2192 Non-example (boundary).",
      timingNote: "Pause after each chunk of 2\u20133 minutes for a brief verbal or visual check.",
      focusPoints: ["One new idea per visual step", "State what the concept is NOT", "Use consistent vocabulary"],
      visualMode: "structure"
    },
    appropriateUse: [
      "Showing a simple everyday analogy first, then explicitly pointing out where the analogy stops fitting.",
      "Walking through both a valid example and a subtle misconception side by side."
    ],
    inappropriateUse: [
      "Introducing five new technical terms inside one rapid sentence without defining them.",
      "Relying solely on a dense equation or slide without narrating each variable\u2019s meaning."
    ],
    practiceActivity: {
      title: "The Four-Step Bridge",
      durationMinutes: 10,
      instructions: "Select one concept learners routinely find hard. Write a two-minute verbal explanation using four labeled beats: concrete anchor, formal name, mechanism, and one common misconception.",
      observablePrompt: "Check that every technical term is explained in plain language on first mention."
    },
    selfAssessment: [
      "I connected the concept to a concrete starting example before formal jargon.",
      "I broke the explanation into small, signposted chunks.",
      "I explicitly addressed at least one likely misconception or non-example."
    ]
  },
  {
    id: "t-10",
    pathway: "teaching",
    number: 10,
    title: "Demonstration and Modelling",
    subtitle: "Making expert thinking and procedural decisions visible step by step",
    learningObjectives: [
      'Pair physical or digital demonstration with brief "think-aloud" narration of decisions.',
      "Separate silent clean execution from annotated slow-motion breakdown when needed."
    ],
    explanation: "Showing a finished result rarely teaches learners how to produce it. Modelling makes invisible reasoning audible: explain *why* you choose a step, what mistake you check for, and how you verify quality\u2014without narrating trivial cursor clicks that distract from the logic.",
    demonstrationCue: {
      setting: "Live software walkthrough, lab procedure, worked problem, or writing critique",
      observablePattern: "Model once clearly \u2192 annotate decision points \u2192 invite learners to predict the next step.",
      timingNote: "Pause briefly before critical steps so learners watch the action instead of only typing.",
      focusPoints: ["High visibility of hands/screen", "Think aloud only key decisions", "Check readiness before learners copy"],
      visualMode: "gesture"
    },
    appropriateUse: [
      "Narrating how you check a calculation error aloud during a worked example.",
      'Asking learners "What should I verify before moving to step three?" mid-demonstration.'
    ],
    inappropriateUse: [
      "Completing a complex digital task at full expert speed while learners lose track on step two.",
      "Explaining what you do with your body facing the board while hiding the critical manipulation."
    ],
    practiceActivity: {
      title: "Decision-Point Think-Aloud",
      durationMinutes: 8,
      instructions: "Choose a 2-minute procedure (solving an equation, formatting a chart, or critiquing a paragraph). Rehearse naming the exact criterion behind three key choices as you demonstrate.",
      observablePrompt: "Ensure your narration highlights *why* a step happens, not merely *what* you clicked."
    },
    selfAssessment: [
      "Learners had a clear, unobstructed view of every key step.",
      "I articulated the reasoning behind critical decisions.",
      "My pace allowed learners to follow and predict the sequence."
    ]
  },
  {
    id: "t-11",
    pathway: "teaching",
    number: 11,
    title: "Asking Questions",
    subtitle: "Designing clear, single-focused prompts that invite reasoning",
    learningObjectives: [
      "Ask one focused, open or analytical question at a time rather than stacked double questions.",
      "Sequence questions from accessible entry prompts toward higher-order evaluation."
    ],
    explanation: 'Closed "Does everyone understand?" prompts rarely surface real gaps. Effective questioning invites observable thinking: start with a clear, single question, hold silent wait time, and use gentle follow-ups ("What evidence led you there?") to deepen reasoning across the room.',
    demonstrationCue: {
      setting: "Checking comprehension, seminar discussion, or formative review",
      observablePattern: "Ask once clearly \u2192 pause 3\u20135 seconds \u2192 invite response \u2192 ask one probing follow-up.",
      timingNote: "Resist rephrasing the question immediately during the first 3 seconds of silence.",
      focusPoints: ["Avoid stacked questions", 'Prefer "how" and "why" prompts', "Acknowledge reasoning neutrally"],
      visualMode: "interaction"
    },
    appropriateUse: [
      'Using "Think-Pair-Share" before calling on volunteers for a challenging analytical prompt.',
      'Asking "Which assumption here would fail first in practice?" to move past memorization.'
    ],
    inappropriateUse: [
      "Asking three related questions in one breath so learners cannot tell which one to answer.",
      "Calling only on the first raised hand within one second every time."
    ],
    practiceActivity: {
      title: "Question Ladder Builder",
      durationMinutes: 7,
      instructions: "Draft three escalating questions for one lesson topic: (1) check foundational clarity, (2) apply to a brief scenario, (3) justify a trade-off. Trim each question to one single sentence.",
      observablePrompt: "Verify every question contains only one question mark and no leading hint."
    },
    selfAssessment: [
      "I asked one crisp question at a time instead of stacking prompts.",
      "My questions probed application or reasoning rather than yes/no recall.",
      "I allowed silent processing time before calling on or answering."
    ]
  },
  {
    id: "t-12",
    pathway: "teaching",
    number: 12,
    title: "Managing Classroom Interaction",
    subtitle: "Balancing participation across voices while maintaining shared focus",
    learningObjectives: [
      "Use equitable turn-taking cues to welcome quieter learners alongside frequent contributors.",
      "Bridge individual comments cleanly back to the whole group and learning objective."
    ],
    explanation: "Skilled facilitation ensures a classroom conversation belongs to the whole cohort, not a dialogue between the instructor and two vocal participants. Clear verbal transitions, summarizing key points aloud for everyone, and structured pair discussions keep interaction inclusive and purposeful.",
    demonstrationCue: {
      setting: "Whole-group debrief, seminar, or hybrid discussion",
      observablePattern: "Invite \u2192 listen visibly \u2192 paraphrase concisely for the room \u2192 invite a contrasting view.",
      timingNote: 'Signal closing time clearly ("Two more comments before we synthesize").',
      focusPoints: ["Paraphrase back-row contributions", "Maintain neutral acknowledgment", "Protect time boundaries"],
      visualMode: "interaction"
    },
    appropriateUse: [
      'Saying "Thank you\u2014let\u2019s hear from a table that hasn\u2019t shared yet" with a calm, welcoming tone.',
      "Repeating a soft comment briefly so learners in the opposite corner can follow the reasoning."
    ],
    inappropriateUse: [
      "Allowing one speaker to dominate while the rest of the room disengages.",
      "Turning your back on the class to converse privately with the front row during whole-group time."
    ],
    practiceActivity: {
      title: "Three Inclusive Bridge Phrases",
      durationMinutes: 5,
      instructions: "Prepare three natural facilitator lines: one to invite a quieter voice, one to summarize a long comment concisely, and one to park an off-topic point respectfully.",
      observablePrompt: "Deliver each line with calm tone and steady gaze across the whole room."
    },
    selfAssessment: [
      "I created structured opportunities for multiple voices to contribute.",
      "I summarized or amplified comments so the entire group could follow.",
      "I transitioned discussions smoothly back to the core objective."
    ]
  },
  {
    id: "t-13",
    pathway: "teaching",
    number: 13,
    title: "Storytelling in Teaching",
    subtitle: "Using concise, accurate narratives to anchor abstract concepts in memory",
    learningObjectives: [
      "Structure short teaching stories with a clear context, tension/problem, decision, and conceptual link.",
      "Keep examples disciplined and directly tied to the learning outcome."
    ],
    explanation: "A well-placed 90-second case story gives learners a memorable mental frame for abstract principles. Unlike casual anecdotes, instructional storytelling ends by explicitly connecting back to the exact concept, decision rule, or misconception under study.",
    demonstrationCue: {
      setting: "Opening a module or illustrating the real-world consequence of a theory",
      observablePattern: "Context \u2192 Turning Point \u2192 Action/Outcome \u2192 Explicit Lesson Link.",
      timingNote: "Target 60\u2013120 seconds so narrative illuminates content without crowding practice time.",
      focusPoints: ["Concrete sensory detail", "Clear vocal pace shift", "Explicit conceptual takeaway line"],
      visualMode: "rhythm"
    },
    appropriateUse: [
      "Sharing a brief real-world failure case to show why a verification checklist matters.",
      "Asking learners what they would decide right before revealing the turning point."
    ],
    inappropriateUse: [
      "Telling meandering personal digressions that lack any stated link to the lesson objectives.",
      "Using stories that reveal identifiable sensitive learner or client details without consent."
    ],
    practiceActivity: {
      title: "90-Second Case Arc",
      durationMinutes: 8,
      instructions: "Draft one brief teaching vignette in four sentences: setting, core complication, turning choice, and explicit link to your lesson concept. Read it aloud with a brief pause before the takeaway sentence.",
      observablePrompt: "Confirm the story stays under two minutes and ends with a clear concept tie-in."
    },
    selfAssessment: [
      "My narrative moved cleanly through context, tension, and explicit concept link.",
      "I maintained realistic timing without drifting off-topic.",
      "All examples respected privacy and instructional relevance."
    ]
  },
  {
    id: "t-14",
    pathway: "teaching",
    number: 14,
    title: "Handling Classroom Situations",
    subtitle: "Responding calmly and constructively to disruptions, errors, or uncertainty",
    learningObjectives: [
      "Use calm posture, steady lower vocal register, and clear boundaries during unexpected moments.",
      "Address mistakes, off-task noise, or unanswered questions transparently without defensiveness."
    ],
    explanation: "Every educator encounters projector failures, side chatter, tense disagreements, or questions outside immediate recall. Composed delivery focuses on de-escalating with visible steadiness: pause, name the needed next step simply, preserve dignity for everyone involved, and resume momentum.",
    demonstrationCue: {
      setting: "Managing side chatter, technical interruption, or unexpected disagreement",
      observablePattern: "Stop briefly \u2192 hold calm gaze \u2192 state one neutral request or pivot \u2192 continue immediately.",
      timingNote: "Allow 1\u20132 silent beats before responding so your first words are measured, not reactive.",
      focusPoints: ["Steady lower pitch", "Brief neutral phrasing", "Preserve learner dignity in public"],
      visualMode: "spatial"
    },
    appropriateUse: [
      'Saying calmly "Let\u2019s pause the sidebar so everyone can hear this step\u2014thank you" and resuming smoothly.',
      'Acknowledging an unknown question honestly: "I want to verify that accurately; I\u2019ll share the reference before next session."'
    ],
    inappropriateUse: [
      "Raising volume aggressively or using sarcasm to single out a distracted learner publicly.",
      "Improvising speculative facts when you do not know the answer instead of verifying."
    ],
    practiceActivity: {
      title: "Calm Pivot Rehearsal",
      durationMinutes: 6,
      instructions: "Practise a one-sentence calm response for three realistic moments: (1) slides freeze mid-lecture, (2) two learners talk loudly during instructions, and (3) a student challenges a claim with strong tone.",
      observablePrompt: "Check that each response uses a neutral tone, slow pace, and clear next step."
    },
    selfAssessment: [
      "I paused briefly before replying to an unexpected situation.",
      "My tone stayed steady, respectful, and free of sarcasm or defensiveness.",
      "I redirected attention smoothly back to the learning goal."
    ]
  }
];

// src/data/presencePublicSpeakingModules.ts
var PUBLIC_SPEAKING_MODULES = [
  {
    id: "p-01",
    pathway: "public-speaking",
    number: 1,
    title: "Speech Structure",
    subtitle: "Organizing talks into memorable, listener-friendly sequences",
    learningObjectives: [
      "Build talks around a clear opening thesis, logically sequenced core points, and memorable closing.",
      "Use explicit verbal signposts so listeners can track progress effortlessly."
    ],
    explanation: "Listeners cannot rewind a live talk the way readers re-scan a page. Strong speech structure reduces cognitive strain: state why the topic matters quickly, organize substance into two to four distinct pillars, signal every transition aloud, and close by restating the central takeaway.",
    demonstrationCue: {
      setting: "Keynote, academic briefing, or formal address",
      observablePattern: "Hook \u2192 Central Thesis \u2192 3 Signposted Pillars \u2192 Synthesis & Call to Action.",
      timingNote: "Aim to state your core message clearly within the opening 60 seconds.",
      focusPoints: ["One-sentence central thesis", "Audible transition phrases", "Distinct closing recap"],
      visualMode: "structure"
    },
    appropriateUse: [
      'Previewing the road map briefly: "We will look at two challenges and one tested approach."',
      "Echoing a key phrase from the opening inside your final concluding line."
    ],
    inappropriateUse: [
      "Opening with five minutes of apology or administrative housekeeping before the core message.",
      'Ending abruptly with "So\u2026 yeah, that\u2019s pretty much all my slides."'
    ],
    practiceActivity: {
      title: "One-Minute Skeleton",
      durationMinutes: 6,
      instructions: "Map a talk onto four index lines: Opening Hook, Core Thesis, Three Pillar Titles, and Closing Line. Deliver only that skeleton aloud cleanly in under 60 seconds.",
      observablePrompt: "Check whether a listener could repeat your central thesis after hearing those 60 seconds."
    },
    selfAssessment: [
      "My central thesis was clearly stated within the opening minute.",
      "Transitions between core sections were audibly signposted.",
      "My ending delivered a deliberate takeaway rather than trailing off."
    ]
  },
  {
    id: "p-02",
    pathway: "public-speaking",
    number: 2,
    title: "Speaker Confidence",
    subtitle: "Projecting grounded composure through observable posture and pacing",
    learningObjectives: [
      "Demonstrate physical steadiness and deliberate pacing during opening moments.",
      "Eliminate self-undermining verbal habits such as hurried apologies or minimizing disclaimers."
    ],
    explanation: "Audiences observe behaviour, not inner self-talk. Grounded speaker presence comes from controllable physical anchors: arriving calmly at the lectern, planting feet evenly, breathing deeply before speaking, and using plain, direct phrasing instead of apologetic caveats.",
    demonstrationCue: {
      setting: "Approaching the lectern or turning on camera before a presentation",
      observablePattern: "Walk deliberately \u2192 plant feet \u2192 pause briefly facing audience \u2192 open cleanly.",
      timingNote: "Use a steady, slightly slower pace for the first 30 seconds.",
      focusPoints: ["Still grounded stance", "Direct opening phrasing", "Controlled exhale before speaking"],
      visualMode: "spatial"
    },
    appropriateUse: [
      'Replacing "Sorry I\u2019m nervous" with a calm opening question or crisp fact.',
      "Taking a quiet pause to reset if you momentarily lose your place."
    ],
    inappropriateUse: [
      "Rocking back and forth, shifting weight rapidly, or starting speaking while walking in.",
      "Minimizing your expertise before presenting well-researched work."
    ],
    practiceActivity: {
      title: "Grounded Opening Rehearsal",
      durationMinutes: 5,
      instructions: "Record or rehearse only your walk-up and first three sentences. Repeat twice, focusing on keeping feet planted, shoulders level, and zero apologetic disclaimers.",
      observablePrompt: "Verify your opening sentence is complete, direct, and slightly slower than casual chat."
    },
    selfAssessment: [
      "I planted my stance cleanly before delivering my first word.",
      "I avoided unnecessary apologies or self-diminishing caveats.",
      "My opening pace felt steady and unhurried."
    ]
  },
  {
    id: "p-03",
    pathway: "public-speaking",
    number: 3,
    title: "Effective Body Language",
    subtitle: "Aligning posture, orientation, and stillness with audience clarity",
    learningObjectives: [
      "Maintain an open, balanced posture facing the audience across speaking turns.",
      "Notice and reduce repetitive self-soothing movements such as pacing or cuff-pulling."
    ],
    explanation: "Effective body language supports communication by removing distractions\u2014not by claiming to broadcast secret personality traits or emotions. Open shoulders, grounded balance, and purposeful orientation keep attention on your message and make transitions visually clear.",
    demonstrationCue: {
      setting: "Standing on stage, in a boardroom, or seated at a panel table",
      observablePattern: "Face audience with relaxed spine; rotate torso slightly when referencing slides or co-panelists.",
      timingNote: "Hold stillness for key statements; reserve movement for major structural transitions.",
      focusPoints: ["Open shoulders, uncrossed arms", "Even balance on feet", "Purposeful turns toward audience"],
      visualMode: "spatial"
    },
    appropriateUse: [
      "Turning your torso cleanly toward a co-speaker while they respond on a panel.",
      "Standing calmly beside a lectern during a high-stakes conclusion."
    ],
    inappropriateUse: [
      "Pacing aimlessly back and forth in a narrow groove regardless of content.",
      "Locking your arms rigidly in one frozen position or gripping the lectern edges tightly."
    ],
    practiceActivity: {
      title: "Stillness vs. Transition Check",
      durationMinutes: 6,
      instructions: "Deliver two core points aloud: stand completely still on Point 1, take two deliberate steps to a fresh spot during the transition sentence, and stop cleanly for Point 2.",
      observablePrompt: "Notice how moving strictly between thoughts feels clearer than wandering continuously."
    },
    selfAssessment: [
      "My posture remained open and balanced rather than rigidly tense or closed.",
      "I stayed grounded during core claims instead of pacing continuously.",
      "My torso stayed oriented toward the audience for key statements."
    ]
  },
  {
    id: "p-04",
    pathway: "public-speaking",
    number: 4,
    title: "Persuasive Gestures",
    subtitle: "Reinforcing contrast, emphasis, and commitment with deliberate motion",
    learningObjectives: [
      "Use clean, well-scaled gestures matched to room size (compact on video, wider on stage).",
      "Synchronize gesture peaks precisely with stressed words rather than after the phrase."
    ],
    explanation: "Persuasive gestures add clear visual punctuation to arguments. An open palm invites consideration; contrasting left/right positions highlight trade-offs; a measured downward hand mark emphasizes a core commitment. Gesture scale should always fit the distance to your audience.",
    demonstrationCue: {
      setting: "Pitching a proposal, keynote argument, or persuasive briefing",
      observablePattern: "Prepare movement on the phrase lead-in \u2192 hit clear mark on key word \u2192 release cleanly.",
      timingNote: "Match gesture radius to venue: chest-width on camera, shoulder-plus in large halls.",
      focusPoints: ["Open non-threatening palms", "No repetitive chopping", "Clean return to neutral"],
      visualMode: "gesture"
    },
    appropriateUse: [
      'Separating "status quo" and "proposed change" cleanly in opposing visual spaces.',
      "Scaling gestures gently within the camera frame during a virtual briefing."
    ],
    inappropriateUse: [
      "Pointing directly at audience members repeatedly in a confrontational rhythm.",
      "Repeating the identical hand chop on every single clause regardless of emphasis."
    ],
    practiceActivity: {
      title: "Contrast & Emphasis Trio",
      durationMinutes: 5,
      instructions: 'Pick one persuasive claim with a contrast ("Not X, but Y"). Rehearse placing X gently on one side, Y on the other, and releasing both hands cleanly as you pause.',
      observablePrompt: "Verify gestures peak *with* the key nouns rather than repeating mechanically."
    },
    selfAssessment: [
      "My gesture size matched the physical hall or camera framing.",
      "Key contrasts or commitments aligned naturally with purposeful hand placement.",
      "I avoided repetitive chopping or pointing toward the audience."
    ]
  },
  {
    id: "p-05",
    pathway: "public-speaking",
    number: 5,
    title: "Audience Engagement",
    subtitle: "Turning passive listening into active mental and verbal participation",
    learningObjectives: [
      "Integrate purposeful audience checkpoints such as rhetorical prompts, polls, or show-of-hands.",
      "Tailor opening relevance directly to the audience\u2019s context and priorities."
    ],
    explanation: "Engagement does not require theatrical gimmicks. Audiences stay attentive when they recognize their own stakes early and are invited to think actively every few minutes\u2014through a sharp question, a brief reflection pause, a live poll, or a relatable scenario.",
    demonstrationCue: {
      setting: "Live conference hall, executive workshop, or online webinar",
      observablePattern: "Relevance hook \u2192 brief active prompt every 5\u20137 minutes \u2192 synthesize what the room signalled.",
      timingNote: "Give audiences 3 seconds to raise hands or type before interpreting the response.",
      focusPoints: ['Audience-first framing ("You")', "Low-friction prompts", "Acknowledge visible responses"],
      visualMode: "interaction"
    },
    appropriateUse: [
      "Asking a quick show-of-hands poll at minute two to calibrate your examples.",
      "Inviting listeners to think silently of one recent example before revealing your framework."
    ],
    inappropriateUse: [
      "Forcing awkward role-plays or shouting hype slogans that feel disconnected from audience goals.",
      "Ignoring chat responses or raised hands after explicitly inviting them."
    ],
    practiceActivity: {
      title: "Two-Minute Engagement Redesign",
      durationMinutes: 6,
      instructions: "Rewrite the opening two minutes of a presentation so it names one concrete challenge facing the audience and includes one effortless reflection or poll question.",
      observablePrompt: "Check that your prompt connects directly to your main message."
    },
    selfAssessment: [
      "My opening clearly addressed why the topic matters to this specific audience.",
      "I included meaningful low-friction checkpoints rather than lecturing uninterrupted.",
      "I visibly acknowledged audience responses when invited."
    ]
  },
  {
    id: "p-06",
    pathway: "public-speaking",
    number: 6,
    title: "Voice Projection",
    subtitle: "Reaching the room cleanly with resonant breath support and clarity",
    learningObjectives: [
      "Use steady diaphragmatic breath support so sound carries effortlessly without throat strain.",
      "Check microphone placement and room acoustics before presenting."
    ],
    explanation: "Projection is controlled resonance and articulation, not shouting. When you support speech with calm lower-rib breathing and clean consonant endings, your voice stays clear, audible, and sustainable across an entire keynote or full-day event.",
    demonstrationCue: {
      setting: "Large hall with or without microphone, or open briefing room",
      observablePattern: "Stand tall without locking knees \u2192 inhale quietly \u2192 direct sound calmly toward the back third.",
      timingNote: "Do a brief acoustic or mic check prior to audience arrival when possible.",
      focusPoints: ["Uncompressed neck/jaw", "Crisp final consonants", "Consistent mic distance"],
      visualMode: "vocal"
    },
    appropriateUse: [
      "Testing a handheld or lapel mic position before your talk to avoid volume spikes when turning your head.",
      "Projecting effortlessly to the back row of an unamplified room by slowing slightly and articulating clearly."
    ],
    inappropriateUse: [
      "Swinging a handheld microphone away from your mouth mid-sentence.",
      "Forcing loud volume from a tight throat instead of breathing low and opening articulation."
    ],
    practiceActivity: {
      title: "Back-Row Articulation Test",
      durationMinutes: 5,
      instructions: "Stand at least three meters from a wall or empty chair row. Speak three crisp sentences aimed at that distance without shouting\u2014focus purely on breath support and clear word endings.",
      observablePrompt: "Notice whether your throat remains relaxed while clarity improves."
    },
    selfAssessment: [
      "I maintained steady breath support without rushing or raising pitch from strain.",
      "Final syllables and technical words stayed crisp and audible.",
      "My microphone distance or room projection stayed consistent throughout."
    ]
  },
  {
    id: "p-07",
    pathway: "public-speaking",
    number: 7,
    title: "Storytelling",
    subtitle: "Crafting focused narratives that illuminate evidence and inspire action",
    learningObjectives: [
      "Structure persuasive stories around a relatable protagonist, obstacle, shift, and insight.",
      "Balance narrative vividness with factual accuracy and concise runtime."
    ],
    explanation: "Data informs analysis; stories make stakes memorable. Effective public-speaking stories stay disciplined: drop listeners straight into a concrete moment, let the tension breathe with a short pause, show the turning decision, and link cleanly to the broader argument.",
    demonstrationCue: {
      setting: "Opening keynote hook, pitch proof point, or closing inspiration",
      observablePattern: "Moment in time \u2192 Challenge \u2192 Turning Decision \u2192 Universal Takeaway.",
      timingNote: "Pause softly right after the turning line to let the insight land.",
      focusPoints: ["Drop unnecessary backstory", "Present concrete details", "Bridge explicitly to your thesis"],
      visualMode: "rhythm"
    },
    appropriateUse: [
      "Opening a conference talk with a sharp 75-second field incident before introducing research findings.",
      "Pairing one human example directly alongside a key aggregate statistic."
    ],
    inappropriateUse: [
      "Stretching a minor anecdote past four minutes until the audience loses sight of the talk\u2019s thesis.",
      "Dramatizing or inventing details that misrepresent factual outcomes."
    ],
    practiceActivity: {
      title: "Cut Half the Backstory",
      durationMinutes: 8,
      instructions: "Write a short story you might use in a talk. Delete the first two setup sentences and open directly on the moment of tension. Time your spoken delivery to stay under 90 seconds.",
      observablePrompt: "Verify your final sentence ties straight back to your core persuasive claim."
    },
    selfAssessment: [
      "The story entered the action quickly without excess preamble.",
      "Vocal pace and pauses underscored the turning point cleanly.",
      "The ending connected explicitly to my talk\u2019s main message."
    ]
  },
  {
    id: "p-08",
    pathway: "public-speaking",
    number: 8,
    title: "Conference Presentations",
    subtitle: "Translating rigorous work into clear, timed visual briefings",
    learningObjectives: [
      "Keep slide visuals uncluttered so spoken delivery carries the narrative.",
      "Respect strict conference time limits with planned checkpoint markers."
    ],
    explanation: "Conference audiences absorb dozens of talks in a day. The strongest presenters treat slides as visual anchors\u2014one clear takeaway headline and a clean graphic per slide\u2014while delivering tight spoken narration anchored by exact minute markers.",
    demonstrationCue: {
      setting: "Academic symposium, industry summit, or panel talk",
      observablePattern: "Time-budgeted deck: Context (15%) \u2192 Core Method/Work (30%) \u2192 Findings (40%) \u2192 Implications (15%).",
      timingNote: 'Prepare one "cut slide" strategy if the moderator shortens your slot unexpectedly.',
      focusPoints: ["Minimal text per slide", "Explicit chart read-through", "Calm adherence to time signals"],
      visualMode: "structure"
    },
    appropriateUse: [
      "Naming the axes and key trend directly when showing a complex research chart.",
      "Reserving time gracefully for moderator Q&A rather than rushing 12 slides at the buzzer."
    ],
    inappropriateUse: [
      "Reading dense paragraphs word-for-word off text-heavy slides.",
      'Overrunning the moderator\u2019s "1 minute remaining" signal by continuing into new sections.'
    ],
    practiceActivity: {
      title: "Checkpoint Time Map",
      durationMinutes: 7,
      instructions: "Divide a 10-minute presentation into three time checkpoints (Minute 2, Minute 6, Minute 8.5). Identify one optional detail you can trim instantly if running 60 seconds behind.",
      observablePrompt: "Practise narrating one complex chart in two concise sentences without reading labels verbatim."
    },
    selfAssessment: [
      "My slides served as visual anchors rather than full reading scripts.",
      "I narrated charts clearly before stating conclusions.",
      "I built realistic time checkpoints and honoured the session boundary."
    ]
  },
  {
    id: "p-09",
    pathway: "public-speaking",
    number: 9,
    title: "Business Pitches",
    subtitle: "Communicating problem, value, proof, and ask with crisp precision",
    learningObjectives: [
      "Frame a clear problem-solution-evidence-ask arc tailored to decision-makers.",
      "Differentiate headline value from detailed backup information reserved for Q&A."
    ],
    explanation: "Decision-makers listen for relevance, credibility, and a concrete next step. Strong pitches avoid hype adjectives and instead deliver plain specifics: what problem costs time or value, how your solution works, credible early proof, and exactly what you are asking for today.",
    demonstrationCue: {
      setting: "Executive committee, investor meeting, or client proposal",
      observablePattern: "Problem \u2192 Solution \u2192 Evidence/Traction \u2192 Feasibility \u2192 Specific Next Step.",
      timingNote: "Lead with the core outcome before explaining technical mechanics.",
      focusPoints: ["Plain concrete nouns", "No exaggerated claims", "Single unmistakable ask"],
      visualMode: "structure"
    },
    appropriateUse: [
      "Quantifying a verified baseline metric honestly and distinguishing projections from actuals.",
      "Ending with one concrete, time-bound decision request."
    ],
    inappropriateUse: [
      "Burying the value proposition under jargon or a ten-minute company history.",
      "Presenting unrealistic claims without transparent assumptions or risks."
    ],
    practiceActivity: {
      title: "90-Second Executive Pitch",
      durationMinutes: 8,
      instructions: "Deliver a concise pitch strictly in five sentences: (1) Problem, (2) Who experiences it, (3) Your approach, (4) Current proof/basis, (5) Concrete ask.",
      observablePrompt: "Check that every adjective could be backed by verifiable evidence if challenged."
    },
    selfAssessment: [
      "The problem and audience stakes were unmistakable in the first 20 seconds.",
      "Evidence and assumptions were stated plainly without exaggeration.",
      "My closing request was specific and actionable."
    ]
  },
  {
    id: "p-10",
    pathway: "public-speaking",
    number: 10,
    title: "Negotiation",
    subtitle: "Using measured tone, active listening, and silence constructively",
    learningObjectives: [
      "Communicate priorities and boundaries calmly using clear, non-reactive phrasing.",
      "Use brief post-proposal silence to invite thoughtful response instead of over-explaining."
    ],
    explanation: "Persuasive negotiation depends on visible steadiness and disciplined listening. Paraphrasing the other party\u2019s constraints before stating your proposal signals clarity and builds workable ground; leaving brief silence after stating terms prevents anxious self-concession.",
    demonstrationCue: {
      setting: "Contract discussion, budget approval, or collaborative partnership meeting",
      observablePattern: "Listen fully \u2192 summarize their priority accurately \u2192 state clear proposal \u2192 pause silently.",
      timingNote: "Hold 3\u20134 seconds of calm silence after naming a key term or trade-off.",
      focusPoints: ["Even unhurried vocal tempo", 'Objective "we / options" phrasing', "Pause after key proposals"],
      visualMode: "rhythm"
    },
    appropriateUse: [
      'Confirming understanding aloud: "If I heard you right, timeline certainty matters most to your team."',
      "Offering two structured options tied to explicit trade-offs rather than one rigid ultimatum."
    ],
    inappropriateUse: [
      "Speaking rapidly to fill silence right after putting forward your proposal.",
      "Interrupting or reacting sharply with defensiveness when another constraint is raised."
    ],
    practiceActivity: {
      title: "State & Hold Exercise",
      durationMinutes: 6,
      instructions: 'Practise stating one clear boundary or proposal sentence aloud ("Given the scope, delivery requires six weeks at this quality standard"), then hold complete silence for five full seconds.',
      observablePrompt: "Avoid softening the sentence with nervous filler right afterward."
    },
    selfAssessment: [
      "I restated the other party\u2019s key priority accurately before proposing.",
      "My tone stayed steady and collaborative when discussing trade-offs.",
      "I paused calmly after presenting key proposals instead of over-talking."
    ]
  },
  {
    id: "p-11",
    pathway: "public-speaking",
    number: 11,
    title: "Handling Objections",
    subtitle: "Acknowledging concerns calmly and responding with evidence and options",
    learningObjectives: [
      "Apply a calm Acknowledge \u2192 Clarify \u2192 Address \u2192 Confirm sequence when hearing objections.",
      "Separate factual misconceptions from legitimate priority or risk concerns."
    ],
    explanation: "Objections often carry useful diagnostic information about risk, timing, or scope. Dismissing them prematurely triggers resistance; walking through a composed four-step response turns friction into constructive problem-solving.",
    demonstrationCue: {
      setting: "Board review, client meeting, or stakeholder consultation",
      observablePattern: "Pause \u2192 Acknowledge concern plainly \u2192 Clarify root issue \u2192 Respond factually \u2192 Check alignment.",
      timingNote: "Avoid interrupting even if you recognize the objection halfway through.",
      focusPoints: ["Steady listening posture", "No defensive rebuttal tone", "Direct answer with clear scope"],
      visualMode: "interaction"
    },
    appropriateUse: [
      'Asking "Is the main concern upfront cost or ongoing maintenance time?" before answering.',
      "Thanking the speaker neutrally for flagging a legitimate operational constraint."
    ],
    inappropriateUse: [
      'Jumping straight into "Actually, you\u2019re mistaken\u2026" before finishing listening.',
      "Dodging the concern entirely with generic optimism."
    ],
    practiceActivity: {
      title: "Four-Step Objection Drill",
      durationMinutes: 7,
      instructions: "Pick one real objection you face often. Draft and speak one short line for each step: Acknowledge, Clarify, Address with fact, Confirm next step.",
      observablePrompt: "Check that your voice remains calm and matter-of-fact on every line."
    },
    selfAssessment: [
      "I allowed the speaker to finish fully before answering.",
      "I clarified the specific underlying concern before giving a solution.",
      "My answer stayed factual, calm, and respectful."
    ]
  },
  {
    id: "p-12",
    pathway: "public-speaking",
    number: 12,
    title: "Answering Difficult Questions",
    subtitle: "Responding concisely under pressure with composure and intellectual honesty",
    learningObjectives: [
      "Use a brief framing pause and lead with a direct answer before adding supporting detail.",
      "Handle hostile, loaded, or unknown questions transparently without rambling."
    ],
    explanation: "Live Q&A reveals poise clearly. When faced with a tough question, pause for two seconds, optionally paraphrase it briefly for the room, deliver your clearest direct answer first, give one supporting reason, and stop cleanly\u2014no defensive circling.",
    demonstrationCue: {
      setting: "Open conference Q&A, thesis defense, or press briefing",
      observablePattern: "Pause \u2192 Reframe neutrally (if needed) \u2192 Direct Answer \u2192 1 Proof Point \u2192 Stop.",
      timingNote: "Target 30\u201360 seconds per answer so Q&A remains crisp and fair.",
      focusPoints: ["Orient answers to the full room", "Neutral reframe of loaded wording", 'Honest "I will verify" option'],
      visualMode: "interaction"
    },
    appropriateUse: [
      "Bridging from a loaded premise back to the verifiable evidence cleanly.",
      "Stating honestly what falls outside current data rather than guessing."
    ],
    inappropriateUse: [
      'Talking for four meandering minutes to avoid stating a direct "yes," "no," or "not yet."',
      "Addressing only the questioner in a tense stare while ignoring the rest of the room."
    ],
    practiceActivity: {
      title: "The 45-Second Direct Answer",
      durationMinutes: 6,
      instructions: "Write down the hardest question an audience could ask about your work. Practise pausing two silent seconds, stating the direct answer in sentence one, supporting it in two sentences, and stopping cleanly.",
      observablePrompt: "Notice whether your final sentence lands firmly with downward intonation."
    },
    selfAssessment: [
      "I paused briefly to compose my response before speaking.",
      "I gave a clear direct answer early instead of burying it.",
      "I addressed the whole room calmly and closed concisely."
    ]
  },
  {
    id: "p-13",
    pathway: "public-speaking",
    number: 13,
    title: "Managing Stage Anxiety",
    subtitle: "Using controllable physical and preparation routines to steady delivery",
    learningObjectives: [
      "Apply practical pre-talk grounding routines (breathing cadence, opening rehearsal, physical reset).",
      "Maintain steady observable pacing even when experiencing heightened adrenaline."
    ],
    explanation: "Elevated adrenaline before high-stakes speaking is ordinary\u2014it accelerates heart rate and speaking tempo. Because you cannot switch adrenaline off by willpower, reliable speakers lean on observable physical regulators: slower exhalations, deliberate stance, and thoroughly rehearsed opening lines.",
    demonstrationCue: {
      setting: "Final 5 minutes backstage or immediately before starting a talk",
      observablePattern: "Box or extended exhale (4 sec in / 6 sec out) \u2192 relax shoulders \u2192 rehearse opening line silently.",
      timingNote: "Deliberately cut your opening speaking speed by ~15% for the first minute.",
      focusPoints: ["Long steady exhales", "Grounded feet before speaking", "Over-learned opening 30 seconds"],
      visualMode: "rhythm"
    },
    appropriateUse: [
      "Taking a sip of room-temperature water and a calm silent pause before beginning.",
      "Focusing outward on what the audience needs to understand rather than self-monitoring perfection."
    ],
    inappropriateUse: [
      "Reading an entire script frantically word-for-word backstage right up until walking on.",
      "Rushing straight into your slides while short of breath."
    ],
    practiceActivity: {
      title: "Pre-Talk Reset Routine",
      durationMinutes: 5,
      instructions: "Run three cycles of slow extended exhalations (inhale 4 seconds, exhale 6 seconds), drop your shoulders, plant your feet, and speak your opening 20 seconds at a deliberately calm pace.",
      observablePrompt: "Track whether your breath remained steady through the entire opening sentence."
    },
    selfAssessment: [
      "I used a physical breathing and stance reset before beginning.",
      "My opening 30 seconds were thoroughly rehearsed so I could start calmly.",
      "I regulated speaking speed consciously rather than accelerating."
    ]
  },
  {
    id: "p-14",
    pathway: "public-speaking",
    number: 14,
    title: "Professional Communication",
    subtitle: "Adapting tone, structure, and respect across multicultural and formal contexts",
    learningObjectives: [
      "Match formality, directness, terminology, and pacing to audience culture and purpose.",
      "Communicate clearly and concisely across live rooms, panels, and remote video meetings."
    ],
    explanation: "Professional credibility grows from consistent clarity and contextual respect: honoring time limits, choosing inclusive language free of insider exclusions, adapting pace for multilingual audiences, and pairing spoken messages with clean written follow-ups.",
    demonstrationCue: {
      setting: "Cross-functional meetings, international panels, or remote executive calls",
      observablePattern: "State purpose early \u2192 define acronyms on first use \u2192 verify shared next steps at close.",
      timingNote: "End meetings 2 minutes early when possible to confirm owners and deadlines.",
      focusPoints: ["Plain global vocabulary", "Respect shared speaking turns", "Clear camera framing remotely"],
      visualMode: "vocal"
    },
    appropriateUse: [
      "Defining discipline-specific acronyms briefly when speaking to interdisciplinary audiences.",
      "Framing your webcam cleanly at eye level with uncluttered lighting during remote calls."
    ],
    inappropriateUse: [
      "Relying heavily on untranslatable idioms or rapid slang with multilingual audiences.",
      "Monopolizing a panel slot or cutting off colleagues mid-sentence."
    ],
    practiceActivity: {
      title: "Audience-Adaptation Pass",
      durationMinutes: 6,
      instructions: "Take one technical briefing summary. Remove all unexplained acronyms and idioms, then add a single closing sentence naming who does what next and by when.",
      observablePrompt: "Check that the message reads clearly for an international colleague hearing it once."
    },
    selfAssessment: [
      "I avoided unexplained jargon or idioms that could exclude parts of the audience.",
      "I honoured time boundaries and shared speaking space respectfully.",
      "My closing summarized concrete next steps clearly."
    ]
  }
];
var ALL_PRESENCE_MODULES = {
  teaching: TEACHING_MODULES,
  "public-speaking": PUBLIC_SPEAKING_MODULES
};

// server/services/presenceCoachingEngine.ts
init_client();
init_errors();
var COACHING_CYCLE = [
  "learn",
  "observe",
  "practise",
  "feedback",
  "improve"
];
var PATHWAY_METADATA = {
  teaching: {
    id: "teaching",
    code: "Pathway A",
    name: "Teaching & Pedagogical Delivery",
    focus: "Classroom presence, trainer positioning, eye contact, facial expression, explanatory gestures, voice and intonation, rhythm and pauses, instructions, explanation and demonstration, questioning techniques, interaction, and storytelling in teaching."
  },
  "public-speaking": {
    id: "public-speaking",
    code: "Pathway B",
    name: "Public Speaking & Persuasive Communication",
    focus: "Speech structure, speaker confidence, persuasive communication, gestures and body language, audience engagement, voice projection, storytelling, conferences, business pitches, negotiation, handling objections, difficult questions, and stage anxiety."
  }
};
var CATALOG_MAP = /* @__PURE__ */ new Map();
for (const mod of [...ALL_PRESENCE_MODULES.teaching, ...ALL_PRESENCE_MODULES["public-speaking"]]) {
  CATALOG_MAP.set(mod.id, mod);
}
var seedPromise = null;
var seededUuidByKey = /* @__PURE__ */ new Map();
var seededKeyByUuid = /* @__PURE__ */ new Map();
function buildReflectionQuestions(mod) {
  const firstObj = mod.learningObjectives[0] ?? mod.title;
  return [
    `During "${mod.practiceActivity.title}", which specific observable behaviour did you execute consistently?`,
    `Reflecting on "${mod.practiceActivity.observablePrompt}", where did you notice a gap between your intention and what a listener could actually observe?`,
    `Which single measurable adjustment will you test in your next repetition to strengthen: ${firstObj.toLowerCase()}?`
  ];
}
function enrichModule(mod, uuid2) {
  return {
    id: uuid2,
    moduleKey: mod.id,
    pathway: mod.pathway,
    sequenceOrder: mod.number,
    title: mod.title,
    subtitle: mod.subtitle,
    learningObjectives: mod.learningObjectives,
    explanation: mod.explanation,
    practicalExamples: {
      appropriateUse: mod.appropriateUse,
      inappropriateUse: mod.inappropriateUse,
      demonstrationCue: mod.demonstrationCue
    },
    practiceExercise: mod.practiceActivity,
    reflectionQuestions: buildReflectionQuestions(mod),
    selfAssessment: mod.selfAssessment,
    coachingCycle: [...COACHING_CYCLE]
  };
}
async function ensurePresenceModulesSeeded() {
  if (seededUuidByKey.size >= CATALOG_MAP.size) return;
  if (!seedPromise) {
    seedPromise = (async () => {
      try {
        const all = [...ALL_PRESENCE_MODULES.teaching, ...ALL_PRESENCE_MODULES["public-speaking"]];
        for (const mod of all) {
          await db.insert(schema_exports.presenceModules).values({
            moduleKey: mod.id,
            pathway: mod.pathway,
            title: mod.title,
            description: mod.subtitle,
            learningObjectives: mod.learningObjectives,
            sequenceOrder: mod.number
          }).onConflictDoUpdate({
            target: schema_exports.presenceModules.moduleKey,
            set: {
              pathway: mod.pathway,
              title: mod.title,
              description: mod.subtitle,
              learningObjectives: mod.learningObjectives,
              sequenceOrder: mod.number,
              updatedAt: /* @__PURE__ */ new Date()
            }
          });
        }
        const rows = await db.select({ id: schema_exports.presenceModules.id, moduleKey: schema_exports.presenceModules.moduleKey }).from(schema_exports.presenceModules);
        const nextByKey = /* @__PURE__ */ new Map();
        const nextByUuid = /* @__PURE__ */ new Map();
        for (const row of rows) {
          nextByKey.set(row.moduleKey, row.id);
          nextByUuid.set(row.id, row.moduleKey);
        }
        seededUuidByKey = nextByKey;
        seededKeyByUuid = nextByUuid;
      } catch (err) {
        seedPromise = null;
        handleDbError("presenceCoachingEngine.ensurePresenceModulesSeeded", err);
      }
    })();
  }
  await seedPromise;
}
function resolveStaticModule(moduleKey) {
  const mod = CATALOG_MAP.get(moduleKey);
  if (!mod) throw notFound(`WISMU PRESENCE module "${moduleKey}" not found.`);
  return mod;
}
function computeProgressPercent(mod, completedStages, checklistState) {
  const totalUnits = COACHING_CYCLE.length + mod.selfAssessment.length;
  const doneStages = completedStages.filter(
    (s) => COACHING_CYCLE.includes(s)
  ).length;
  const doneChecks = Object.values(checklistState).filter(Boolean).length;
  const percent = totalUnits <= 0 ? 0 : Math.min(100, Math.round((doneStages + doneChecks) / totalUnits * 100));
  let status3 = "not-started";
  if (percent >= 100 || doneStages >= COACHING_CYCLE.length) {
    status3 = "completed";
  } else if (percent > 0 || doneStages > 0 || doneChecks > 0) {
    status3 = "in-progress";
  }
  return { percent, status: status3 };
}
async function listEnrichedPresenceModules(pathway) {
  await ensurePresenceModulesSeeded();
  const list14 = pathway ? ALL_PRESENCE_MODULES[pathway] : [...ALL_PRESENCE_MODULES.teaching, ...ALL_PRESENCE_MODULES["public-speaking"]];
  return list14.map((mod) => {
    const uuid2 = seededUuidByKey.get(mod.id);
    if (!uuid2) throw new Error(`Missing seeded UUID for presence module ${mod.id}`);
    return enrichModule(mod, uuid2);
  });
}
function parseAttemptRow(row) {
  const parts = row.itemKey.split(":");
  const moduleKey = parts[0] ?? "";
  const mod = CATALOG_MAP.get(moduleKey);
  if (!mod) return null;
  let aiFeedback = null;
  if (row.feedbackNote) {
    try {
      const parsed = JSON.parse(row.feedbackNote);
      if (parsed && typeof parsed.feedbackSummary === "string") {
        aiFeedback = parsed;
      }
    } catch {
    }
  }
  const checkedCount = Object.values(row.checklistState ?? {}).filter(Boolean).length;
  return {
    id: row.id,
    moduleKey,
    pathway: mod.pathway,
    exerciseTitle: mod.practiceActivity.title,
    reflection: row.practiceNotes,
    checkedCount,
    totalChecks: mod.selfAssessment.length,
    improvementGoal: row.improvementGoal,
    aiFeedback,
    createdAt: row.updatedAt.toISOString()
  };
}
async function listPracticeAttempts(userId, moduleKey) {
  try {
    const rows = await db.select().from(schema_exports.userProgress).where(
      and11(
        eq12(schema_exports.userProgress.ownerId, userId),
        eq12(schema_exports.userProgress.domain, "presence-attempt")
      )
    ).orderBy(desc6(schema_exports.userProgress.updatedAt));
    const results = [];
    for (const row of rows) {
      const parsed = parseAttemptRow(row);
      if (!parsed) continue;
      if (moduleKey && parsed.moduleKey !== moduleKey) continue;
      results.push(parsed);
    }
    return results;
  } catch (err) {
    handleDbError("presenceCoachingEngine.listPracticeAttempts", err);
  }
}
async function getPresenceProgressSummary(userId) {
  await ensurePresenceModulesSeeded();
  try {
    const [progressRows, detailRows, attemptRows] = await Promise.all([
      db.select().from(schema_exports.presenceProgress).where(eq12(schema_exports.presenceProgress.userId, userId)),
      db.select().from(schema_exports.userProgress).where(
        and11(
          eq12(schema_exports.userProgress.ownerId, userId),
          eq12(schema_exports.userProgress.domain, "presence-module")
        )
      ),
      db.select().from(schema_exports.userProgress).where(
        and11(
          eq12(schema_exports.userProgress.ownerId, userId),
          eq12(schema_exports.userProgress.domain, "presence-attempt")
        )
      )
    ]);
    const uuidRowMap = /* @__PURE__ */ new Map();
    for (const r of progressRows) uuidRowMap.set(r.moduleId, r);
    const detailMap = /* @__PURE__ */ new Map();
    for (const r of detailRows) detailMap.set(r.itemKey, r);
    const attemptCountByPathway = {
      teaching: 0,
      "public-speaking": 0
    };
    for (const a of attemptRows) {
      const key = a.itemKey.split(":")[0] ?? "";
      const mod = CATALOG_MAP.get(key);
      if (mod) attemptCountByPathway[mod.pathway] += 1;
    }
    const modules = [];
    const buildStats = (pathway) => {
      const list14 = ALL_PRESENCE_MODULES[pathway];
      let completed = 0;
      let inProgress = 0;
      let sumPct = 0;
      for (const mod of list14) {
        const uuid2 = seededUuidByKey.get(mod.id) ?? "";
        const pRow = uuid2 ? uuidRowMap.get(uuid2) : void 0;
        const dRow = detailMap.get(mod.id);
        const completedStages = dRow?.completedStages ?? [];
        const checkedAssessment = dRow?.checklistState ?? {};
        const computed = computeProgressPercent(mod, completedStages, checkedAssessment);
        const completionStatus = dRow !== void 0 ? computed.status : pRow?.completionStatus ?? "not-started";
        const percentComplete = dRow !== void 0 ? computed.percent : completionStatus === "completed" ? 100 : 0;
        if (completionStatus === "completed") completed += 1;
        else if (completionStatus === "in-progress") inProgress += 1;
        sumPct += percentComplete;
        modules.push({
          moduleId: uuid2,
          moduleKey: mod.id,
          pathway,
          completionStatus,
          completedStages,
          checkedAssessment,
          practiceNotes: dRow?.practiceNotes ?? pRow?.practiceNotes ?? "",
          feedbackNote: dRow?.feedbackNote ?? pRow?.feedback ?? "",
          improvementGoal: dRow?.improvementGoal ?? "",
          percentComplete,
          updatedAt: (dRow?.updatedAt ?? pRow?.updatedAt)?.toISOString() ?? null
        });
      }
      return {
        id: pathway,
        code: PATHWAY_METADATA[pathway].code,
        name: PATHWAY_METADATA[pathway].name,
        totalModules: list14.length,
        completedModules: completed,
        inProgressModules: inProgress,
        averagePercent: list14.length > 0 ? Math.round(sumPct / list14.length) : 0,
        practiceAttempts: attemptCountByPathway[pathway]
      };
    };
    const teachingStats = buildStats("teaching");
    const speakingStats = buildStats("public-speaking");
    return {
      modules,
      pathways: {
        teaching: teachingStats,
        "public-speaking": speakingStats
      }
    };
  } catch (err) {
    handleDbError("presenceCoachingEngine.getPresenceProgressSummary", err);
  }
}
async function getEnrichedPresenceModule(moduleKey, userId) {
  await ensurePresenceModulesSeeded();
  const mod = resolveStaticModule(moduleKey);
  const uuid2 = seededUuidByKey.get(mod.id);
  if (!uuid2) throw notFound(`WISMU PRESENCE module "${moduleKey}" not found.`);
  const [summary2, attempts] = await Promise.all([
    getPresenceProgressSummary(userId),
    listPracticeAttempts(userId, moduleKey)
  ]);
  const progress = summary2.modules.find((m) => m.moduleKey === moduleKey) ?? {
    moduleId: uuid2,
    moduleKey,
    pathway: mod.pathway,
    completionStatus: "not-started",
    completedStages: [],
    checkedAssessment: {},
    practiceNotes: "",
    feedbackNote: "",
    improvementGoal: "",
    percentComplete: 0,
    updatedAt: null
  };
  return {
    module: enrichModule(mod, uuid2),
    progress,
    attempts,
    latestFeedback: attempts.find((a) => a.aiFeedback)?.aiFeedback ?? null
  };
}
var saveModuleProgressSchema = z11.object({
  completedStages: z11.array(z11.enum(["learn", "observe", "practise", "feedback", "improve"])).max(5).optional(),
  checkedAssessment: z11.record(z11.string(), z11.boolean()).optional(),
  practiceNotes: z11.string().max(1e4).optional(),
  feedbackNote: z11.string().max(1e4).optional(),
  improvementGoal: z11.string().max(2e3).optional()
}).strict();
async function savePresenceModuleProgress(userId, moduleKey, input) {
  await ensurePresenceModulesSeeded();
  const mod = resolveStaticModule(moduleKey);
  const uuid2 = seededUuidByKey.get(mod.id);
  if (!uuid2) throw notFound(`WISMU PRESENCE module "${moduleKey}" not found.`);
  try {
    const [existing] = await db.select().from(schema_exports.userProgress).where(
      and11(
        eq12(schema_exports.userProgress.ownerId, userId),
        eq12(schema_exports.userProgress.domain, "presence-module"),
        eq12(schema_exports.userProgress.itemKey, moduleKey)
      )
    ).limit(1);
    const nextStages = input.completedStages ?? existing?.completedStages ?? [];
    const uniqueStages = Array.from(new Set(nextStages));
    const nextChecklist = input.checkedAssessment ?? existing?.checklistState ?? {};
    const nextNotes = input.practiceNotes ?? existing?.practiceNotes ?? "";
    const nextFeedback = input.feedbackNote ?? existing?.feedbackNote ?? "";
    const nextGoal = input.improvementGoal ?? existing?.improvementGoal ?? "";
    const { percent, status: status3 } = computeProgressPercent(mod, uniqueStages, nextChecklist);
    const effectiveStatus = status3 === "not-started" && (nextNotes.trim() || nextGoal.trim()) ? "in-progress" : status3;
    const [savedDetail] = await db.insert(schema_exports.userProgress).values({
      ownerId: userId,
      projectId: null,
      domain: "presence-module",
      itemKey: moduleKey,
      completedStages: uniqueStages,
      checklistState: nextChecklist,
      practiceNotes: nextNotes,
      feedbackNote: nextFeedback,
      improvementGoal: nextGoal,
      percentComplete: percent
    }).onConflictDoUpdate({
      target: [
        schema_exports.userProgress.ownerId,
        schema_exports.userProgress.domain,
        schema_exports.userProgress.itemKey
      ],
      set: {
        completedStages: uniqueStages,
        checklistState: nextChecklist,
        practiceNotes: nextNotes,
        feedbackNote: nextFeedback,
        improvementGoal: nextGoal,
        percentComplete: percent,
        updatedAt: /* @__PURE__ */ new Date()
      }
    }).returning();
    await db.insert(schema_exports.presenceProgress).values({
      userId,
      moduleId: uuid2,
      completionStatus: effectiveStatus,
      practiceNotes: nextNotes,
      feedback: nextFeedback
    }).onConflictDoUpdate({
      target: [schema_exports.presenceProgress.userId, schema_exports.presenceProgress.moduleId],
      set: {
        completionStatus: effectiveStatus,
        practiceNotes: nextNotes,
        feedback: nextFeedback,
        updatedAt: /* @__PURE__ */ new Date()
      }
    });
    return {
      moduleId: uuid2,
      moduleKey,
      pathway: mod.pathway,
      completionStatus: effectiveStatus,
      completedStages: uniqueStages,
      checkedAssessment: nextChecklist,
      practiceNotes: nextNotes,
      feedbackNote: nextFeedback,
      improvementGoal: nextGoal,
      percentComplete: percent,
      updatedAt: savedDetail?.updatedAt.toISOString() ?? (/* @__PURE__ */ new Date()).toISOString()
    };
  } catch (err) {
    handleDbError("presenceCoachingEngine.savePresenceModuleProgress", err);
  }
}
var recordAttemptSchema = z11.object({
  reflection: z11.string().trim().min(5, "Please write a brief reflection on your practice attempt.").max(6e3),
  checkedAssessment: z11.record(z11.string(), z11.boolean()).optional(),
  improvementGoal: z11.string().trim().max(1500).optional()
}).strict();
async function recordPracticeAttempt(userId, moduleKey, input, aiFeedback) {
  await ensurePresenceModulesSeeded();
  const mod = resolveStaticModule(moduleKey);
  const itemKey = `${moduleKey}:${Date.now()}:${randomUUID().slice(0, 8)}`;
  try {
    const checklist = input.checkedAssessment ?? {};
    const { percent } = computeProgressPercent(mod, ["practise"], checklist);
    const [row] = await db.insert(schema_exports.userProgress).values({
      ownerId: userId,
      projectId: null,
      domain: "presence-attempt",
      itemKey,
      completedStages: aiFeedback ? ["practise", "feedback"] : ["practise"],
      checklistState: checklist,
      practiceNotes: input.reflection,
      feedbackNote: aiFeedback ? JSON.stringify(aiFeedback) : "",
      improvementGoal: input.improvementGoal ?? "",
      percentComplete: percent
    }).returning();
    if (!row) throw new Error("Practice attempt insert returned no record.");
    const [existing] = await db.select().from(schema_exports.userProgress).where(
      and11(
        eq12(schema_exports.userProgress.ownerId, userId),
        eq12(schema_exports.userProgress.domain, "presence-module"),
        eq12(schema_exports.userProgress.itemKey, moduleKey)
      )
    ).limit(1);
    const nextStages = new Set(
      existing?.completedStages ?? []
    );
    nextStages.add("practise");
    if (aiFeedback) nextStages.add("feedback");
    await savePresenceModuleProgress(userId, moduleKey, {
      completedStages: Array.from(nextStages),
      checkedAssessment: input.checkedAssessment ?? existing?.checklistState ?? {},
      practiceNotes: input.reflection,
      ...aiFeedback ? { feedbackNote: aiFeedback.feedbackSummary } : {},
      ...input.improvementGoal !== void 0 ? { improvementGoal: input.improvementGoal } : existing?.improvementGoal ? { improvementGoal: existing.improvementGoal } : {}
    });
    const parsed = parseAttemptRow(row);
    if (!parsed) throw new Error("Failed to parse inserted practice attempt.");
    return parsed;
  } catch (err) {
    handleDbError("presenceCoachingEngine.recordPracticeAttempt", err);
  }
}
async function getPresenceHistory(userId, pathway) {
  await ensurePresenceModulesSeeded();
  const [summary2, attempts, interactions] = await Promise.all([
    getPresenceProgressSummary(userId),
    listPracticeAttempts(userId),
    db.select({
      id: schema_exports.aiInteractions.id,
      status: schema_exports.aiInteractions.status,
      model: schema_exports.aiInteractions.model,
      requestSummary: schema_exports.aiInteractions.requestSummary,
      responseSummary: schema_exports.aiInteractions.responseSummary,
      createdAt: schema_exports.aiInteractions.createdAt
    }).from(schema_exports.aiInteractions).where(
      and11(
        eq12(schema_exports.aiInteractions.userId, userId),
        eq12(schema_exports.aiInteractions.studio, "presence")
      )
    ).orderBy(desc6(schema_exports.aiInteractions.createdAt)).limit(30)
  ]);
  const filteredModules = pathway ? summary2.modules.filter((m) => m.pathway === pathway) : summary2.modules;
  const filteredAttempts = pathway ? attempts.filter((a) => a.pathway === pathway) : attempts;
  return {
    pathways: summary2.pathways,
    completedModules: filteredModules.filter((m) => m.completionStatus === "completed"),
    inProgressModules: filteredModules.filter((m) => m.completionStatus === "in-progress"),
    practiceAttempts: filteredAttempts,
    coachingInteractions: interactions
  };
}
var coachRequestSchema = z11.object({
  reflection: z11.string().trim().min(10, "Please describe your practice attempt and reflection (at least 10 characters).").max(5e3),
  language: z11.enum(["en", "fr", "ar"]).optional(),
  checkedAssessment: z11.record(z11.string(), z11.boolean()).optional(),
  improvementGoal: z11.string().trim().max(1500).optional(),
  contextNote: z11.string().trim().max(1500).optional()
}).strict();
var coachOutputZodSchema = z11.object({
  feedbackSummary: z11.string().min(1),
  observableStrengths: z11.array(z11.string().min(1)).min(1),
  personalisedFeedback: z11.string().min(1),
  improvementRecommendations: z11.array(
    z11.object({
      area: z11.string().min(1),
      recommendation: z11.string().min(1),
      observableCue: z11.string().min(1)
    })
  ).min(1),
  reflectionPrompts: z11.array(z11.string().min(1)).min(1),
  practicePrompt: z11.string().min(1)
});
var COACH_JSON_SCHEMA = {
  type: "object",
  properties: {
    feedbackSummary: { type: "string" },
    observableStrengths: { type: "array", items: { type: "string" } },
    personalisedFeedback: { type: "string" },
    improvementRecommendations: {
      type: "array",
      items: {
        type: "object",
        properties: {
          area: { type: "string" },
          recommendation: { type: "string" },
          observableCue: { type: "string" }
        },
        required: ["area", "recommendation", "observableCue"]
      }
    },
    reflectionPrompts: { type: "array", items: { type: "string" } },
    practicePrompt: { type: "string" }
  },
  required: [
    "feedbackSummary",
    "observableStrengths",
    "personalisedFeedback",
    "improvementRecommendations",
    "reflectionPrompts",
    "practicePrompt"
  ]
};
var LANGUAGE_NAME = {
  en: "English",
  fr: "French",
  ar: "Arabic"
};
var ETHICAL_GUARDRAIL_NOTE = "Feedback focuses strictly on observable communication behaviours (structure, pacing, pauses, vocal clarity, positioning, eye-contact distribution, gesture purposefulness, and question phrasing). It does not infer honesty, personality, or hidden emotional states.";
async function requestPresenceCoaching(params) {
  await ensurePresenceModulesSeeded();
  const mod = resolveStaticModule(params.moduleKey);
  const config = getAiConfig();
  const language = params.input.language ?? "en";
  const pathwayMeta = PATHWAY_METADATA[mod.pathway];
  if (!pathwayMeta) throw badRequest("Invalid coaching pathway.");
  await AIUsageManager.assertWithinLimits(params.userId);
  const tracking = await AIUsageManager.startInteraction({
    ownerId: params.userId,
    projectId: null,
    task: "presence-coaching",
    studio: "presence",
    model: config.model,
    promptSummary: `[${mod.pathway}/${mod.id}] ${mod.title}: ${params.input.reflection.slice(0, 120)}`
  });
  try {
    const checkedItems = mod.selfAssessment.map((item, idx) => ({
      statement: item,
      checked: Boolean(params.input.checkedAssessment?.[String(idx)])
    }));
    const systemInstruction = [
      "You are WISMU PRESENCE, a Presentation, Communication & Performance Coach grounded in the coaching cycle: Learn \u2192 Observe \u2192 Practise \u2192 Receive Feedback \u2192 Improve.",
      `Write all feedback in ${LANGUAGE_NAME[language]}.`,
      "Keep every field concise and practical: feedbackSummary (1-2 sentences), personalisedFeedback (2-3 sentences), observableStrengths (2 short bullets), improvementRecommendations (2-3 targeted items with concrete observable cues), reflectionPrompts (2 short questions), practicePrompt (1 next micro-drill).",
      "Ethical rules (mandatory):",
      "- Comment ONLY on observable communication behaviours (speaking pace, pauses, eye-contact distribution, posture anchors, explanatory gestures, instruction sequencing, question phrasing, evidence-backed responses).",
      "- NEVER infer honesty, deception, personality traits, morality, mental health, or hidden emotional states from gestures or descriptions.",
      "- Respond strictly as JSON matching the provided schema."
    ].join("\n");
    const userInput = JSON.stringify({
      pathway: pathwayMeta.name,
      module: `${mod.id}: ${mod.title}`,
      objectives: mod.learningObjectives.slice(0, 3),
      exercise: `${mod.practiceActivity.title} \u2014 ${mod.practiceActivity.observablePrompt}`,
      selfAssessment: checkedItems,
      reflection: params.input.reflection,
      goal: params.input.improvementGoal ?? "",
      context: params.input.contextNote ?? ""
    });
    const result = await GeminiClient.generate({
      systemInstruction,
      input: userInput,
      jsonSchema: COACH_JSON_SCHEMA,
      thinkingLevel: "minimal",
      task: "presence-coaching"
    });
    let cleaned = result.text.trim();
    const fence = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    if (fence?.[1]) cleaned = fence[1].trim();
    let parsedJson;
    try {
      parsedJson = JSON.parse(cleaned);
    } catch {
      throw new AppError(
        502,
        "AI_INVALID_JSON",
        "Coaching feedback response was not valid JSON. Please retry."
      );
    }
    const validated = coachOutputZodSchema.safeParse(parsedJson);
    if (!validated.success) {
      throw new AppError(
        502,
        "AI_INVALID_RESPONSE",
        "Coaching feedback response was incomplete. Please retry."
      );
    }
    const feedback = {
      pathway: mod.pathway,
      moduleKey: mod.id,
      focusArea: mod.title,
      feedbackSummary: validated.data.feedbackSummary,
      observableStrengths: validated.data.observableStrengths,
      personalisedFeedback: validated.data.personalisedFeedback,
      improvementRecommendations: validated.data.improvementRecommendations,
      reflectionPrompts: validated.data.reflectionPrompts,
      practicePrompt: validated.data.practicePrompt,
      ethicalGuardrailNote: ETHICAL_GUARDRAIL_NOTE
    };
    const suggestedGoal = params.input.improvementGoal?.trim() || feedback.improvementRecommendations[0]?.recommendation || "";
    const attempt = await recordPracticeAttempt(
      params.userId,
      mod.id,
      {
        reflection: params.input.reflection,
        checkedAssessment: params.input.checkedAssessment,
        improvementGoal: suggestedGoal
      },
      feedback
    );
    await AIUsageManager.finishInteraction({
      ownerId: params.userId,
      requestId: tracking.requestId,
      interactionUuid: tracking.interactionUuid,
      status: "completed",
      responseSummary: `PRESENCE coaching [${mod.pathway}/${mod.id}] completed in ${result.latencyMs}ms`
    });
    return {
      interactionId: tracking.interactionUuid,
      model: result.model,
      latencyMs: result.latencyMs,
      feedback,
      attempt
    };
  } catch (err) {
    const appError = AIErrorHandler.handle(err, { task: "presence-coaching", model: config.model });
    await AIUsageManager.finishInteraction({
      ownerId: params.userId,
      requestId: tracking.requestId,
      interactionUuid: tracking.interactionUuid,
      status: appError.code === "AI_NOT_CONFIGURED" ? "unavailable" : "failed",
      responseSummary: appError.code
    });
    throw appError;
  }
}

// server/services/presenceVideoAnalysisArchitecture.ts
init_errors();
var PROHIBITED_VIDEO_INFERENCES = [
  "honesty",
  "dishonesty",
  "deception",
  "lie",
  "sincerity",
  "trustworthiness",
  "integrity",
  "personality",
  "character",
  "trait",
  "emotion",
  "emotionalState",
  "mood",
  "feeling",
  "mentalState",
  "psychologicalState",
  "anxietyDiagnosis",
  "stressDiagnosis",
  "depression",
  "confidenceScoreInternal"
];
var PROHIBITED_KEY_SET = new Set(
  PROHIBITED_VIDEO_INFERENCES.map((k) => k.toLowerCase())
);
var UnapprovedVideoAnalysisProvider = class {
  constructor() {
    this.providerId = "unapproved-placeholder";
    this.isAvailable = false;
  }
  async analyze(_request) {
    throw new AppError(
      501,
      "VIDEO_ANALYSIS_NOT_ENABLED",
      "Video-based presentation analysis is not enabled yet. It requires approved media processing capabilities, explicit user consent, and encrypted private video storage."
    );
  }
  async deleteArtifacts(_ownerId, _storageKey) {
    throw new AppError(
      501,
      "VIDEO_ANALYSIS_NOT_ENABLED",
      "Video artifact management is not enabled yet."
    );
  }
};
var DEFAULT_VIDEO_STORAGE_POLICY = {
  visibility: "private-per-owner",
  encryptedAtRest: true,
  encryptedInTransit: true,
  signedUrlTtlSeconds: 300,
  maxRetentionDays: 30,
  deleteImmediatelyOnRevoke: true,
  allowedMimeTypes: ["video/mp4", "video/webm"],
  maxFileSizeBytes: 150 * 1024 * 1024
};
var OBSERVABLE_METRIC_CATALOG = [
  {
    metricId: "speaking-pace-wpm",
    label: "Speaking pace",
    unit: "words/min",
    description: "Observable rate of spoken words across the recorded segment."
  },
  {
    metricId: "pause-frequency-per-min",
    label: "Pause frequency",
    unit: "pauses/min",
    description: "Count of intentional silent pauses longer than 600ms per minute."
  },
  {
    metricId: "average-pause-duration-ms",
    label: "Average pause duration",
    unit: "ms",
    description: "Mean duration of silent pauses supporting listener processing."
  },
  {
    metricId: "filler-phrase-rate",
    label: "Filler phrase rate",
    unit: "count/min",
    description: "Observed verbal fillers such as repeated hesitation markers."
  },
  {
    metricId: "audience-orientation-ratio",
    label: "Audience orientation ratio",
    unit: "%",
    description: "Share of speaking time oriented toward the room or camera lens."
  },
  {
    metricId: "gesture-to-speech-alignment",
    label: "Gesture-to-speech timing alignment",
    unit: "ratio",
    description: "Co-occurrence of hand movements with emphasized structural phrases."
  },
  {
    metricId: "spatial-zone-transitions",
    label: "Room zone transitions",
    unit: "transitions",
    description: "Purposeful changes of standing position between teaching zones."
  },
  {
    metricId: "opening-readiness-pause-ms",
    label: "Opening readiness pause",
    unit: "ms",
    description: "Duration of stillness after arrival before the first spoken word."
  }
];
function getVideoAnalysisArchitectureSpec() {
  return {
    enabled: false,
    status: "not-implemented-awaiting-approval",
    provider: new UnapprovedVideoAnalysisProvider().providerId,
    requiresExplicitConsent: true,
    requiresApprovedMediaCapabilities: true,
    storagePolicy: DEFAULT_VIDEO_STORAGE_POLICY,
    observableMetrics: OBSERVABLE_METRIC_CATALOG,
    prohibitedInferences: [...PROHIBITED_VIDEO_INFERENCES],
    ethicalBoundaries: [
      "Focus exclusively on observable communication behaviours such as pacing, pauses, orientation, and gesture timing.",
      "Never infer honesty, deception, personality traits, morality, or hidden emotional states from body language.",
      "Require explicit, revocable opt-in consent before any recording is accepted or processed.",
      "Store future uploaded videos in encrypted private per-owner storage with automatic expiry and immediate deletion on revoke."
    ]
  };
}

// server/routes/presenceRoutes.ts
var moduleKeyParamSchema = z12.object({
  moduleKey: z12.string().trim().regex(/^(t|p)-(0[1-9]|1[0-4])$/, "Invalid WISMU PRESENCE module key (expected t-01..t-14 or p-01..p-14).")
});
var parseOptionalPathway = (raw) => {
  if (raw === "teaching" || raw === "public-speaking") return raw;
  return void 0;
};
var presenceRouter = Router7();
presenceRouter.use(...authenticate);
presenceRouter.get(
  "/pathways",
  asyncHandler(async (req, res) => {
    const userId = getRequiredUserId(req);
    const summary2 = await getPresenceProgressSummary(userId);
    res.status(200).json({ pathways: summary2.pathways });
  })
);
presenceRouter.get(
  "/modules",
  asyncHandler(async (req, res) => {
    const pathway = parseOptionalPathway(req.query["pathway"]);
    const modules = await listEnrichedPresenceModules(pathway);
    res.status(200).json({ modules });
  })
);
presenceRouter.get(
  "/modules/:moduleKey",
  validateParams(moduleKeyParamSchema),
  asyncHandler(async (req, res) => {
    const userId = getRequiredUserId(req);
    const moduleKey = String(req.params["moduleKey"]);
    const detail = await getEnrichedPresenceModule(moduleKey, userId);
    res.status(200).json(detail);
  })
);
presenceRouter.get(
  "/progress",
  asyncHandler(async (req, res) => {
    const userId = getRequiredUserId(req);
    const summary2 = await getPresenceProgressSummary(userId);
    res.status(200).json({
      progress: summary2.modules,
      pathways: summary2.pathways
    });
  })
);
presenceRouter.put(
  "/progress",
  validateBody(upsertPresenceProgressSchema),
  asyncHandler(async (req, res) => {
    const userId = getRequiredUserId(req);
    const item = await upsertPresenceProgress(userId, req.body);
    res.status(200).json({ item });
  })
);
presenceRouter.put(
  "/modules/:moduleKey/progress",
  validateParams(moduleKeyParamSchema),
  validateBody(saveModuleProgressSchema),
  asyncHandler(async (req, res) => {
    const userId = getRequiredUserId(req);
    const moduleKey = String(req.params["moduleKey"]);
    const progress = await savePresenceModuleProgress(userId, moduleKey, req.body);
    res.status(200).json({ progress });
  })
);
presenceRouter.get(
  "/modules/:moduleKey/attempts",
  validateParams(moduleKeyParamSchema),
  asyncHandler(async (req, res) => {
    const userId = getRequiredUserId(req);
    const moduleKey = String(req.params["moduleKey"]);
    const attempts = await listPracticeAttempts(userId, moduleKey);
    res.status(200).json({ attempts });
  })
);
presenceRouter.post(
  "/modules/:moduleKey/attempts",
  validateParams(moduleKeyParamSchema),
  validateBody(recordAttemptSchema),
  asyncHandler(async (req, res) => {
    const userId = getRequiredUserId(req);
    const moduleKey = String(req.params["moduleKey"]);
    const attempt = await recordPracticeAttempt(userId, moduleKey, req.body);
    res.status(201).json({ attempt });
  })
);
presenceRouter.post(
  "/modules/:moduleKey/coach",
  validateParams(moduleKeyParamSchema),
  validateBody(coachRequestSchema),
  asyncHandler(async (req, res) => {
    const userId = getRequiredUserId(req);
    const moduleKey = String(req.params["moduleKey"]);
    const coaching = await requestPresenceCoaching({
      userId,
      moduleKey,
      input: req.body
    });
    res.status(200).json({ coaching });
  })
);
presenceRouter.get(
  "/history",
  asyncHandler(async (req, res) => {
    const userId = getRequiredUserId(req);
    const pathway = parseOptionalPathway(req.query["pathway"]);
    const history = await getPresenceHistory(userId, pathway);
    res.status(200).json({ history });
  })
);
presenceRouter.get(
  "/video-analysis/architecture",
  asyncHandler(async (_req, res) => {
    res.status(200).json({ architecture: getVideoAnalysisArchitectureSpec() });
  })
);
presenceRouter.post(
  "/video-analysis/request",
  asyncHandler(async (req, res) => {
    const userId = getRequiredUserId(req);
    const provider = new UnapprovedVideoAnalysisProvider();
    await provider.analyze({
      ownerId: userId,
      moduleKey: String(req.body?.moduleKey ?? "t-01"),
      pathway: req.body?.pathway === "public-speaking" ? "public-speaking" : "teaching",
      consent: {
        consentId: "",
        ownerId: userId,
        moduleKey: String(req.body?.moduleKey ?? "t-01"),
        explicitlyAccepted: false,
        acceptedAt: "",
        purposeScope: "observable-delivery-coaching",
        retentionDays: 30,
        allowsThirdPartySharing: false,
        revokedAt: null
      },
      storageKey: "",
      durationSeconds: 0
    });
    res.status(501).end();
  })
);

// server/routes/progressRoutes.ts
import { Router as Router8 } from "express";

// server/services/progressService.ts
init_client();
init_projectService();
import { and as and12, desc as desc7, eq as eq13 } from "drizzle-orm";
async function listProgress(ownerId, options) {
  if (options.projectId !== void 0) {
    await assertProjectOwner(options.projectId, ownerId);
  }
  try {
    const conditions = [eq13(schema_exports.userProgress.ownerId, ownerId)];
    if (options.domain) {
      conditions.push(eq13(schema_exports.userProgress.domain, options.domain));
    }
    if (options.projectId !== void 0) {
      conditions.push(eq13(schema_exports.userProgress.projectId, options.projectId));
    }
    return await db.select().from(schema_exports.userProgress).where(and12(...conditions)).orderBy(desc7(schema_exports.userProgress.updatedAt));
  } catch (err) {
    handleDbError("progressService.listProgress", err);
  }
}
async function upsertProgress(ownerId, input) {
  if (input.projectId !== void 0 && input.projectId !== null) {
    await assertProjectOwner(input.projectId, ownerId);
  }
  try {
    const [row] = await db.insert(schema_exports.userProgress).values({
      ownerId,
      projectId: input.projectId ?? null,
      domain: input.domain,
      itemKey: input.itemKey,
      completedStages: input.completedStages ?? [],
      checklistState: input.checklistState ?? {},
      practiceNotes: input.practiceNotes ?? "",
      feedbackNote: input.feedbackNote ?? "",
      improvementGoal: input.improvementGoal ?? "",
      percentComplete: input.percentComplete ?? 0
    }).onConflictDoUpdate({
      target: [schema_exports.userProgress.ownerId, schema_exports.userProgress.domain, schema_exports.userProgress.itemKey],
      set: {
        ...input.projectId !== void 0 ? { projectId: input.projectId } : {},
        ...input.completedStages !== void 0 ? { completedStages: input.completedStages } : {},
        ...input.checklistState !== void 0 ? { checklistState: input.checklistState } : {},
        ...input.practiceNotes !== void 0 ? { practiceNotes: input.practiceNotes } : {},
        ...input.feedbackNote !== void 0 ? { feedbackNote: input.feedbackNote } : {},
        ...input.improvementGoal !== void 0 ? { improvementGoal: input.improvementGoal } : {},
        ...input.percentComplete !== void 0 ? { percentComplete: input.percentComplete } : {},
        updatedAt: /* @__PURE__ */ new Date()
      }
    }).returning();
    if (!row) throw new Error("Progress upsert returned no record.");
    return row;
  } catch (err) {
    handleDbError("progressService.upsertProgress", err);
  }
}

// server/controllers/progressController.ts
async function list3(req, res) {
  const ownerId = getRequiredUserId(req);
  const query = res.locals["query"] ?? {};
  const progress = await listProgress(ownerId, {
    domain: query.domain,
    projectId: query.projectId
  });
  res.status(200).json({ progress });
}
async function put(req, res) {
  const ownerId = getRequiredUserId(req);
  const item = await upsertProgress(ownerId, req.body);
  res.status(200).json({ item });
}

// server/validators/progress.ts
import { z as z13 } from "zod";
var progressDomainSchema = z13.enum(["project-stage", "presence-module"]);
var upsertProgressSchema = z13.object({
  projectId: z13.number().int().positive().nullable().optional(),
  domain: progressDomainSchema,
  itemKey: z13.string().trim().min(1, "Item key is required.").max(160),
  completedStages: z13.array(z13.string().trim().min(1).max(80)).max(50).optional(),
  checklistState: z13.record(z13.string().max(120), z13.boolean()).optional(),
  practiceNotes: longTextSchema.optional(),
  feedbackNote: longTextSchema.optional(),
  improvementGoal: longTextSchema.optional(),
  percentComplete: z13.number().int().min(0).max(100).optional()
}).strict();
var listProgressQuerySchema = z13.object({
  domain: progressDomainSchema.optional(),
  projectId: z13.coerce.number().int().positive().optional()
});

// server/routes/progressRoutes.ts
var progressRouter = Router8();
progressRouter.use(...authenticate);
progressRouter.get("/", validateQuery(listProgressQuerySchema), asyncHandler(list3));
progressRouter.put("/", validateBody(upsertProgressSchema), asyncHandler(put));

// server/routes/projectRoutes.ts
import { Router as Router9 } from "express";

// server/services/activityService.ts
init_client();
init_errors();
init_projectService();
import { and as and13, asc as asc6, eq as eq14 } from "drizzle-orm";
async function listActivities(projectId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    return await db.select().from(schema_exports.learningActivities).where(
      and13(
        eq14(schema_exports.learningActivities.projectId, projectId),
        eq14(schema_exports.learningActivities.ownerId, ownerId)
      )
    ).orderBy(asc6(schema_exports.learningActivities.sortOrder), asc6(schema_exports.learningActivities.id));
  } catch (err) {
    handleDbError("activityService.listActivities", err);
  }
}
async function createActivity(projectId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [created] = await db.insert(schema_exports.learningActivities).values({
      projectId,
      ownerId,
      category: input.category ?? "classroom",
      title: input.title,
      durationMinutes: input.durationMinutes ?? 0,
      instructions: input.instructions ?? "",
      facilitationNotes: input.facilitationNotes ?? "",
      expectedOutput: input.expectedOutput ?? "",
      sortOrder: input.sortOrder ?? 0
    }).returning();
    if (!created) throw new Error("Activity creation returned no record.");
    return created;
  } catch (err) {
    handleDbError("activityService.createActivity", err);
  }
}
async function updateActivity(projectId, activityId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [updated] = await db.update(schema_exports.learningActivities).set({ ...input, updatedAt: /* @__PURE__ */ new Date() }).where(
      and13(
        eq14(schema_exports.learningActivities.id, activityId),
        eq14(schema_exports.learningActivities.projectId, projectId),
        eq14(schema_exports.learningActivities.ownerId, ownerId)
      )
    ).returning();
    if (!updated) throw notFound("Learning activity not found.");
    return updated;
  } catch (err) {
    handleDbError("activityService.updateActivity", err);
  }
}
async function deleteActivity(projectId, activityId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const deleted = await db.delete(schema_exports.learningActivities).where(
      and13(
        eq14(schema_exports.learningActivities.id, activityId),
        eq14(schema_exports.learningActivities.projectId, projectId),
        eq14(schema_exports.learningActivities.ownerId, ownerId)
      )
    ).returning({ id: schema_exports.learningActivities.id });
    if (deleted.length === 0) throw notFound("Learning activity not found.");
  } catch (err) {
    handleDbError("activityService.deleteActivity", err);
  }
}

// server/controllers/activityController.ts
async function list4(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const activities = await listActivities(projectId, ownerId);
  res.status(200).json({ activities });
}
async function create3(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const activity = await createActivity(projectId, ownerId, req.body);
  res.status(201).json({ activity });
}
async function update(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const id = Number(req.params["id"]);
  const activity = await updateActivity(projectId, id, ownerId, req.body);
  res.status(200).json({ activity });
}
async function remove2(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const id = Number(req.params["id"]);
  await deleteActivity(projectId, id, ownerId);
  res.status(204).end();
}

// server/services/architectureService.ts
init_client();
init_errors();
init_projectService();
import { and as and14, asc as asc7, eq as eq15 } from "drizzle-orm";
async function assertParentInProject(parentId, projectId, ownerId) {
  const [parent] = await db.select({ id: schema_exports.courseArchitectureItems.id }).from(schema_exports.courseArchitectureItems).where(
    and14(
      eq15(schema_exports.courseArchitectureItems.id, parentId),
      eq15(schema_exports.courseArchitectureItems.projectId, projectId),
      eq15(schema_exports.courseArchitectureItems.ownerId, ownerId)
    )
  ).limit(1);
  if (!parent) {
    throw badRequest("Referenced parent architecture item does not belong to this project.");
  }
}
async function listArchitectureItems(projectId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    return await db.select().from(schema_exports.courseArchitectureItems).where(
      and14(
        eq15(schema_exports.courseArchitectureItems.projectId, projectId),
        eq15(schema_exports.courseArchitectureItems.ownerId, ownerId)
      )
    ).orderBy(asc7(schema_exports.courseArchitectureItems.sortOrder), asc7(schema_exports.courseArchitectureItems.id));
  } catch (err) {
    handleDbError("architectureService.listArchitectureItems", err);
  }
}
async function createArchitectureItem(projectId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  try {
    if (input.parentId !== void 0 && input.parentId !== null) {
      await assertParentInProject(input.parentId, projectId, ownerId);
    }
    const [created] = await db.insert(schema_exports.courseArchitectureItems).values({
      projectId,
      ownerId,
      parentId: input.parentId ?? null,
      nodeType: input.nodeType,
      title: input.title,
      outcome: input.outcome ?? "",
      durationMinutes: input.durationMinutes ?? 0,
      sortOrder: input.sortOrder ?? 0
    }).returning();
    if (!created) throw new Error("Architecture item creation returned no record.");
    return created;
  } catch (err) {
    handleDbError("architectureService.createArchitectureItem", err);
  }
}
async function updateArchitectureItem(projectId, itemId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  if (input.parentId !== void 0 && input.parentId === itemId) {
    throw badRequest("An architecture item cannot be its own parent.");
  }
  try {
    if (input.parentId !== void 0 && input.parentId !== null) {
      await assertParentInProject(input.parentId, projectId, ownerId);
    }
    const [updated] = await db.update(schema_exports.courseArchitectureItems).set({ ...input, updatedAt: /* @__PURE__ */ new Date() }).where(
      and14(
        eq15(schema_exports.courseArchitectureItems.id, itemId),
        eq15(schema_exports.courseArchitectureItems.projectId, projectId),
        eq15(schema_exports.courseArchitectureItems.ownerId, ownerId)
      )
    ).returning();
    if (!updated) throw notFound("Course architecture item not found.");
    return updated;
  } catch (err) {
    handleDbError("architectureService.updateArchitectureItem", err);
  }
}
async function deleteArchitectureItem(projectId, itemId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const deleted = await db.delete(schema_exports.courseArchitectureItems).where(
      and14(
        eq15(schema_exports.courseArchitectureItems.id, itemId),
        eq15(schema_exports.courseArchitectureItems.projectId, projectId),
        eq15(schema_exports.courseArchitectureItems.ownerId, ownerId)
      )
    ).returning({ id: schema_exports.courseArchitectureItems.id });
    if (deleted.length === 0) throw notFound("Course architecture item not found.");
  } catch (err) {
    handleDbError("architectureService.deleteArchitectureItem", err);
  }
}

// server/controllers/architectureController.ts
async function list5(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const items = await listArchitectureItems(projectId, ownerId);
  res.status(200).json({ items });
}
async function create4(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const item = await createArchitectureItem(projectId, ownerId, req.body);
  res.status(201).json({ item });
}
async function update2(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const id = Number(req.params["id"]);
  const item = await updateArchitectureItem(projectId, id, ownerId, req.body);
  res.status(200).json({ item });
}
async function remove3(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const id = Number(req.params["id"]);
  await deleteArchitectureItem(projectId, id, ownerId);
  res.status(204).end();
}

// server/services/assessmentService.ts
init_client();
init_errors();
init_projectService();
import { and as and15, asc as asc8, eq as eq16 } from "drizzle-orm";
async function listAssessments(projectId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    return await db.select().from(schema_exports.assessments).where(
      and15(eq16(schema_exports.assessments.projectId, projectId), eq16(schema_exports.assessments.ownerId, ownerId))
    ).orderBy(asc8(schema_exports.assessments.sortOrder), asc8(schema_exports.assessments.id));
  } catch (err) {
    handleDbError("assessmentService.listAssessments", err);
  }
}
async function createAssessment(projectId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [created] = await db.insert(schema_exports.assessments).values({
      projectId,
      ownerId,
      type: input.type ?? "formative",
      title: input.title,
      linkedOutcome: input.linkedOutcome ?? "",
      timing: input.timing ?? "",
      weightPercent: input.weightPercent ?? 0,
      criteria: input.criteria ?? "",
      sortOrder: input.sortOrder ?? 0
    }).returning();
    if (!created) throw new Error("Assessment creation returned no record.");
    return created;
  } catch (err) {
    handleDbError("assessmentService.createAssessment", err);
  }
}
async function updateAssessment(projectId, assessmentId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [updated] = await db.update(schema_exports.assessments).set({ ...input, updatedAt: /* @__PURE__ */ new Date() }).where(
      and15(
        eq16(schema_exports.assessments.id, assessmentId),
        eq16(schema_exports.assessments.projectId, projectId),
        eq16(schema_exports.assessments.ownerId, ownerId)
      )
    ).returning();
    if (!updated) throw notFound("Assessment not found.");
    return updated;
  } catch (err) {
    handleDbError("assessmentService.updateAssessment", err);
  }
}
async function deleteAssessment(projectId, assessmentId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const deleted = await db.delete(schema_exports.assessments).where(
      and15(
        eq16(schema_exports.assessments.id, assessmentId),
        eq16(schema_exports.assessments.projectId, projectId),
        eq16(schema_exports.assessments.ownerId, ownerId)
      )
    ).returning({ id: schema_exports.assessments.id });
    if (deleted.length === 0) throw notFound("Assessment not found.");
  } catch (err) {
    handleDbError("assessmentService.deleteAssessment", err);
  }
}

// server/controllers/assessmentController.ts
async function list6(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const assessments2 = await listAssessments(projectId, ownerId);
  res.status(200).json({ assessments: assessments2 });
}
async function create5(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const assessment = await createAssessment(projectId, ownerId, req.body);
  res.status(201).json({ assessment });
}
async function update3(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const id = Number(req.params["id"]);
  const assessment = await updateAssessment(projectId, id, ownerId, req.body);
  res.status(200).json({ assessment });
}
async function remove4(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const id = Number(req.params["id"]);
  await deleteAssessment(projectId, id, ownerId);
  res.status(204).end();
}

// server/services/contentService.ts
init_client();
init_errors();
init_projectService();
import { and as and16, asc as asc9, eq as eq17 } from "drizzle-orm";
async function listContentSections(projectId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    return await db.select().from(schema_exports.learningContentSections).where(
      and16(
        eq17(schema_exports.learningContentSections.projectId, projectId),
        eq17(schema_exports.learningContentSections.ownerId, ownerId)
      )
    ).orderBy(asc9(schema_exports.learningContentSections.sortOrder), asc9(schema_exports.learningContentSections.id));
  } catch (err) {
    handleDbError("contentService.listContentSections", err);
  }
}
async function createContentSection(projectId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [created] = await db.insert(schema_exports.learningContentSections).values({
      projectId,
      ownerId,
      heading: input.heading,
      explanation: input.explanation ?? "",
      example: input.example ?? "",
      keyTakeaway: input.keyTakeaway ?? "",
      sortOrder: input.sortOrder ?? 0
    }).returning();
    if (!created) throw new Error("Content section creation returned no record.");
    return created;
  } catch (err) {
    handleDbError("contentService.createContentSection", err);
  }
}
async function updateContentSection(projectId, sectionId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [updated] = await db.update(schema_exports.learningContentSections).set({ ...input, updatedAt: /* @__PURE__ */ new Date() }).where(
      and16(
        eq17(schema_exports.learningContentSections.id, sectionId),
        eq17(schema_exports.learningContentSections.projectId, projectId),
        eq17(schema_exports.learningContentSections.ownerId, ownerId)
      )
    ).returning();
    if (!updated) throw notFound("Learning content section not found.");
    return updated;
  } catch (err) {
    handleDbError("contentService.updateContentSection", err);
  }
}
async function deleteContentSection(projectId, sectionId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const deleted = await db.delete(schema_exports.learningContentSections).where(
      and16(
        eq17(schema_exports.learningContentSections.id, sectionId),
        eq17(schema_exports.learningContentSections.projectId, projectId),
        eq17(schema_exports.learningContentSections.ownerId, ownerId)
      )
    ).returning({ id: schema_exports.learningContentSections.id });
    if (deleted.length === 0) throw notFound("Learning content section not found.");
  } catch (err) {
    handleDbError("contentService.deleteContentSection", err);
  }
}

// server/controllers/contentController.ts
async function list7(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const sections = await listContentSections(projectId, ownerId);
  res.status(200).json({ sections });
}
async function create6(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const section = await createContentSection(projectId, ownerId, req.body);
  res.status(201).json({ section });
}
async function update4(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const id = Number(req.params["id"]);
  const section = await updateContentSection(projectId, id, ownerId, req.body);
  res.status(200).json({ section });
}
async function remove5(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const id = Number(req.params["id"]);
  await deleteContentSection(projectId, id, ownerId);
  res.status(204).end();
}

// server/services/improvementService.ts
init_client();
init_errors();
init_projectService();
import { and as and17, desc as desc8, eq as eq18 } from "drizzle-orm";
async function listImprovements(projectId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    return await db.select().from(schema_exports.improvementEntries).where(
      and17(
        eq18(schema_exports.improvementEntries.projectId, projectId),
        eq18(schema_exports.improvementEntries.ownerId, ownerId)
      )
    ).orderBy(desc8(schema_exports.improvementEntries.updatedAt));
  } catch (err) {
    handleDbError("improvementService.listImprovements", err);
  }
}
async function createImprovement(projectId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [created] = await db.insert(schema_exports.improvementEntries).values({
      projectId,
      ownerId,
      entryType: input.entryType ?? "feedback",
      source: input.source ?? "self",
      title: input.title,
      targetArea: input.targetArea ?? "",
      priority: input.priority ?? "medium",
      status: input.status ?? "planned",
      observation: input.observation ?? "",
      reflection: input.reflection ?? "",
      decision: input.decision ?? ""
    }).returning();
    if (!created) throw new Error("Improvement entry creation returned no record.");
    return created;
  } catch (err) {
    handleDbError("improvementService.createImprovement", err);
  }
}
async function updateImprovement(projectId, entryId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [updated] = await db.update(schema_exports.improvementEntries).set({ ...input, updatedAt: /* @__PURE__ */ new Date() }).where(
      and17(
        eq18(schema_exports.improvementEntries.id, entryId),
        eq18(schema_exports.improvementEntries.projectId, projectId),
        eq18(schema_exports.improvementEntries.ownerId, ownerId)
      )
    ).returning();
    if (!updated) throw notFound("Improvement entry not found.");
    return updated;
  } catch (err) {
    handleDbError("improvementService.updateImprovement", err);
  }
}
async function deleteImprovement(projectId, entryId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const deleted = await db.delete(schema_exports.improvementEntries).where(
      and17(
        eq18(schema_exports.improvementEntries.id, entryId),
        eq18(schema_exports.improvementEntries.projectId, projectId),
        eq18(schema_exports.improvementEntries.ownerId, ownerId)
      )
    ).returning({ id: schema_exports.improvementEntries.id });
    if (deleted.length === 0) throw notFound("Improvement entry not found.");
  } catch (err) {
    handleDbError("improvementService.deleteImprovement", err);
  }
}

// server/controllers/improvementController.ts
async function list8(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const entries = await listImprovements(projectId, ownerId);
  res.status(200).json({ entries });
}
async function create7(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const entry = await createImprovement(projectId, ownerId, req.body);
  res.status(201).json({ entry });
}
async function update5(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const id = Number(req.params["id"]);
  const entry = await updateImprovement(projectId, id, ownerId, req.body);
  res.status(200).json({ entry });
}
async function remove6(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const id = Number(req.params["id"]);
  await deleteImprovement(projectId, id, ownerId);
  res.status(204).end();
}

// server/services/methodologyService.ts
init_client();
init_projectService();
import { and as and18, eq as eq19 } from "drizzle-orm";
async function getMethodology(projectId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [row] = await db.select().from(schema_exports.instructionalMethodologies).where(
      and18(
        eq19(schema_exports.instructionalMethodologies.projectId, projectId),
        eq19(schema_exports.instructionalMethodologies.ownerId, ownerId)
      )
    ).limit(1);
    return row ?? null;
  } catch (err) {
    handleDbError("methodologyService.getMethodology", err);
  }
}
async function upsertMethodology(projectId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [row] = await db.insert(schema_exports.instructionalMethodologies).values({
      projectId,
      ownerId,
      selectedMethods: input.selectedMethods ?? [],
      objectiveFocus: input.objectiveFocus ?? "application",
      learnerLevel: input.learnerLevel ?? "intermediate",
      contentNature: input.contentNature ?? "applied",
      contextConstraints: input.contextConstraints ?? "",
      rationale: input.rationale ?? ""
    }).onConflictDoUpdate({
      target: schema_exports.instructionalMethodologies.projectId,
      set: {
        ...input.selectedMethods !== void 0 ? { selectedMethods: input.selectedMethods } : {},
        ...input.objectiveFocus !== void 0 ? { objectiveFocus: input.objectiveFocus } : {},
        ...input.learnerLevel !== void 0 ? { learnerLevel: input.learnerLevel } : {},
        ...input.contentNature !== void 0 ? { contentNature: input.contentNature } : {},
        ...input.contextConstraints !== void 0 ? { contextConstraints: input.contextConstraints } : {},
        ...input.rationale !== void 0 ? { rationale: input.rationale } : {},
        updatedAt: /* @__PURE__ */ new Date()
      }
    }).returning();
    if (!row) throw new Error("Methodology upsert returned no record.");
    return row;
  } catch (err) {
    handleDbError("methodologyService.upsertMethodology", err);
  }
}

// server/controllers/methodologyController.ts
async function get(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const methodology = await getMethodology(projectId, ownerId);
  res.status(200).json({ methodology });
}
async function put2(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const methodology = await upsertMethodology(projectId, ownerId, req.body);
  res.status(200).json({ methodology });
}

// server/services/objectiveService.ts
init_client();
init_errors();
init_projectService();
import { and as and20, asc as asc11, eq as eq21 } from "drizzle-orm";
async function listObjectives(projectId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    return await db.select().from(schema_exports.learningObjectives).where(
      and20(
        eq21(schema_exports.learningObjectives.projectId, projectId),
        eq21(schema_exports.learningObjectives.ownerId, ownerId)
      )
    ).orderBy(asc11(schema_exports.learningObjectives.sortOrder), asc11(schema_exports.learningObjectives.id));
  } catch (err) {
    handleDbError("objectiveService.listObjectives", err);
  }
}
async function createObjective(projectId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [created] = await db.insert(schema_exports.learningObjectives).values({
      projectId,
      ownerId,
      domain: input.domain ?? "cognitive",
      actionVerb: input.actionVerb,
      expectedPerformance: input.expectedPerformance,
      conditions: input.conditions ?? "",
      criteriaForSuccess: input.criteriaForSuccess ?? "",
      statement: input.statement ?? "",
      sortOrder: input.sortOrder ?? 0
    }).returning();
    if (!created) throw new Error("Objective creation returned no record.");
    return created;
  } catch (err) {
    handleDbError("objectiveService.createObjective", err);
  }
}
async function updateObjective(projectId, objectiveId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [existing] = await db.select().from(schema_exports.learningObjectives).where(
      and20(
        eq21(schema_exports.learningObjectives.id, objectiveId),
        eq21(schema_exports.learningObjectives.projectId, projectId),
        eq21(schema_exports.learningObjectives.ownerId, ownerId)
      )
    ).limit(1);
    if (!existing) throw notFound("Learning objective not found.");
    const [updated] = await db.update(schema_exports.learningObjectives).set({ ...input, updatedAt: /* @__PURE__ */ new Date() }).where(
      and20(
        eq21(schema_exports.learningObjectives.id, objectiveId),
        eq21(schema_exports.learningObjectives.projectId, projectId),
        eq21(schema_exports.learningObjectives.ownerId, ownerId)
      )
    ).returning();
    if (!updated) throw notFound("Learning objective not found.");
    const prevText = `${existing.actionVerb} ${existing.expectedPerformance} ${existing.statement}`.trim();
    const newText = `${updated.actionVerb} ${updated.expectedPerformance} ${updated.statement}`.trim();
    if (prevText !== newText) {
      const { recordObjectiveChangeDependencies: recordObjectiveChangeDependencies2 } = await Promise.resolve().then(() => (init_qualityAssuranceEngine(), qualityAssuranceEngine_exports));
      await recordObjectiveChangeDependencies2({
        projectId,
        ownerId,
        objectiveId,
        previousText: prevText,
        updatedText: newText,
        sessionId: updated.sessionId
      });
    }
    return updated;
  } catch (err) {
    handleDbError("objectiveService.updateObjective", err);
  }
}
async function deleteObjective(projectId, objectiveId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const deleted = await db.delete(schema_exports.learningObjectives).where(
      and20(
        eq21(schema_exports.learningObjectives.id, objectiveId),
        eq21(schema_exports.learningObjectives.projectId, projectId),
        eq21(schema_exports.learningObjectives.ownerId, ownerId)
      )
    ).returning({ id: schema_exports.learningObjectives.id });
    if (deleted.length === 0) throw notFound("Learning objective not found.");
  } catch (err) {
    handleDbError("objectiveService.deleteObjective", err);
  }
}

// server/controllers/objectiveController.ts
async function list9(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const objectives = await listObjectives(projectId, ownerId);
  res.status(200).json({ objectives });
}
async function create8(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const objective = await createObjective(projectId, ownerId, req.body);
  res.status(201).json({ objective });
}
async function update6(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const id = Number(req.params["id"]);
  const objective = await updateObjective(projectId, id, ownerId, req.body);
  res.status(200).json({ objective });
}
async function remove7(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const id = Number(req.params["id"]);
  await deleteObjective(projectId, id, ownerId);
  res.status(204).end();
}

// server/controllers/projectController.ts
init_projectService();

// server/services/workspaceSyncService.ts
init_client();
init_projectService();
import { and as and22, eq as eq23, inArray, notInArray } from "drizzle-orm";

// server/services/versionService.ts
init_client();
init_errors();
init_projectService();
import { and as and21, desc as desc10, eq as eq22, max } from "drizzle-orm";
async function listVersions(projectId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    return await db.select({
      id: schema_exports.versionHistory.id,
      projectId: schema_exports.versionHistory.projectId,
      ownerId: schema_exports.versionHistory.ownerId,
      versionNumber: schema_exports.versionHistory.versionNumber,
      label: schema_exports.versionHistory.label,
      createdAt: schema_exports.versionHistory.createdAt
    }).from(schema_exports.versionHistory).where(
      and21(
        eq22(schema_exports.versionHistory.projectId, projectId),
        eq22(schema_exports.versionHistory.ownerId, ownerId)
      )
    ).orderBy(desc10(schema_exports.versionHistory.versionNumber));
  } catch (err) {
    handleDbError("versionService.listVersions", err);
  }
}
async function getVersionById(projectId, versionId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [row] = await db.select().from(schema_exports.versionHistory).where(
      and21(
        eq22(schema_exports.versionHistory.id, versionId),
        eq22(schema_exports.versionHistory.projectId, projectId),
        eq22(schema_exports.versionHistory.ownerId, ownerId)
      )
    ).limit(1);
    if (!row) throw notFound("Version snapshot not found.");
    return row;
  } catch (err) {
    handleDbError("versionService.getVersionById", err);
  }
}
async function createVersionSnapshot(projectId, ownerId, label) {
  const project = await assertProjectOwner(projectId, ownerId);
  return withTransaction("versionService.createVersionSnapshot", async (tx) => {
    const needsAnalysisRows = await tx.select().from(schema_exports.needsAnalyses).where(
      and21(
        eq22(schema_exports.needsAnalyses.projectId, projectId),
        eq22(schema_exports.needsAnalyses.ownerId, ownerId)
      )
    );
    const modules = await tx.select().from(schema_exports.courseModules).where(
      and21(
        eq22(schema_exports.courseModules.projectId, projectId),
        eq22(schema_exports.courseModules.ownerId, ownerId)
      )
    );
    const sessions = await tx.select().from(schema_exports.courseSessions).where(
      and21(
        eq22(schema_exports.courseSessions.projectId, projectId),
        eq22(schema_exports.courseSessions.ownerId, ownerId)
      )
    );
    const contents = await tx.select().from(schema_exports.learningContents).where(
      and21(
        eq22(schema_exports.learningContents.projectId, projectId),
        eq22(schema_exports.learningContents.ownerId, ownerId)
      )
    );
    const architecture = await tx.select().from(schema_exports.courseArchitectureItems).where(
      and21(
        eq22(schema_exports.courseArchitectureItems.projectId, projectId),
        eq22(schema_exports.courseArchitectureItems.ownerId, ownerId)
      )
    );
    const objectives = await tx.select().from(schema_exports.learningObjectives).where(
      and21(
        eq22(schema_exports.learningObjectives.projectId, projectId),
        eq22(schema_exports.learningObjectives.ownerId, ownerId)
      )
    );
    const methodologyRows = await tx.select().from(schema_exports.instructionalMethodologies).where(
      and21(
        eq22(schema_exports.instructionalMethodologies.projectId, projectId),
        eq22(schema_exports.instructionalMethodologies.ownerId, ownerId)
      )
    );
    const contentSections = await tx.select().from(schema_exports.learningContentSections).where(
      and21(
        eq22(schema_exports.learningContentSections.projectId, projectId),
        eq22(schema_exports.learningContentSections.ownerId, ownerId)
      )
    );
    const activities = await tx.select().from(schema_exports.learningActivities).where(
      and21(
        eq22(schema_exports.learningActivities.projectId, projectId),
        eq22(schema_exports.learningActivities.ownerId, ownerId)
      )
    );
    const assessmentRows = await tx.select().from(schema_exports.assessments).where(
      and21(eq22(schema_exports.assessments.projectId, projectId), eq22(schema_exports.assessments.ownerId, ownerId))
    );
    const resources = await tx.select().from(schema_exports.learningResources).where(
      and21(
        eq22(schema_exports.learningResources.projectId, projectId),
        eq22(schema_exports.learningResources.ownerId, ownerId)
      )
    );
    const qualityRows = await tx.select().from(schema_exports.qualityReviews).where(
      and21(
        eq22(schema_exports.qualityReviews.projectId, projectId),
        eq22(schema_exports.qualityReviews.ownerId, ownerId)
      )
    );
    const reports = await tx.select().from(schema_exports.qualityReports).where(
      and21(
        eq22(schema_exports.qualityReports.projectId, projectId),
        eq22(schema_exports.qualityReports.ownerId, ownerId)
      )
    );
    const improvements = await tx.select().from(schema_exports.improvementEntries).where(
      and21(
        eq22(schema_exports.improvementEntries.projectId, projectId),
        eq22(schema_exports.improvementEntries.ownerId, ownerId)
      )
    );
    const latestVersionRows = await tx.select({ maxVersion: max(schema_exports.versionHistory.versionNumber) }).from(schema_exports.versionHistory).where(
      and21(
        eq22(schema_exports.versionHistory.projectId, projectId),
        eq22(schema_exports.versionHistory.ownerId, ownerId)
      )
    );
    const nextVersionNumber = Number(latestVersionRows[0]?.maxVersion ?? 0) + 1;
    const snapshot = {
      capturedAt: (/* @__PURE__ */ new Date()).toISOString(),
      project,
      needsAnalysis: needsAnalysisRows[0] ?? null,
      courseModules: modules,
      courseSessions: sessions,
      learningContents: contents,
      architecture,
      objectives,
      methodology: methodologyRows[0] ?? null,
      contentSections,
      activities,
      assessments: assessmentRows,
      resources,
      qualityReviews: qualityRows,
      qualityReports: reports,
      improvements
    };
    const [created] = await tx.insert(schema_exports.versionHistory).values({
      projectId,
      ownerId,
      versionNumber: nextVersionNumber,
      label,
      snapshot
    }).returning();
    await tx.insert(schema_exports.projectVersions).values({
      projectId,
      ownerId,
      versionNumber: nextVersionNumber,
      changeDescription: label,
      snapshot
    });
    if (!created) throw new Error("Version snapshot creation returned no record.");
    return created;
  });
}
async function restoreVersionSnapshot(projectId, versionId, ownerId) {
  const targetVersion = await getVersionById(projectId, versionId, ownerId);
  const backupVersion = await createVersionSnapshot(
    projectId,
    ownerId,
    `Auto-backup before restoring v${targetVersion.versionNumber}`
  );
  const snap = targetVersion.snapshot;
  return withTransaction("versionService.restoreVersionSnapshot", async (tx) => {
    const projectSnap = snap.project;
    const [restoredProject] = await tx.update(schema_exports.learningProjects).set({
      ...projectSnap?.title ? { title: projectSnap.title } : {},
      ...projectSnap?.subject !== void 0 ? { subject: projectSnap.subject } : {},
      ...projectSnap?.description !== void 0 ? { description: projectSnap.description } : {},
      ...projectSnap?.status !== void 0 ? { status: projectSnap.status } : {},
      ...projectSnap?.progressPercent !== void 0 ? { progressPercent: projectSnap.progressPercent } : {},
      ...projectSnap?.currentStage !== void 0 ? { currentStage: projectSnap.currentStage } : {},
      ...projectSnap?.conceptData !== void 0 ? { conceptData: projectSnap.conceptData } : {},
      ...projectSnap?.needsAnalysisData !== void 0 ? { needsAnalysisData: projectSnap.needsAnalysisData } : {},
      updatedAt: /* @__PURE__ */ new Date()
    }).where(
      and21(eq22(schema_exports.learningProjects.id, projectId), eq22(schema_exports.learningProjects.ownerId, ownerId))
    ).returning();
    if (!restoredProject) {
      throw notFound("Learning project not found.");
    }
    if (snap.needsAnalysis) {
      await tx.insert(schema_exports.needsAnalyses).values({
        projectId,
        ownerId,
        learnerProfile: snap.needsAnalysis.learnerProfile ?? "",
        priorKnowledge: snap.needsAnalysis.priorKnowledge ?? "",
        learningGaps: snap.needsAnalysis.learningGaps ?? "",
        learningContext: snap.needsAnalysis.learningContext ?? "",
        constraints: snap.needsAnalysis.constraints ?? "",
        availableResources: snap.needsAnalysis.availableResources ?? ""
      }).onConflictDoUpdate({
        target: schema_exports.needsAnalyses.projectId,
        set: {
          learnerProfile: snap.needsAnalysis.learnerProfile ?? "",
          priorKnowledge: snap.needsAnalysis.priorKnowledge ?? "",
          learningGaps: snap.needsAnalysis.learningGaps ?? "",
          learningContext: snap.needsAnalysis.learningContext ?? "",
          constraints: snap.needsAnalysis.constraints ?? "",
          availableResources: snap.needsAnalysis.availableResources ?? "",
          updatedAt: /* @__PURE__ */ new Date()
        }
      });
    }
    if (Array.isArray(snap.objectives)) {
      await tx.delete(schema_exports.learningObjectives).where(
        and21(
          eq22(schema_exports.learningObjectives.projectId, projectId),
          eq22(schema_exports.learningObjectives.ownerId, ownerId)
        )
      );
      for (const obj of snap.objectives) {
        if (!obj.actionVerb && !obj.expectedPerformance && !obj.statement) continue;
        await tx.insert(schema_exports.learningObjectives).values({
          projectId,
          ownerId,
          domain: obj.domain === "affective" || obj.domain === "psychomotor" ? obj.domain : "cognitive",
          title: obj.title ?? "",
          description: obj.description ?? "",
          actionVerb: obj.actionVerb ?? "Apply",
          expectedPerformance: obj.expectedPerformance ?? obj.statement ?? "",
          conditions: obj.conditions ?? "",
          criteriaForSuccess: obj.criteriaForSuccess ?? "",
          statement: obj.statement ?? obj.expectedPerformance ?? "",
          sortOrder: obj.sortOrder ?? 0
        });
      }
    }
    if (snap.methodology) {
      await tx.insert(schema_exports.instructionalMethodologies).values({
        projectId,
        ownerId,
        selectedMethods: Array.isArray(snap.methodology.selectedMethods) ? snap.methodology.selectedMethods : [],
        objectiveFocus: snap.methodology.objectiveFocus ?? "application",
        learnerLevel: snap.methodology.learnerLevel ?? "intermediate",
        contentNature: snap.methodology.contentNature ?? "applied",
        contextConstraints: snap.methodology.contextConstraints ?? "",
        rationale: snap.methodology.rationale ?? ""
      }).onConflictDoUpdate({
        target: schema_exports.instructionalMethodologies.projectId,
        set: {
          selectedMethods: Array.isArray(snap.methodology.selectedMethods) ? snap.methodology.selectedMethods : [],
          objectiveFocus: snap.methodology.objectiveFocus ?? "application",
          learnerLevel: snap.methodology.learnerLevel ?? "intermediate",
          contentNature: snap.methodology.contentNature ?? "applied",
          contextConstraints: snap.methodology.contextConstraints ?? "",
          rationale: snap.methodology.rationale ?? "",
          updatedAt: /* @__PURE__ */ new Date()
        }
      });
    }
    if (Array.isArray(snap.contentSections)) {
      await tx.delete(schema_exports.learningContentSections).where(
        and21(
          eq22(schema_exports.learningContentSections.projectId, projectId),
          eq22(schema_exports.learningContentSections.ownerId, ownerId)
        )
      );
      for (const sec of snap.contentSections) {
        if (!sec.heading) continue;
        await tx.insert(schema_exports.learningContentSections).values({
          projectId,
          ownerId,
          heading: sec.heading,
          explanation: sec.explanation ?? "",
          example: sec.example ?? "",
          keyTakeaway: sec.keyTakeaway ?? "",
          sortOrder: sec.sortOrder ?? 0
        });
      }
    }
    if (Array.isArray(snap.activities)) {
      await tx.delete(schema_exports.learningActivities).where(
        and21(
          eq22(schema_exports.learningActivities.projectId, projectId),
          eq22(schema_exports.learningActivities.ownerId, ownerId)
        )
      );
      for (const act of snap.activities) {
        if (!act.title) continue;
        await tx.insert(schema_exports.learningActivities).values({
          projectId,
          ownerId,
          category: act.category ?? "classroom",
          title: act.title,
          durationMinutes: Math.max(0, Number(act.durationMinutes ?? 0)),
          instructions: act.instructions ?? "",
          facilitationNotes: act.facilitationNotes ?? "",
          expectedOutput: act.expectedOutput ?? "",
          resources: Array.isArray(act.resources) ? act.resources : [],
          sortOrder: act.sortOrder ?? 0
        });
      }
    }
    if (Array.isArray(snap.assessments)) {
      await tx.delete(schema_exports.assessments).where(
        and21(eq22(schema_exports.assessments.projectId, projectId), eq22(schema_exports.assessments.ownerId, ownerId))
      );
      for (const a of snap.assessments) {
        if (!a.title) continue;
        await tx.insert(schema_exports.assessments).values({
          projectId,
          ownerId,
          type: a.type === "diagnostic" || a.type === "summative" ? a.type : "formative",
          title: a.title,
          linkedOutcome: a.linkedOutcome ?? "",
          timing: a.timing ?? "",
          weightPercent: Math.max(0, Math.min(100, Number(a.weightPercent ?? 0))),
          instructions: a.instructions ?? "",
          criteria: a.criteria ?? "",
          sortOrder: a.sortOrder ?? 0
        });
      }
    }
    if (Array.isArray(snap.qualityReviews)) {
      for (const qr of snap.qualityReviews) {
        if (!qr.categoryKey) continue;
        await tx.insert(schema_exports.qualityReviews).values({
          projectId,
          ownerId,
          categoryKey: qr.categoryKey,
          status: qr.status ?? "not-reviewed",
          evidenceNotes: qr.evidenceNotes ?? ""
        }).onConflictDoUpdate({
          target: [schema_exports.qualityReviews.projectId, schema_exports.qualityReviews.categoryKey],
          set: {
            status: qr.status ?? "not-reviewed",
            evidenceNotes: qr.evidenceNotes ?? "",
            updatedAt: /* @__PURE__ */ new Date()
          }
        });
      }
    }
    return { project: restoredProject, backupVersion };
  });
}

// server/services/workspaceSyncService.ts
var UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
var NUMERIC_ID_REGEX = /^\d+$/;
function parseDurationMinutes(raw) {
  const value = raw.trim().toLowerCase();
  if (!value) return 0;
  const numMatch = value.match(/(\d+(?:[.,]\d+)?)/);
  if (!numMatch) return 0;
  const num = Number.parseFloat(numMatch[1].replace(",", "."));
  if (!Number.isFinite(num) || num < 0) return 0;
  if (/\b(week|weeks|semaine|semaines|أسبوع|أسابيع)\b/.test(value)) {
    return Math.round(num * 60 * 3);
  }
  if (/\b(day|days|jour|jours|يوم|أيام)\b/.test(value)) {
    return Math.round(num * 60 * 6);
  }
  if (/\b(hour|hours|hr|hrs|heure|heures|h|ساعة|ساعات)\b/.test(value)) {
    return Math.round(num * 60);
  }
  return Math.min(1e5, Math.round(num));
}
function parseWeightPercent(raw) {
  const match = raw.trim().match(/(\d+(?:[.,]\d+)?)/);
  if (!match) return 0;
  const num = Math.round(Number.parseFloat(match[1].replace(",", ".")));
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(100, num));
}
function deriveActionVerb(level, statement) {
  const trimmedLevel = level.trim();
  if (trimmedLevel) return trimmedLevel.slice(0, 60);
  const firstWord = statement.trim().split(/\s+/)[0] ?? "";
  return firstWord ? firstWord.replace(/[^\p{L}\p{N}-]/gu, "").slice(0, 60) : "Apply";
}
function mapModalityToCategory(modality) {
  if (modality === "face_to_face") return "classroom";
  return modality;
}
var WORKSPACE_CONTENT_HEADINGS = {
  keyConcepts: "Key Concepts",
  readingGuide: "Reading Guide",
  terminologyNotes: "Terminology Notes"
};
var WORKSPACE_QUALITY_KEYS = [
  "alignmentVerified",
  "outcomesMeasurable",
  "accessibilityReviewed",
  "cognitiveLoadBalanced",
  "assessmentFair"
];
async function syncWorkspaceStages(projectId, ownerId, input) {
  const existingProject = await assertProjectOwner(projectId, ownerId);
  const dirty = new Set(input.dirtyStages);
  await withTransaction("workspaceSyncService.syncWorkspaceStages", async (tx) => {
    const prevConcept = existingProject.conceptData && typeof existingProject.conceptData === "object" ? existingProject.conceptData : {};
    const prevNeedsMeta = existingProject.needsAnalysisData && typeof existingProject.needsAnalysisData === "object" ? existingProject.needsAnalysisData : {};
    const mergedConcept = {
      ...prevConcept,
      stages: input.stages,
      problemStatement: input.stages.concept.problemStatement,
      pedagogicalRationale: input.stages.concept.pedagogicalRationale,
      scopeBoundaries: input.stages.concept.scopeBoundaries,
      ...dirty.has("concept") || !prevConcept["learningProblem"] ? { learningProblem: input.stages.concept.problemStatement.trim() } : {},
      ...dirty.has("concept") || !prevConcept["intendedTransformation"] ? { intendedTransformation: input.stages.concept.pedagogicalRationale.trim() } : {}
    };
    const mergedNeedsMeta = {
      ...prevNeedsMeta,
      ...input.stages.needs_analysis
    };
    await tx.update(schema_exports.learningProjects).set({
      ...input.status ? { status: input.status } : {},
      ...input.progressPercent !== void 0 ? { progressPercent: input.progressPercent } : {},
      ...input.currentStage ? { currentStage: input.currentStage } : {},
      conceptData: mergedConcept,
      needsAnalysisData: mergedNeedsMeta,
      updatedAt: /* @__PURE__ */ new Date()
    }).where(
      and22(eq23(schema_exports.learningProjects.id, projectId), eq23(schema_exports.learningProjects.ownerId, ownerId))
    );
    const [existingNeeds] = await tx.select({ id: schema_exports.needsAnalyses.id }).from(schema_exports.needsAnalyses).where(
      and22(
        eq23(schema_exports.needsAnalyses.projectId, projectId),
        eq23(schema_exports.needsAnalyses.ownerId, ownerId)
      )
    ).limit(1);
    if (dirty.has("needs_analysis") || !existingNeeds) {
      const learnerProfile = input.brief?.targetAudience ?? existingProject.targetAudience ?? "";
      const constraints = input.brief?.constraints ?? existingProject.learningConstraints ?? "";
      const availableResources = input.brief?.availableResources ?? existingProject.availableResources ?? "";
      await tx.insert(schema_exports.needsAnalyses).values({
        projectId,
        ownerId,
        learnerProfile,
        priorKnowledge: input.stages.needs_analysis.priorMastery,
        learningGaps: input.stages.needs_analysis.learnerChallenges,
        learningContext: input.stages.needs_analysis.contextualFactors,
        constraints,
        availableResources
      }).onConflictDoUpdate({
        target: schema_exports.needsAnalyses.projectId,
        set: {
          learnerProfile,
          priorKnowledge: input.stages.needs_analysis.priorMastery,
          learningGaps: input.stages.needs_analysis.learnerChallenges,
          learningContext: input.stages.needs_analysis.contextualFactors,
          constraints,
          availableResources,
          updatedAt: /* @__PURE__ */ new Date()
        }
      });
    }
    if (dirty.has("objectives")) {
      const existingRows = await tx.select({ id: schema_exports.learningObjectives.id }).from(schema_exports.learningObjectives).where(
        and22(
          eq23(schema_exports.learningObjectives.projectId, projectId),
          eq23(schema_exports.learningObjectives.ownerId, ownerId)
        )
      );
      const existingIds = new Set(existingRows.map((r) => r.id));
      const keptIds = [];
      for (let idx = 0; idx < input.stages.objectives.items.length; idx += 1) {
        const item = input.stages.objectives.items[idx];
        const statement = item.statement.trim();
        const criteria = item.measurableEvidence.trim();
        if (!statement && !criteria) continue;
        const actionVerb = deriveActionVerb(item.level, statement);
        const numericId = item.id && NUMERIC_ID_REGEX.test(item.id) ? Number(item.id) : null;
        if (numericId !== null && existingIds.has(numericId)) {
          keptIds.push(numericId);
          await tx.update(schema_exports.learningObjectives).set({
            actionVerb,
            expectedPerformance: statement || criteria,
            criteriaForSuccess: criteria,
            statement: statement || criteria,
            sortOrder: idx,
            updatedAt: /* @__PURE__ */ new Date()
          }).where(
            and22(
              eq23(schema_exports.learningObjectives.id, numericId),
              eq23(schema_exports.learningObjectives.projectId, projectId),
              eq23(schema_exports.learningObjectives.ownerId, ownerId)
            )
          );
        } else {
          const [inserted] = await tx.insert(schema_exports.learningObjectives).values({
            projectId,
            ownerId,
            domain: "cognitive",
            actionVerb,
            expectedPerformance: statement || criteria,
            criteriaForSuccess: criteria,
            statement: statement || criteria,
            sortOrder: idx
          }).returning({ id: schema_exports.learningObjectives.id });
          if (inserted) keptIds.push(inserted.id);
        }
      }
      if (keptIds.length === 0) {
        if (existingIds.size > 0) {
          await tx.delete(schema_exports.learningObjectives).where(
            and22(
              eq23(schema_exports.learningObjectives.projectId, projectId),
              eq23(schema_exports.learningObjectives.ownerId, ownerId)
            )
          );
        }
      } else {
        await tx.delete(schema_exports.learningObjectives).where(
          and22(
            eq23(schema_exports.learningObjectives.projectId, projectId),
            eq23(schema_exports.learningObjectives.ownerId, ownerId),
            notInArray(schema_exports.learningObjectives.id, keptIds)
          )
        );
      }
    }
    if (dirty.has("architecture")) {
      const existingMods = await tx.select({ id: schema_exports.courseModules.id }).from(schema_exports.courseModules).where(
        and22(
          eq23(schema_exports.courseModules.projectId, projectId),
          eq23(schema_exports.courseModules.ownerId, ownerId)
        )
      );
      const existingIds = new Set(existingMods.map((r) => r.id));
      const keptIds = [];
      for (let idx = 0; idx < input.stages.architecture.modules.length; idx += 1) {
        const mod = input.stages.architecture.modules[idx];
        const title = mod.title.trim();
        if (!title) continue;
        const durationMinutes = parseDurationMinutes(mod.duration);
        const isExistingUuid = Boolean(mod.id && UUID_REGEX.test(mod.id) && existingIds.has(mod.id));
        if (isExistingUuid && mod.id) {
          keptIds.push(mod.id);
          await tx.update(schema_exports.courseModules).set({
            title,
            description: mod.focus.trim(),
            estimatedDurationMinutes: durationMinutes,
            sequenceOrder: idx,
            updatedAt: /* @__PURE__ */ new Date()
          }).where(
            and22(
              eq23(schema_exports.courseModules.id, mod.id),
              eq23(schema_exports.courseModules.projectId, projectId),
              eq23(schema_exports.courseModules.ownerId, ownerId)
            )
          );
        } else {
          const [inserted] = await tx.insert(schema_exports.courseModules).values({
            projectId,
            ownerId,
            title,
            description: mod.focus.trim(),
            estimatedDurationMinutes: durationMinutes,
            sequenceOrder: idx
          }).returning({ id: schema_exports.courseModules.id });
          if (inserted) keptIds.push(inserted.id);
        }
      }
      const removedIds = existingMods.map((m) => m.id).filter((id) => !keptIds.includes(id));
      if (removedIds.length > 0) {
        const sessionsOnRemoved = await tx.select({ moduleId: schema_exports.courseSessions.moduleId }).from(schema_exports.courseSessions).where(
          and22(
            eq23(schema_exports.courseSessions.projectId, projectId),
            eq23(schema_exports.courseSessions.ownerId, ownerId),
            inArray(schema_exports.courseSessions.moduleId, removedIds)
          )
        );
        const protectedIds = new Set(sessionsOnRemoved.map((s) => s.moduleId));
        const safeToDelete = removedIds.filter((id) => !protectedIds.has(id));
        if (safeToDelete.length > 0) {
          await tx.delete(schema_exports.courseModules).where(
            and22(
              eq23(schema_exports.courseModules.projectId, projectId),
              eq23(schema_exports.courseModules.ownerId, ownerId),
              inArray(schema_exports.courseModules.id, safeToDelete)
            )
          );
        }
      }
    }
    if (dirty.has("methodology")) {
      const m = input.stages.methodology;
      const parts = [];
      if (m.primaryStrategy.trim()) parts.push(`Primary strategy: ${m.primaryStrategy.trim()}`);
      if (m.facilitationNotes.trim()) parts.push(`Facilitation: ${m.facilitationNotes.trim()}`);
      if (m.inclusionStrategy.trim()) parts.push(`Inclusion: ${m.inclusionStrategy.trim()}`);
      const rationale = parts.join("\n\n");
      const [existingMethod] = await tx.select().from(schema_exports.instructionalMethodologies).where(
        and22(
          eq23(schema_exports.instructionalMethodologies.projectId, projectId),
          eq23(schema_exports.instructionalMethodologies.ownerId, ownerId)
        )
      ).limit(1);
      await tx.insert(schema_exports.instructionalMethodologies).values({
        projectId,
        ownerId,
        selectedMethods: existingMethod?.selectedMethods ?? [],
        objectiveFocus: existingMethod?.objectiveFocus ?? "application",
        learnerLevel: existingMethod?.learnerLevel ?? "intermediate",
        contentNature: existingMethod?.contentNature ?? "applied",
        contextConstraints: existingMethod?.contextConstraints ?? existingProject.learningConstraints ?? "",
        rationale
      }).onConflictDoUpdate({
        target: schema_exports.instructionalMethodologies.projectId,
        set: {
          rationale,
          updatedAt: /* @__PURE__ */ new Date()
        }
      });
    }
    if (dirty.has("content")) {
      const existingSections = await tx.select().from(schema_exports.learningContentSections).where(
        and22(
          eq23(schema_exports.learningContentSections.projectId, projectId),
          eq23(schema_exports.learningContentSections.ownerId, ownerId)
        )
      );
      const byHeading = new Map(existingSections.map((s) => [s.heading, s]));
      const entries = [
        {
          heading: WORKSPACE_CONTENT_HEADINGS.keyConcepts,
          value: input.stages.content.keyConcepts.trim(),
          order: 0
        },
        {
          heading: WORKSPACE_CONTENT_HEADINGS.readingGuide,
          value: input.stages.content.readingGuide.trim(),
          order: 1
        },
        {
          heading: WORKSPACE_CONTENT_HEADINGS.terminologyNotes,
          value: input.stages.content.terminologyNotes.trim(),
          order: 2
        }
      ];
      for (const entry of entries) {
        const match = byHeading.get(entry.heading);
        if (match && entry.value) {
          await tx.update(schema_exports.learningContentSections).set({
            explanation: entry.value,
            sortOrder: entry.order,
            updatedAt: /* @__PURE__ */ new Date()
          }).where(
            and22(
              eq23(schema_exports.learningContentSections.id, match.id),
              eq23(schema_exports.learningContentSections.projectId, projectId),
              eq23(schema_exports.learningContentSections.ownerId, ownerId)
            )
          );
        } else if (!match && entry.value) {
          await tx.insert(schema_exports.learningContentSections).values({
            projectId,
            ownerId,
            heading: entry.heading,
            explanation: entry.value,
            sortOrder: entry.order
          });
        } else if (match && !entry.value) {
          await tx.delete(schema_exports.learningContentSections).where(
            and22(
              eq23(schema_exports.learningContentSections.id, match.id),
              eq23(schema_exports.learningContentSections.projectId, projectId),
              eq23(schema_exports.learningContentSections.ownerId, ownerId)
            )
          );
        }
      }
    }
    if (dirty.has("activities")) {
      const existingRows = await tx.select({ id: schema_exports.learningActivities.id }).from(schema_exports.learningActivities).where(
        and22(
          eq23(schema_exports.learningActivities.projectId, projectId),
          eq23(schema_exports.learningActivities.ownerId, ownerId)
        )
      );
      const existingIds = new Set(existingRows.map((r) => r.id));
      const keptIds = [];
      for (let idx = 0; idx < input.stages.activities.items.length; idx += 1) {
        const item = input.stages.activities.items[idx];
        const title = item.title.trim();
        if (!title) continue;
        const category = mapModalityToCategory(item.modality);
        const durationMinutes = parseDurationMinutes(item.duration);
        const instructions = item.instructions.trim();
        const numericId = item.id && NUMERIC_ID_REGEX.test(item.id) ? Number(item.id) : null;
        if (numericId !== null && existingIds.has(numericId)) {
          keptIds.push(numericId);
          await tx.update(schema_exports.learningActivities).set({
            title,
            category,
            durationMinutes,
            instructions,
            sortOrder: idx,
            updatedAt: /* @__PURE__ */ new Date()
          }).where(
            and22(
              eq23(schema_exports.learningActivities.id, numericId),
              eq23(schema_exports.learningActivities.projectId, projectId),
              eq23(schema_exports.learningActivities.ownerId, ownerId)
            )
          );
        } else {
          const [inserted] = await tx.insert(schema_exports.learningActivities).values({
            projectId,
            ownerId,
            title,
            category,
            durationMinutes,
            instructions,
            sortOrder: idx
          }).returning({ id: schema_exports.learningActivities.id });
          if (inserted) keptIds.push(inserted.id);
        }
      }
      if (keptIds.length === 0) {
        if (existingIds.size > 0) {
          await tx.delete(schema_exports.learningActivities).where(
            and22(
              eq23(schema_exports.learningActivities.projectId, projectId),
              eq23(schema_exports.learningActivities.ownerId, ownerId)
            )
          );
        }
      } else {
        await tx.delete(schema_exports.learningActivities).where(
          and22(
            eq23(schema_exports.learningActivities.projectId, projectId),
            eq23(schema_exports.learningActivities.ownerId, ownerId),
            notInArray(schema_exports.learningActivities.id, keptIds)
          )
        );
      }
    }
    if (dirty.has("assessment")) {
      const existingRows = await tx.select({ id: schema_exports.assessments.id }).from(schema_exports.assessments).where(
        and22(
          eq23(schema_exports.assessments.projectId, projectId),
          eq23(schema_exports.assessments.ownerId, ownerId)
        )
      );
      const existingIds = new Set(existingRows.map((r) => r.id));
      const keptIds = [];
      for (let idx = 0; idx < input.stages.assessment.items.length; idx += 1) {
        const item = input.stages.assessment.items[idx];
        const title = item.title.trim();
        if (!title) continue;
        const weightPercent = parseWeightPercent(item.weight);
        const criteria = item.criteria.trim();
        const numericId = item.id && NUMERIC_ID_REGEX.test(item.id) ? Number(item.id) : null;
        if (numericId !== null && existingIds.has(numericId)) {
          keptIds.push(numericId);
          await tx.update(schema_exports.assessments).set({
            title,
            type: item.type,
            weightPercent,
            criteria,
            sortOrder: idx,
            updatedAt: /* @__PURE__ */ new Date()
          }).where(
            and22(
              eq23(schema_exports.assessments.id, numericId),
              eq23(schema_exports.assessments.projectId, projectId),
              eq23(schema_exports.assessments.ownerId, ownerId)
            )
          );
        } else {
          const [inserted] = await tx.insert(schema_exports.assessments).values({
            projectId,
            ownerId,
            title,
            type: item.type,
            weightPercent,
            criteria,
            sortOrder: idx
          }).returning({ id: schema_exports.assessments.id });
          if (inserted) keptIds.push(inserted.id);
        }
      }
      if (keptIds.length === 0) {
        if (existingIds.size > 0) {
          await tx.delete(schema_exports.assessments).where(
            and22(
              eq23(schema_exports.assessments.projectId, projectId),
              eq23(schema_exports.assessments.ownerId, ownerId)
            )
          );
        }
      } else {
        await tx.delete(schema_exports.assessments).where(
          and22(
            eq23(schema_exports.assessments.projectId, projectId),
            eq23(schema_exports.assessments.ownerId, ownerId),
            notInArray(schema_exports.assessments.id, keptIds)
          )
        );
      }
    }
    if (dirty.has("quality")) {
      const notes = input.stages.quality.reviewNotes.trim();
      for (const checkKey of WORKSPACE_QUALITY_KEYS) {
        const checked = Boolean(input.stages.quality.checks[checkKey]);
        const categoryKey = `workspace.${checkKey}`;
        const status3 = checked ? "meets-standard" : "not-reviewed";
        await tx.insert(schema_exports.qualityReviews).values({
          projectId,
          ownerId,
          categoryKey,
          status: status3,
          evidenceNotes: notes
        }).onConflictDoUpdate({
          target: [schema_exports.qualityReviews.projectId, schema_exports.qualityReviews.categoryKey],
          set: {
            status: status3,
            evidenceNotes: notes,
            updatedAt: /* @__PURE__ */ new Date()
          }
        });
      }
    }
  });
  const version = await createVersionSnapshot(
    projectId,
    ownerId,
    input.versionLabel?.trim() || "Workspace update"
  );
  const workspace2 = await getProjectWorkspace(projectId, ownerId);
  return {
    version,
    workspace: workspace2
  };
}

// server/controllers/projectController.ts
async function list10(req, res) {
  const ownerId = getRequiredUserId(req);
  const query = res.locals["query"] ?? {};
  const result = await listProjects(ownerId, {
    status: query.status,
    limit: query.limit ?? 50,
    offset: query.offset ?? 0
  });
  res.status(200).json(result);
}
async function summary(req, res) {
  const ownerId = getRequiredUserId(req);
  const stats = await getDashboardSummary(ownerId);
  res.status(200).json({ summary: stats });
}
async function getById(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const project = await getProjectById(projectId, ownerId);
  res.status(200).json({ project });
}
async function workspace(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const data = await getProjectWorkspace(projectId, ownerId);
  res.status(200).json({ workspace: data });
}
async function syncWorkspace(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const result = await syncWorkspaceStages(projectId, ownerId, req.body);
  res.status(200).json(result);
}
async function create9(req, res) {
  const ownerId = getRequiredUserId(req);
  const project = await createProject(ownerId, req.body);
  res.status(201).json({ project });
}
async function update7(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const project = await updateProject(projectId, ownerId, req.body);
  res.status(200).json({ project });
}
async function archive(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const project = await archiveProject(projectId, ownerId);
  res.status(200).json({ project });
}
async function duplicate(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const project = await duplicateProject(projectId, ownerId);
  res.status(201).json({ project });
}
async function remove8(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  await deleteProject(projectId, ownerId);
  res.status(204).end();
}

// server/services/qualityService.ts
init_client();
init_projectService();
import { and as and23, asc as asc12, eq as eq24 } from "drizzle-orm";
async function listQualityReviews(projectId, ownerId) {
  await assertProjectOwner(projectId, ownerId);
  try {
    return await db.select().from(schema_exports.qualityReviews).where(
      and23(
        eq24(schema_exports.qualityReviews.projectId, projectId),
        eq24(schema_exports.qualityReviews.ownerId, ownerId)
      )
    ).orderBy(asc12(schema_exports.qualityReviews.categoryKey));
  } catch (err) {
    handleDbError("qualityService.listQualityReviews", err);
  }
}
async function upsertQualityReviews(projectId, ownerId, items) {
  await assertProjectOwner(projectId, ownerId);
  return withTransaction("qualityService.upsertQualityReviews", async (tx) => {
    const saved = [];
    for (const item of items) {
      const [row] = await tx.insert(schema_exports.qualityReviews).values({
        projectId,
        ownerId,
        categoryKey: item.categoryKey,
        status: item.status,
        evidenceNotes: item.evidenceNotes ?? ""
      }).onConflictDoUpdate({
        target: [schema_exports.qualityReviews.projectId, schema_exports.qualityReviews.categoryKey],
        set: {
          status: item.status,
          evidenceNotes: item.evidenceNotes ?? "",
          updatedAt: /* @__PURE__ */ new Date()
        }
      }).returning();
      if (row) saved.push(row);
    }
    return saved;
  });
}

// server/controllers/qualityController.ts
async function list11(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const reviews = await listQualityReviews(projectId, ownerId);
  res.status(200).json({ reviews });
}
async function put3(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const { items } = req.body;
  const reviews = await upsertQualityReviews(projectId, ownerId, items);
  res.status(200).json({ reviews });
}

// server/controllers/resourceController.ts
async function list12(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const resources = await listResources(projectId, ownerId);
  res.status(200).json({ resources });
}
async function getById2(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const id = Number(req.params["id"]);
  const resource = await getResourceById(projectId, id, ownerId);
  res.status(200).json({ resource });
}
async function create10(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const resource = await createResource(projectId, ownerId, req.body);
  res.status(201).json({ resource });
}
async function update8(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const id = Number(req.params["id"]);
  const resource = await updateResource(projectId, id, ownerId, req.body);
  res.status(200).json({ resource });
}
async function remove9(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const id = Number(req.params["id"]);
  await deleteResource(projectId, id, ownerId);
  res.status(204).end();
}

// server/controllers/versionController.ts
async function list13(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const versions = await listVersions(projectId, ownerId);
  res.status(200).json({ versions });
}
async function getById3(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const id = Number(req.params["id"]);
  const version = await getVersionById(projectId, id, ownerId);
  res.status(200).json({ version });
}
async function create11(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const { label } = req.body;
  const version = await createVersionSnapshot(projectId, ownerId, label);
  res.status(201).json({ version });
}
async function restore(req, res) {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params["projectId"]);
  const id = Number(req.params["id"]);
  const result = await restoreVersionSnapshot(projectId, id, ownerId);
  res.status(200).json(result);
}

// server/validators/activities.ts
import { z as z14 } from "zod";
var createActivitySchema = z14.object({
  category: shortTextSchema.optional(),
  title: z14.string().trim().min(1, "Title is required.").max(240),
  durationMinutes: z14.number().int().min(0).max(1e4).optional(),
  instructions: longTextSchema.optional(),
  facilitationNotes: longTextSchema.optional(),
  expectedOutput: longTextSchema.optional(),
  sortOrder: z14.number().int().min(0).max(1e5).optional()
}).strict();
var updateActivitySchema = createActivitySchema.partial().strict();

// server/validators/architecture.ts
import { z as z15 } from "zod";
var architectureNodeTypeSchema = z15.enum(["module", "unit", "session", "topic"]);
var createArchitectureItemSchema = z15.object({
  parentId: z15.number().int().positive().nullable().optional(),
  nodeType: architectureNodeTypeSchema,
  title: z15.string().trim().min(1, "Title is required.").max(240),
  outcome: longTextSchema.optional(),
  durationMinutes: z15.number().int().min(0).max(1e5).optional(),
  sortOrder: z15.number().int().min(0).max(1e5).optional()
}).strict();
var updateArchitectureItemSchema = createArchitectureItemSchema.partial().strict();

// server/validators/assessments.ts
import { z as z16 } from "zod";
var assessmentTypeSchema = z16.enum(["diagnostic", "formative", "summative"]);
var createAssessmentSchema = z16.object({
  type: assessmentTypeSchema.optional(),
  title: z16.string().trim().min(1, "Title is required.").max(240),
  linkedOutcome: shortTextSchema.optional(),
  timing: shortTextSchema.optional(),
  weightPercent: z16.number().int().min(0).max(100).optional(),
  criteria: longTextSchema.optional(),
  sortOrder: z16.number().int().min(0).max(1e5).optional()
}).strict();
var updateAssessmentSchema = createAssessmentSchema.partial().strict();

// server/validators/content.ts
import { z as z17 } from "zod";
var createContentSectionSchema = z17.object({
  heading: z17.string().trim().min(1, "Heading is required.").max(240),
  explanation: longTextSchema.optional(),
  example: longTextSchema.optional(),
  keyTakeaway: longTextSchema.optional(),
  sortOrder: z17.number().int().min(0).max(1e5).optional()
}).strict();
var updateContentSectionSchema = createContentSectionSchema.partial().strict();

// server/validators/improvements.ts
import { z as z18 } from "zod";
var entryTypeSchema = z18.enum(["feedback", "improvement"]);
var prioritySchema = z18.enum(["low", "medium", "high"]);
var improvementStatusSchema = z18.enum(["planned", "in-progress", "completed", "deferred"]);
var createImprovementSchema = z18.object({
  entryType: entryTypeSchema.optional(),
  source: shortTextSchema.optional(),
  title: z18.string().trim().min(1, "Title is required.").max(240),
  targetArea: shortTextSchema.optional(),
  priority: prioritySchema.optional(),
  status: improvementStatusSchema.optional(),
  observation: longTextSchema.optional(),
  reflection: longTextSchema.optional(),
  decision: longTextSchema.optional()
}).strict();
var updateImprovementSchema = createImprovementSchema.partial().strict();

// server/validators/methodology.ts
import { z as z19 } from "zod";
var upsertMethodologySchema = z19.object({
  selectedMethods: z19.array(z19.string().trim().min(1).max(120)).max(50).optional(),
  objectiveFocus: shortTextSchema.optional(),
  learnerLevel: shortTextSchema.optional(),
  contentNature: shortTextSchema.optional(),
  contextConstraints: longTextSchema.optional(),
  rationale: longTextSchema.optional()
}).strict();

// server/validators/objectives.ts
import { z as z20 } from "zod";
var objectiveDomainSchema = z20.enum(["cognitive", "affective", "psychomotor"]);
var createObjectiveSchema = z20.object({
  domain: objectiveDomainSchema.optional(),
  actionVerb: z20.string().trim().min(1, "Action verb is required.").max(120),
  expectedPerformance: z20.string().trim().min(1, "Expected performance is required.").max(1e3),
  conditions: shortTextSchema.optional(),
  criteriaForSuccess: shortTextSchema.optional(),
  statement: longTextSchema.optional(),
  sortOrder: z20.number().int().min(0).max(1e5).optional()
}).strict();
var updateObjectiveSchema = createObjectiveSchema.partial().strict();

// server/validators/projects.ts
import { z as z21 } from "zod";
var deliveryFormatSchema = z21.enum(["face-to-face", "online", "blended"]);
var projectStatusSchema = z21.enum(["draft", "active", "in-review", "completed", "archived"]);
var learningStageSchema = z21.enum([
  "concept",
  "needs-analysis",
  "learning-objectives",
  "course-architecture",
  "methodology",
  "content",
  "activities",
  "assessment",
  "quality-review"
]);
var createProjectSchema = z21.object({
  title: z21.string().trim().min(2, "Project title is required.").max(200),
  subject: shortTextSchema.optional(),
  description: longTextSchema.optional(),
  targetAudience: shortTextSchema.optional(),
  educationLevel: shortTextSchema.optional(),
  learnerCount: z21.number().int().min(0).max(1e5).optional(),
  deliveryFormat: deliveryFormatSchema.optional(),
  duration: shortTextSchema.optional(),
  instructionLanguage: languageCodeSchema.optional(),
  educationalContext: longTextSchema.optional(),
  prerequisites: longTextSchema.optional(),
  availableResources: longTextSchema.optional(),
  learningConstraints: longTextSchema.optional(),
  status: projectStatusSchema.optional(),
  progressPercent: z21.number().int().min(0).max(100).optional(),
  currentStage: learningStageSchema.optional(),
  conceptData: jsonObjectSchema.optional(),
  needsAnalysisData: jsonObjectSchema.optional()
}).strict();
var updateProjectSchema = createProjectSchema.partial().strict();
var listProjectsQuerySchema = z21.object({
  status: projectStatusSchema.optional(),
  limit: z21.coerce.number().int().min(1).max(100).default(50),
  offset: z21.coerce.number().int().min(0).default(0)
});
var workspaceStageKeySchema = z21.enum([
  "concept",
  "needs_analysis",
  "objectives",
  "architecture",
  "methodology",
  "content",
  "activities",
  "assessment",
  "quality"
]);
var syncWorkspaceSchema = z21.object({
  status: projectStatusSchema.optional(),
  progressPercent: z21.number().int().min(0).max(100).optional(),
  currentStage: learningStageSchema.optional(),
  versionLabel: shortTextSchema.optional(),
  dirtyStages: z21.array(workspaceStageKeySchema).max(9).default([]),
  brief: z21.object({
    targetAudience: shortTextSchema.optional(),
    constraints: longTextSchema.optional(),
    availableResources: longTextSchema.optional()
  }).strict().optional(),
  stages: z21.object({
    concept: z21.object({
      problemStatement: longTextSchema,
      pedagogicalRationale: longTextSchema,
      scopeBoundaries: longTextSchema
    }).strict(),
    needs_analysis: z21.object({
      learnerChallenges: longTextSchema,
      priorMastery: longTextSchema,
      contextualFactors: longTextSchema,
      successIndicators: longTextSchema
    }).strict(),
    objectives: z21.object({
      overarchingGoal: longTextSchema,
      items: z21.array(
        z21.object({
          id: z21.string().max(120).optional(),
          statement: longTextSchema,
          level: shortTextSchema,
          measurableEvidence: longTextSchema
        }).strict()
      ).max(100)
    }).strict(),
    architecture: z21.object({
      sequencingApproach: longTextSchema,
      modules: z21.array(
        z21.object({
          id: z21.string().max(120).optional(),
          title: shortTextSchema,
          duration: shortTextSchema,
          focus: longTextSchema
        }).strict()
      ).max(100)
    }).strict(),
    methodology: z21.object({
      primaryStrategy: longTextSchema,
      facilitationNotes: longTextSchema,
      inclusionStrategy: longTextSchema
    }).strict(),
    content: z21.object({
      keyConcepts: longTextSchema,
      readingGuide: longTextSchema,
      terminologyNotes: longTextSchema
    }).strict(),
    activities: z21.object({
      engagementApproach: longTextSchema,
      items: z21.array(
        z21.object({
          id: z21.string().max(120).optional(),
          title: shortTextSchema,
          modality: z21.enum(["face_to_face", "online", "blended"]),
          duration: shortTextSchema,
          instructions: longTextSchema
        }).strict()
      ).max(100)
    }).strict(),
    assessment: z21.object({
      alignmentSummary: longTextSchema,
      feedbackApproach: longTextSchema,
      items: z21.array(
        z21.object({
          id: z21.string().max(120).optional(),
          title: shortTextSchema,
          type: z21.enum(["diagnostic", "formative", "summative"]),
          weight: shortTextSchema,
          criteria: longTextSchema
        }).strict()
      ).max(100)
    }).strict(),
    quality: z21.object({
      checks: z21.object({
        alignmentVerified: z21.boolean(),
        outcomesMeasurable: z21.boolean(),
        accessibilityReviewed: z21.boolean(),
        cognitiveLoadBalanced: z21.boolean(),
        assessmentFair: z21.boolean()
      }).strict(),
      reviewNotes: longTextSchema
    }).strict()
  }).strict()
}).strict();

// server/validators/quality.ts
import { z as z22 } from "zod";
var qualityStatusSchema = z22.enum(["not-reviewed", "needs-revision", "meets-standard"]);
var qualityReviewItemSchema = z22.object({
  categoryKey: z22.string().trim().min(1).max(120),
  status: qualityStatusSchema,
  evidenceNotes: longTextSchema.optional()
}).strict();
var upsertQualityReviewsSchema = z22.object({
  items: z22.array(qualityReviewItemSchema).min(1).max(50)
}).strict();

// server/validators/resources.ts
import { z as z23 } from "zod";
var resourceStatusSchema = z23.enum(["draft", "in-review", "approved", "archived"]);
var createResourceSchema = z23.object({
  resourceType: z23.string().trim().min(1, "Resource type is required.").max(120),
  title: z23.string().trim().min(1, "Title is required.").max(240),
  targetAudience: shortTextSchema.optional(),
  language: languageCodeSchema.optional(),
  instructions: longTextSchema.optional(),
  status: resourceStatusSchema.optional(),
  filePath: z23.string().trim().max(500).optional(),
  content: z23.string().max(1e5).optional(),
  version: z23.number().int().min(1).max(1e4).optional(),
  fileId: z23.number().int().positive().nullable().optional()
}).strict();
var updateResourceSchema = createResourceSchema.partial().strict();

// server/validators/versions.ts
import { z as z24 } from "zod";
var createVersionSchema = z24.object({
  label: z24.string().trim().min(1, "Version label is required.").max(180)
}).strict();

// server/routes/projectRoutes.ts
var projectRouter = Router9();
projectRouter.use(...authenticate, generalUserRateLimit);
projectRouter.get("/", validateQuery(listProjectsQuerySchema), asyncHandler(list10));
projectRouter.get("/summary", asyncHandler(summary));
projectRouter.post("/", validateBody(createProjectSchema), asyncHandler(create9));
projectRouter.get(
  "/:projectId",
  validateParams(projectIdParamSchema),
  asyncHandler(getById)
);
projectRouter.patch(
  "/:projectId",
  validateParams(projectIdParamSchema),
  validateBody(updateProjectSchema),
  asyncHandler(update7)
);
projectRouter.get(
  "/:projectId/workspace",
  validateParams(projectIdParamSchema),
  asyncHandler(workspace)
);
projectRouter.put(
  "/:projectId/workspace/sync",
  validateParams(projectIdParamSchema),
  validateBody(syncWorkspaceSchema),
  asyncHandler(syncWorkspace)
);
projectRouter.post(
  "/:projectId/archive",
  validateParams(projectIdParamSchema),
  asyncHandler(archive)
);
projectRouter.post(
  "/:projectId/duplicate",
  heavyOpRateLimit,
  validateParams(projectIdParamSchema),
  asyncHandler(duplicate)
);
projectRouter.delete(
  "/:projectId",
  validateParams(projectIdParamSchema),
  asyncHandler(remove8)
);
projectRouter.get(
  "/:projectId/architecture",
  validateParams(projectIdParamSchema),
  asyncHandler(list5)
);
projectRouter.post(
  "/:projectId/architecture",
  validateParams(projectIdParamSchema),
  validateBody(createArchitectureItemSchema),
  asyncHandler(create4)
);
projectRouter.patch(
  "/:projectId/architecture/:id",
  validateParams(projectChildIdParamSchema),
  validateBody(updateArchitectureItemSchema),
  asyncHandler(update2)
);
projectRouter.delete(
  "/:projectId/architecture/:id",
  validateParams(projectChildIdParamSchema),
  asyncHandler(remove3)
);
projectRouter.get(
  "/:projectId/objectives",
  validateParams(projectIdParamSchema),
  asyncHandler(list9)
);
projectRouter.post(
  "/:projectId/objectives",
  validateParams(projectIdParamSchema),
  validateBody(createObjectiveSchema),
  asyncHandler(create8)
);
projectRouter.patch(
  "/:projectId/objectives/:id",
  validateParams(projectChildIdParamSchema),
  validateBody(updateObjectiveSchema),
  asyncHandler(update6)
);
projectRouter.delete(
  "/:projectId/objectives/:id",
  validateParams(projectChildIdParamSchema),
  asyncHandler(remove7)
);
projectRouter.get(
  "/:projectId/methodology",
  validateParams(projectIdParamSchema),
  asyncHandler(get)
);
projectRouter.put(
  "/:projectId/methodology",
  validateParams(projectIdParamSchema),
  validateBody(upsertMethodologySchema),
  asyncHandler(put2)
);
projectRouter.get(
  "/:projectId/content",
  validateParams(projectIdParamSchema),
  asyncHandler(list7)
);
projectRouter.post(
  "/:projectId/content",
  validateParams(projectIdParamSchema),
  validateBody(createContentSectionSchema),
  asyncHandler(create6)
);
projectRouter.patch(
  "/:projectId/content/:id",
  validateParams(projectChildIdParamSchema),
  validateBody(updateContentSectionSchema),
  asyncHandler(update4)
);
projectRouter.delete(
  "/:projectId/content/:id",
  validateParams(projectChildIdParamSchema),
  asyncHandler(remove5)
);
projectRouter.get(
  "/:projectId/activities",
  validateParams(projectIdParamSchema),
  asyncHandler(list4)
);
projectRouter.post(
  "/:projectId/activities",
  validateParams(projectIdParamSchema),
  validateBody(createActivitySchema),
  asyncHandler(create3)
);
projectRouter.patch(
  "/:projectId/activities/:id",
  validateParams(projectChildIdParamSchema),
  validateBody(updateActivitySchema),
  asyncHandler(update)
);
projectRouter.delete(
  "/:projectId/activities/:id",
  validateParams(projectChildIdParamSchema),
  asyncHandler(remove2)
);
projectRouter.get(
  "/:projectId/assessments",
  validateParams(projectIdParamSchema),
  asyncHandler(list6)
);
projectRouter.post(
  "/:projectId/assessments",
  validateParams(projectIdParamSchema),
  validateBody(createAssessmentSchema),
  asyncHandler(create5)
);
projectRouter.patch(
  "/:projectId/assessments/:id",
  validateParams(projectChildIdParamSchema),
  validateBody(updateAssessmentSchema),
  asyncHandler(update3)
);
projectRouter.delete(
  "/:projectId/assessments/:id",
  validateParams(projectChildIdParamSchema),
  asyncHandler(remove4)
);
projectRouter.get(
  "/:projectId/resources",
  validateParams(projectIdParamSchema),
  asyncHandler(list12)
);
projectRouter.get(
  "/:projectId/resources/:id",
  validateParams(projectChildIdParamSchema),
  asyncHandler(getById2)
);
projectRouter.post(
  "/:projectId/resources",
  validateParams(projectIdParamSchema),
  validateBody(createResourceSchema),
  asyncHandler(create10)
);
projectRouter.patch(
  "/:projectId/resources/:id",
  validateParams(projectChildIdParamSchema),
  validateBody(updateResourceSchema),
  asyncHandler(update8)
);
projectRouter.delete(
  "/:projectId/resources/:id",
  validateParams(projectChildIdParamSchema),
  asyncHandler(remove9)
);
projectRouter.get(
  "/:projectId/quality",
  validateParams(projectIdParamSchema),
  asyncHandler(list11)
);
projectRouter.put(
  "/:projectId/quality",
  validateParams(projectIdParamSchema),
  validateBody(upsertQualityReviewsSchema),
  asyncHandler(put3)
);
projectRouter.get(
  "/:projectId/improvements",
  validateParams(projectIdParamSchema),
  asyncHandler(list8)
);
projectRouter.post(
  "/:projectId/improvements",
  validateParams(projectIdParamSchema),
  validateBody(createImprovementSchema),
  asyncHandler(create7)
);
projectRouter.patch(
  "/:projectId/improvements/:id",
  validateParams(projectChildIdParamSchema),
  validateBody(updateImprovementSchema),
  asyncHandler(update5)
);
projectRouter.delete(
  "/:projectId/improvements/:id",
  validateParams(projectChildIdParamSchema),
  asyncHandler(remove6)
);
projectRouter.get(
  "/:projectId/versions",
  validateParams(projectIdParamSchema),
  asyncHandler(list13)
);
projectRouter.get(
  "/:projectId/versions/:id",
  validateParams(projectChildIdParamSchema),
  asyncHandler(getById3)
);
projectRouter.post(
  "/:projectId/versions",
  validateParams(projectIdParamSchema),
  validateBody(createVersionSchema),
  asyncHandler(create11)
);
projectRouter.post(
  "/:projectId/versions/:id/restore",
  heavyOpRateLimit,
  validateParams(projectChildIdParamSchema),
  asyncHandler(restore)
);

// server/routes/qualityAssuranceRoutes.ts
init_client();
import { and as and24, eq as eq25 } from "drizzle-orm";
import { Router as Router10 } from "express";
import { z as z25 } from "zod";
init_domainExtrasService();
init_projectService();
init_qualityAssuranceEngine();
init_errors();
var reportParamSchema = z25.object({
  projectId: positiveIntSchema,
  reportId: z25.string().uuid("Invalid report ID.")
});
var dependencyParamSchema = z25.object({
  projectId: positiveIntSchema,
  entryId: positiveIntSchema
});
var resolveDependencySchema = z25.object({
  status: z25.enum(["completed", "in-progress", "dismissed"]),
  decision: z25.string().max(1500).optional()
});
var qualityAssuranceRouter = Router10();
qualityAssuranceRouter.use(...authenticate);
qualityAssuranceRouter.get(
  "/projects/:projectId/analyze",
  qaAnalysisRateLimit,
  validateParams(projectIdParamSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params["projectId"]);
    const report = await analyzeProjectQuality(projectId, ownerId, { saveReport: false });
    res.status(200).json({ report });
  })
);
qualityAssuranceRouter.post(
  "/projects/:projectId/reports",
  qaAnalysisRateLimit,
  validateParams(projectIdParamSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params["projectId"]);
    const report = await analyzeProjectQuality(projectId, ownerId, { saveReport: true });
    res.status(201).json({ report });
  })
);
qualityAssuranceRouter.get(
  "/projects/:projectId/reports",
  validateParams(projectIdParamSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params["projectId"]);
    const reports = await listQualityReports(projectId, ownerId);
    res.status(200).json({ reports });
  })
);
qualityAssuranceRouter.get(
  "/projects/:projectId/reports/:reportId/export",
  exportRateLimit,
  validateParams(reportParamSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params["projectId"]);
    const reportId = String(req.params["reportId"]);
    await assertProjectOwner(projectId, ownerId);
    const [row] = await db.select().from(schema_exports.qualityReports).where(
      and24(
        eq25(schema_exports.qualityReports.id, reportId),
        eq25(schema_exports.qualityReports.projectId, projectId),
        eq25(schema_exports.qualityReports.ownerId, ownerId)
      )
    ).limit(1);
    if (!row) throw notFound("Quality report not found.");
    const rawFmt = String(req.query["format"] ?? "md").toLowerCase();
    const format = rawFmt === "txt" || rawFmt === "json" ? rawFmt : "md";
    const exported = formatQualityReportExport({ report: row, format });
    res.setHeader("Content-Type", exported.mimeType);
    res.setHeader("Content-Disposition", `attachment; filename="${exported.filename}"`);
    res.status(200).send(exported.body);
  })
);
qualityAssuranceRouter.get(
  "/projects/:projectId/dependencies",
  validateParams(projectIdParamSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params["projectId"]);
    const dependencies = await listDependencyAlerts(projectId, ownerId);
    res.status(200).json({ dependencies });
  })
);
qualityAssuranceRouter.post(
  "/projects/:projectId/dependencies/:entryId/resolve",
  validateParams(dependencyParamSchema),
  validateBody(resolveDependencySchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params["projectId"]);
    const entryId = Number(req.params["entryId"]);
    const dependency = await resolveDependencyAlert(projectId, entryId, ownerId, req.body);
    res.status(200).json({ dependency });
  })
);

// server/routes/resourceGenerationRoutes.ts
import { Router as Router11 } from "express";
import { z as z27 } from "zod";

// server/services/resourceGenerationService.ts
init_client();
init_errors();
import { and as and26, desc as desc11, eq as eq27, max as max2 } from "drizzle-orm";
import { z as z26 } from "zod";
init_projectService();

// server/services/resourceStorageService.ts
import crypto3 from "node:crypto";
init_client();
init_errors();
import path4 from "node:path";
import { and as and25, eq as eq26 } from "drizzle-orm";
var STORAGE_ROOT = path4.resolve(process.cwd(), "storage", "resources");
var FORMAT_META = {
  md: { ext: "md", mimeType: "text/markdown; charset=utf-8" },
  txt: { ext: "txt", mimeType: "text/plain; charset=utf-8" },
  json: { ext: "json", mimeType: "application/json; charset=utf-8" }
};
function sanitizeFilenameBase(raw) {
  const cleaned = raw.trim().toLowerCase().replace(/[^a-z0-9\u0600-\u06ff\u00c0-\u024f_-]+/gi, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 64);
  return cleaned || "wismu-resource";
}
async function storeGeneratedResourceFile(params) {
  const format = params.format ?? "md";
  const meta = FORMAT_META[format];
  const fileIdToken = crypto3.randomUUID();
  const baseName = sanitizeFilenameBase(params.title);
  const originalName = `${baseName}.${meta.ext}`;
  const payloadBuffer = Buffer.from(params.content, "utf8");
  const activeProvider = getActiveStorageProvider();
  const storageKey = `users/${params.ownerId}/${fileIdToken}.${meta.ext}`;
  const uploaded = await uploadStorageObject({
    storageKey,
    buffer: payloadBuffer,
    mimeType: meta.mimeType,
    originalName,
    providerOverride: activeProvider
  });
  const storageProvider = uploaded.provider;
  try {
    const [fileRecord] = await db.insert(schema_exports.files).values({
      ownerId: params.ownerId,
      projectId: params.projectId,
      originalName,
      mimeType: meta.mimeType,
      sizeBytes: payloadBuffer.byteLength,
      storageKey,
      storageProvider,
      visibility: "private"
    }).returning();
    if (!fileRecord) throw new Error("Failed to record stored resource file metadata.");
    return {
      fileRecord,
      filePath: storageKey
    };
  } catch (err) {
    await deleteStorageObject({
      storageKey,
      provider: storageProvider,
      ownerId: params.ownerId
    }).catch(() => void 0);
    handleDbError("resourceStorageService.storeGeneratedResourceFile", err);
  }
}
function formatResourceForExport(params) {
  const meta = FORMAT_META[params.format];
  const baseName = sanitizeFilenameBase(params.resource.title);
  const filename = `${baseName}-v${params.resource.version}.${meta.ext}`;
  if (params.format === "json") {
    return {
      filename,
      mimeType: meta.mimeType,
      body: JSON.stringify(
        {
          id: params.resource.id,
          projectId: params.resource.projectId,
          resourceType: params.resource.resourceType,
          title: params.resource.title,
          targetAudience: params.resource.targetAudience,
          language: params.resource.language,
          version: params.resource.version,
          status: params.resource.status,
          instructions: params.resource.instructions,
          content: params.resource.content,
          updatedAt: params.resource.updatedAt
        },
        null,
        2
      )
    };
  }
  if (params.format === "txt") {
    const plain = params.resource.content.replace(/^#{1,6}\s+/gm, "").replace(/\*\*(.*?)\*\*/g, "$1").replace(/\*(.*?)\*/g, "$1");
    return {
      filename,
      mimeType: meta.mimeType,
      body: `${params.resource.title} (v${params.resource.version})
${"=".repeat(
        Math.min(60, params.resource.title.length + 6)
      )}

${plain}
`
    };
  }
  return {
    filename,
    mimeType: meta.mimeType,
    body: `# ${params.resource.title}

> Version: v${params.resource.version} | Type: ${params.resource.resourceType} | Language: ${params.resource.language}

${params.resource.content}
`
  };
}

// server/services/resourceGenerationService.ts
var RESOURCE_TYPES = [
  "lesson-plan",
  "teaching-notes",
  "learner-workbook",
  "course-outline",
  "presentation-slides",
  "worksheet",
  "classroom-activity",
  "practical-exercise",
  "case-study",
  "problem-solving-task",
  "quiz",
  "examination",
  "assessment-rubric",
  "trainer-guide",
  "student-handout"
];
var RESOURCE_TYPE_CATALOG = [
  {
    id: "lesson-plan",
    label: { en: "Detailed lesson plan", fr: "Plan de le\xE7on d\xE9taill\xE9", ar: "\u062E\u0637\u0629 \u062F\u0631\u0633 \u062A\u0641\u0635\u064A\u0644\u064A\u0629" },
    structureHint: "Metadata, aligned objectives, timed opener/instruction/practice/closure segments, materials, formative checks."
  },
  {
    id: "teaching-notes",
    label: { en: "Teaching notes", fr: "Notes d\u2019enseignement", ar: "\u0645\u0644\u0627\u062D\u0638\u0627\u062A \u0627\u0644\u062A\u062F\u0631\u064A\u0633" },
    structureHint: "Core talking points, transitions, anticipated learner misconceptions, clarification prompts, and time cues."
  },
  {
    id: "learner-workbook",
    label: { en: "Learner workbook", fr: "Cahier de l\u2019apprenant", ar: "\u0643\u062A\u064A\u0651\u0628 \u0627\u0644\u0645\u062A\u0639\u0644\u0651\u0645" },
    structureHint: "Learning overview, guided note-taking sections, worked examples, reflection prompts, and self-assessment checklist."
  },
  {
    id: "course-outline",
    label: { en: "Course outline", fr: "Plan de cours", ar: "\u0645\u062E\u0637\u0637 \u0627\u0644\u0645\u0642\u0631\u0631" },
    structureHint: "Course summary, prerequisites, learning objectives, module/session schedule, assessment breakdown, and policies."
  },
  {
    id: "presentation-slides",
    label: { en: "Presentation slide content", fr: "Contenu de diapositives", ar: "\u0645\u062D\u062A\u0648\u0649 \u0634\u0631\u0627\u0626\u062D \u0627\u0644\u0639\u0631\u0636" },
    structureHint: "Slide-by-slide outline with title, concise bullet points, visual/diagram cue, and speaker notes."
  },
  {
    id: "worksheet",
    label: { en: "Worksheet", fr: "Fiche de travail", ar: "\u0648\u0631\u0642\u0629 \u0639\u0645\u0644" },
    structureHint: "Clear instructions, scaffolded tasks from foundational to applied, answer space indicators, and review prompt."
  },
  {
    id: "classroom-activity",
    label: { en: "Classroom activity", fr: "Activit\xE9 en classe", ar: "\u0646\u0634\u0627\u0637 \u0635\u0641\u064A" },
    structureHint: "Setup, timing, learner roles, step-by-step instructions, debrief questions, and expected output."
  },
  {
    id: "practical-exercise",
    label: { en: "Practical exercise", fr: "Exercice pratique", ar: "\u062A\u0645\u0631\u064A\u0646 \u0639\u0645\u0644\u064A" },
    structureHint: "Scenario context, required tools/inputs, step-by-step tasks, quality checklist, and solution guidance."
  },
  {
    id: "case-study",
    label: { en: "Case study", fr: "\xC9tude de cas", ar: "\u062F\u0631\u0627\u0633\u0629 \u062D\u0627\u0644\u0629" },
    structureHint: "Realistic background context (clearly labeled illustrative if fictional), dilemma/evidence, discussion questions, and analysis guide."
  },
  {
    id: "problem-solving-task",
    label: { en: "Problem-solving task", fr: "T\xE2che de r\xE9solution de probl\xE8me", ar: "\u0645\u0647\u0645\u0629 \u062D\u0644 \u0627\u0644\u0645\u0634\u0643\u0644\u0627\u062A" },
    structureHint: "Open-ended problem statement, constraints, investigative prompts, milestone deliverables, and evaluation criteria."
  },
  {
    id: "quiz",
    label: { en: "Quiz", fr: "Quiz", ar: "\u0627\u062E\u062A\u0628\u0627\u0631 \u0642\u0635\u064A\u0631" },
    structureHint: "Mixed-format check items aligned to objectives, answer key, brief rationales, and suggested scoring."
  },
  {
    id: "examination",
    label: { en: "Examination", fr: "Examen", ar: "\u0627\u0645\u062A\u062D\u0627\u0646" },
    structureHint: "Exam instructions, duration/points table, structured sections by Bloom level, marking guide, and integrity note."
  },
  {
    id: "assessment-rubric",
    label: { en: "Assessment rubric", fr: "Grille d\u2019\xE9valuation", ar: "\u0633\u0644\u0645 \u062A\u0642\u062F\u064A\u0631" },
    structureHint: "Performance criteria with weights, 4 mastery levels (e.g. Developing to Exemplary), and observable descriptors."
  },
  {
    id: "trainer-guide",
    label: { en: "Trainer guide", fr: "Guide du formateur", ar: "\u062F\u0644\u064A\u0644 \u0627\u0644\u0645\u062F\u0631\u0628" },
    structureHint: "Preparation checklist, facilitation script, group dynamics tips, troubleshooting notes, and debrief framework."
  },
  {
    id: "student-handout",
    label: { en: "Student handout", fr: "Support \xE9tudiant", ar: "\u0645\u0630\u0643\u0631\u0629 \u0627\u0644\u0637\u0627\u0644\u0628" },
    structureHint: "Concise visual-friendly summary, key definitions, step-by-step reference box, common pitfalls, and further study prompts."
  }
];
var generateResourceRequestSchema = z26.object({
  resourceType: z26.enum(RESOURCE_TYPES),
  title: z26.string().max(240).optional(),
  targetAudience: z26.string().max(400).optional(),
  educationLevel: z26.string().max(200).optional(),
  language: z26.enum(["en", "fr", "ar"]).default("en"),
  difficulty: z26.enum(["introductory", "standard", "challenging", "advanced"]).default("standard"),
  length: z26.enum(["concise", "standard", "comprehensive"]).default("standard"),
  tone: z26.enum(["academic", "practical", "supportive", "formal", "concise"]).default("practical"),
  learningObjectiveId: z26.number().int().positive().nullable().optional(),
  sessionId: z26.string().uuid().nullable().optional(),
  formattingPreferences: z26.string().max(1e3).optional(),
  references: z26.string().max(3e3).optional(),
  additionalInstructions: z26.string().max(2500).optional()
});
var generatedResourceOutputSchema = z26.object({
  title: z26.string().min(1),
  summary: z26.string().min(1),
  pedagogicalApproach: z26.string().min(1),
  alignedObjectives: z26.array(z26.string().min(1)),
  sections: z26.array(
    z26.object({
      heading: z26.string().min(1),
      body: z26.string().min(1),
      practicalExample: z26.string().optional()
    })
  ).min(1),
  referencesCited: z26.array(z26.string()),
  generatedSuggestionsNote: z26.string().min(1),
  factualityCheckNote: z26.string().min(1)
});
var RESOURCE_JSON_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    summary: { type: "string" },
    pedagogicalApproach: { type: "string" },
    alignedObjectives: { type: "array", items: { type: "string" } },
    sections: {
      type: "array",
      items: {
        type: "object",
        properties: {
          heading: { type: "string" },
          body: { type: "string" },
          practicalExample: { type: "string" }
        },
        required: ["heading", "body"]
      }
    },
    referencesCited: { type: "array", items: { type: "string" } },
    generatedSuggestionsNote: { type: "string" },
    factualityCheckNote: { type: "string" }
  },
  required: [
    "title",
    "summary",
    "pedagogicalApproach",
    "alignedObjectives",
    "sections",
    "referencesCited",
    "generatedSuggestionsNote",
    "factualityCheckNote"
  ]
};
function buildResourceMarkdown(data) {
  const lines = [
    `# ${data.title}`,
    "",
    data.summary,
    "",
    `## Pedagogical Approach`,
    data.pedagogicalApproach
  ];
  if (data.alignedObjectives.length > 0) {
    lines.push("", "## Aligned Learning Objectives");
    for (const obj of data.alignedObjectives) {
      lines.push(`- ${obj}`);
    }
  }
  for (const section of data.sections) {
    lines.push("", `## ${section.heading}`, "", section.body);
    if (section.practicalExample?.trim()) {
      lines.push("", `> **Example:** ${section.practicalExample.trim()}`);
    }
  }
  if (data.referencesCited.length > 0) {
    lines.push("", "## References Cited");
    for (const ref of data.referencesCited) {
      lines.push(`- ${ref}`);
    }
  }
  lines.push(
    "",
    "---",
    `> **Generated Suggestions Note:** ${data.generatedSuggestionsNote}`,
    `> **Factuality Check Note:** ${data.factualityCheckNote}`
  );
  return lines.join("\n");
}
var LANGUAGE_NAME2 = {
  en: "English",
  fr: "French",
  ar: "Arabic (Modern Standard educational Arabic)"
};
function sanitizeOutputJson(rawText) {
  let cleaned = rawText.trim();
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenceMatch && fenceMatch[1]) {
    cleaned = fenceMatch[1].trim();
  }
  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw badRequest("AI returned invalid JSON structure. Please retry.");
  }
  const result = generatedResourceOutputSchema.safeParse(parsed);
  if (!result.success) {
    throw new AppError(
      502,
      "AI_INVALID_RESPONSE",
      "The AI resource response did not match the expected structure. Nothing was saved; please retry.",
      {
        details: result.error.issues.slice(0, 6).map((issue) => ({
          path: issue.path.join("."),
          message: issue.message
        }))
      }
    );
  }
  return {
    ...result.data,
    markdownContent: buildResourceMarkdown(result.data)
  };
}
async function generateLearningResourceProposal(projectId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  const usageBefore = await AIUsageManager.assertWithinLimits(ownerId);
  const projectContext = await AIContextBuilder.build(projectId, ownerId);
  const [selectedObjective, selectedSession, methodologyRows] = await Promise.all([
    input.learningObjectiveId ? db.select().from(schema_exports.learningObjectives).where(
      and26(
        eq27(schema_exports.learningObjectives.id, input.learningObjectiveId),
        eq27(schema_exports.learningObjectives.projectId, projectId),
        eq27(schema_exports.learningObjectives.ownerId, ownerId)
      )
    ).limit(1).then((r) => r[0] ?? null) : Promise.resolve(null),
    input.sessionId ? db.select().from(schema_exports.courseSessions).where(
      and26(
        eq27(schema_exports.courseSessions.id, input.sessionId),
        eq27(schema_exports.courseSessions.projectId, projectId),
        eq27(schema_exports.courseSessions.ownerId, ownerId)
      )
    ).limit(1).then((r) => r[0] ?? null) : Promise.resolve(null),
    db.select().from(schema_exports.instructionalMethodologies).where(
      and26(
        eq27(schema_exports.instructionalMethodologies.projectId, projectId),
        eq27(schema_exports.instructionalMethodologies.ownerId, ownerId)
      )
    ).limit(1)
  ]);
  const methodology = methodologyRows[0] ?? null;
  const catalogMeta = RESOURCE_TYPE_CATALOG.find((item) => item.id === input.resourceType);
  const systemInstruction = [
    `You are WISMU's expert instructional resource designer generating a "${catalogMeta.label.en}" (${input.resourceType}).`,
    `Write ALL generated resource content strictly in ${LANGUAGE_NAME2[input.language]}.`,
    "Pedagogical structure requirements:",
    `- Expected format structure: ${catalogMeta.structureHint}`,
    "- Align explicitly with the approved learning objectives and session context provided.",
    "- Match the stated target audience, education level, difficulty, length, and tone.",
    "- Include practical, realistic examples where helpful.",
    "- Strictly avoid unsupported factual claims or fabricated statistics/citations.",
    "- ONLY cite references that the user explicitly supplied; list them in `referencesCited`. If none were supplied, return an empty array for `referencesCited`.",
    "- Clearly distinguish AI-generated pedagogical suggestions (and illustrative fictional examples) from verified project information inside `generatedSuggestionsNote` and `factualityCheckNote`.",
    "- Keep responses focused and well-structured. Respond ONLY with valid JSON matching the requested schema."
  ].join("\n");
  const userPromptParts = [
    `PROJECT CONTEXT (Approved PostgreSQL data):
${AIContextBuilder.serialize(projectContext)}`,
    methodology ? `APPROVED METHODOLOGY:
Selected methods: ${(methodology.selectedMethods ?? []).join(", ") || "None"}
Objective focus: ${methodology.objectiveFocus}
Learner level: ${methodology.learnerLevel}
Rationale: ${methodology.rationale}` : "APPROVED METHODOLOGY: None saved yet.",
    selectedObjective ? `TARGET LEARNING OBJECTIVE:
[${selectedObjective.domain}] (${selectedObjective.actionVerb}) ${selectedObjective.statement || selectedObjective.expectedPerformance}
Conditions: ${selectedObjective.conditions}
Criteria: ${selectedObjective.criteriaForSuccess}` : "TARGET LEARNING OBJECTIVE: Align to all relevant approved objectives in project context.",
    selectedSession ? `RELATED SESSION:
Title: ${selectedSession.title}
Duration: ${selectedSession.durationMinutes} min
Outcomes: ${(selectedSession.learningOutcomes ?? []).join("; ")}` : "RELATED SESSION: General / cross-session resource.",
    `GENERATION CONTROLS:
- Resource Type: ${input.resourceType}
- Requested Title: ${input.title?.trim() || "Auto-suggest a clear title"}
- Target Audience: ${input.targetAudience?.trim() || projectContext?.targetAudience || "Use project audience"}
- Education Level: ${input.educationLevel?.trim() || projectContext?.educationLevel || "Use project level"}
- Language: ${LANGUAGE_NAME2[input.language]}
- Difficulty: ${input.difficulty}
- Length: ${input.length}
- Tone: ${input.tone}
- Formatting preferences: ${input.formattingPreferences?.trim() || "Clean headings, bullet lists, and tables where useful"}
- User-provided references (ONLY cite these): ${input.references?.trim() || "None provided"}
- Additional instructions: ${input.additionalInstructions?.trim() || "None"}`
  ];
  const logHandle = await AIUsageManager.startInteraction({
    ownerId,
    projectId,
    task: `resource-${input.resourceType}`,
    studio: `resources:${input.resourceType}`,
    promptSummary: `${input.resourceType} (${input.language}, ${input.difficulty}, ${input.length})`,
    model: "gemini-helium"
  });
  try {
    const aiResult = await GeminiClient.generate({
      systemInstruction,
      input: userPromptParts.join("\n\n"),
      jsonSchema: RESOURCE_JSON_SCHEMA,
      thinkingLevel: "low",
      task: `resource-${input.resourceType}`
    });
    const parsed = sanitizeOutputJson(aiResult.text);
    await AIUsageManager.finishInteraction({
      ownerId,
      requestId: logHandle.requestId,
      interactionUuid: logHandle.interactionUuid,
      status: "completed",
      responseSummary: parsed.summary.slice(0, 280)
    });
    return {
      status: "proposal",
      requiresUserConfirmation: true,
      interactionId: logHandle.interactionUuid,
      requestId: logHandle.requestId,
      model: aiResult.model,
      latencyMs: aiResult.latencyMs,
      controlsUsed: input,
      resource: parsed,
      usage: {
        ...usageBefore,
        requestsLastMinute: usageBefore.requestsLastMinute + 1,
        requestsLast24Hours: usageBefore.requestsLast24Hours + 1,
        remainingToday: Math.max(0, usageBefore.remainingToday - 1)
      }
    };
  } catch (err) {
    await AIUsageManager.finishInteraction({
      ownerId,
      requestId: logHandle.requestId,
      interactionUuid: logHandle.interactionUuid,
      status: "failed",
      responseSummary: err instanceof Error ? err.message.slice(0, 240) : "Generation failed"
    });
    throw err;
  }
}
var acceptResourceSchema = z26.object({
  resourceType: z26.enum(RESOURCE_TYPES),
  title: z26.string().min(1).max(240),
  targetAudience: z26.string().max(400).default(""),
  language: z26.enum(["en", "fr", "ar"]).default("en"),
  instructions: z26.string().max(5e3).default(""),
  content: z26.string().min(1),
  status: z26.enum(["draft", "in-review", "approved"]).default("approved"),
  changeNote: z26.string().max(400).optional()
});
var createRevisionSchema = z26.object({
  title: z26.string().min(1).max(240).optional(),
  targetAudience: z26.string().max(400).optional(),
  language: z26.enum(["en", "fr", "ar"]).optional(),
  instructions: z26.string().max(5e3).optional(),
  content: z26.string().min(1),
  status: z26.enum(["draft", "in-review", "approved", "archived"]).optional(),
  changeNote: z26.string().max(400).optional()
});
async function writeResourceVersionSnapshot(params) {
  const [maxRow] = await db.select({ maxVersion: max2(schema_exports.versionHistory.versionNumber) }).from(schema_exports.versionHistory).where(eq27(schema_exports.versionHistory.projectId, params.projectId));
  const nextProjectVersionSeq = (maxRow?.maxVersion ?? 0) + 1;
  await db.insert(schema_exports.versionHistory).values({
    projectId: params.projectId,
    ownerId: params.ownerId,
    versionNumber: nextProjectVersionSeq,
    label: `resource:${params.resource.id}:v${params.resource.version}`,
    snapshot: {
      kind: "learning-resource",
      resourceId: params.resource.id,
      resourceVersion: params.resource.version,
      resourceType: params.resource.resourceType,
      title: params.resource.title,
      targetAudience: params.resource.targetAudience,
      language: params.resource.language,
      instructions: params.resource.instructions,
      content: params.resource.content,
      filePath: params.resource.filePath,
      status: params.resource.status,
      changeNote: params.changeNote ?? `Saved v${params.resource.version}`,
      savedAt: (/* @__PURE__ */ new Date()).toISOString()
    }
  });
}
async function acceptAndSaveResource(projectId, ownerId, input) {
  await assertProjectOwner(projectId, ownerId);
  const stored = await storeGeneratedResourceFile({
    ownerId,
    projectId,
    title: input.title,
    content: input.content,
    format: "md"
  });
  let resource;
  try {
    resource = await createResource(projectId, ownerId, {
      resourceType: input.resourceType,
      title: input.title,
      targetAudience: input.targetAudience,
      language: input.language,
      instructions: input.instructions,
      content: input.content,
      filePath: stored.filePath,
      fileId: stored.fileRecord.id,
      version: 1,
      status: input.status
    });
  } catch (err) {
    await deleteFileMetadata(stored.fileRecord.id, ownerId).catch(() => void 0);
    throw err;
  }
  await writeResourceVersionSnapshot({
    projectId,
    ownerId,
    resource,
    changeNote: input.changeNote ?? "Initial approved resource"
  });
  return resource;
}
async function saveResourceRevision(projectId, resourceId, ownerId, input) {
  const existing = await getResourceById(projectId, resourceId, ownerId);
  const nextVersion = existing.version + 1;
  const nextTitle = input.title?.trim() || existing.title;
  const stored = await storeGeneratedResourceFile({
    ownerId,
    projectId,
    title: `${nextTitle}-v${nextVersion}`,
    content: input.content,
    format: "md"
  });
  let updated;
  try {
    updated = await updateResource(projectId, resourceId, ownerId, {
      title: nextTitle,
      targetAudience: input.targetAudience ?? existing.targetAudience,
      language: input.language ?? existing.language,
      instructions: input.instructions ?? existing.instructions,
      content: input.content,
      filePath: stored.filePath,
      fileId: stored.fileRecord.id,
      version: nextVersion,
      status: input.status ?? existing.status
    });
  } catch (err) {
    await deleteFileMetadata(stored.fileRecord.id, ownerId).catch(() => void 0);
    throw err;
  }
  await writeResourceVersionSnapshot({
    projectId,
    ownerId,
    resource: updated,
    changeNote: input.changeNote ?? `Revision v${nextVersion}`
  });
  return updated;
}
async function listResourceHistory(projectId, resourceId, ownerId) {
  await getResourceById(projectId, resourceId, ownerId);
  try {
    const rows = await db.select().from(schema_exports.versionHistory).where(
      and26(
        eq27(schema_exports.versionHistory.projectId, projectId),
        eq27(schema_exports.versionHistory.ownerId, ownerId)
      )
    ).orderBy(desc11(schema_exports.versionHistory.versionNumber));
    return rows.filter((row) => {
      const snap = row.snapshot;
      return snap?.kind === "learning-resource" && Number(snap.resourceId) === resourceId;
    }).map((row) => {
      const snap = row.snapshot;
      return {
        historyId: row.id,
        resourceVersion: Number(snap.resourceVersion ?? 1),
        title: String(snap.title ?? ""),
        status: String(snap.status ?? "approved"),
        changeNote: String(snap.changeNote ?? ""),
        filePath: String(snap.filePath ?? ""),
        content: String(snap.content ?? ""),
        savedAt: String(snap.savedAt ?? row.createdAt.toISOString())
      };
    });
  } catch (err) {
    handleDbError("resourceGenerationService.listResourceHistory", err);
  }
}
async function restoreResourceVersion(projectId, resourceId, targetVersion, ownerId) {
  const history = await listResourceHistory(projectId, resourceId, ownerId);
  const match = history.find((item) => item.resourceVersion === targetVersion);
  if (!match) {
    throw notFound(`Resource version v${targetVersion} not found.`);
  }
  return saveResourceRevision(projectId, resourceId, ownerId, {
    title: match.title,
    content: match.content,
    changeNote: `Restored from v${targetVersion}`
  });
}

// server/routes/resourceGenerationRoutes.ts
var projectResourceParamSchema = z27.object({
  projectId: positiveIntSchema,
  resourceId: positiveIntSchema
});
var restoreResourceParamSchema = z27.object({
  projectId: positiveIntSchema,
  resourceId: positiveIntSchema,
  versionNumber: positiveIntSchema
});
var resourceGenerationRouter = Router11();
resourceGenerationRouter.use(...authenticate);
resourceGenerationRouter.get(
  "/types",
  asyncHandler(async (_req, res) => {
    res.status(200).json({ types: RESOURCE_TYPE_CATALOG });
  })
);
resourceGenerationRouter.post(
  "/projects/:projectId/generate",
  validateParams(projectIdParamSchema),
  validateBody(generateResourceRequestSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params["projectId"]);
    const proposal = await generateLearningResourceProposal(projectId, ownerId, req.body);
    res.status(200).json({ proposal });
  })
);
resourceGenerationRouter.post(
  "/projects/:projectId/resources/accept",
  validateParams(projectIdParamSchema),
  validateBody(acceptResourceSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params["projectId"]);
    const resource = await acceptAndSaveResource(projectId, ownerId, req.body);
    res.status(201).json({ resource });
  })
);
resourceGenerationRouter.post(
  "/projects/:projectId/resources/:resourceId/revisions",
  validateParams(projectResourceParamSchema),
  validateBody(createRevisionSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params["projectId"]);
    const resourceId = Number(req.params["resourceId"]);
    const resource = await saveResourceRevision(projectId, resourceId, ownerId, req.body);
    res.status(200).json({ resource });
  })
);
resourceGenerationRouter.get(
  "/projects/:projectId/resources/:resourceId/history",
  validateParams(projectResourceParamSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params["projectId"]);
    const resourceId = Number(req.params["resourceId"]);
    const history = await listResourceHistory(projectId, resourceId, ownerId);
    res.status(200).json({ history });
  })
);
resourceGenerationRouter.post(
  "/projects/:projectId/resources/:resourceId/restore/:versionNumber",
  validateParams(restoreResourceParamSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params["projectId"]);
    const resourceId = Number(req.params["resourceId"]);
    const versionNumber = Number(req.params["versionNumber"]);
    const resource = await restoreResourceVersion(projectId, resourceId, versionNumber, ownerId);
    res.status(200).json({ resource });
  })
);
resourceGenerationRouter.get(
  "/projects/:projectId/resources/:resourceId/export",
  exportRateLimit,
  validateParams(projectResourceParamSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params["projectId"]);
    const resourceId = Number(req.params["resourceId"]);
    const rawFormat = String(req.query["format"] ?? "md").toLowerCase();
    const format = rawFormat === "txt" || rawFormat === "json" ? rawFormat : "md";
    const resource = await getResourceById(projectId, resourceId, ownerId);
    const exported = formatResourceForExport({ resource, format });
    res.setHeader("Content-Type", exported.mimeType);
    res.setHeader("Content-Disposition", buildContentDisposition(exported.filename));
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "private, no-store");
    res.status(200).send(exported.body);
  })
);

// server/routes/index.ts
registerProjectExtraRoutes(projectRouter);
var apiV1Router = Router12();
apiV1Router.use("/auth", authRouter);
apiV1Router.use("/profile", profileRouter);
apiV1Router.use("/projects", projectRouter);
apiV1Router.use("/design-engine", designEngineRouter);
apiV1Router.use("/resource-studio", resourceGenerationRouter);
apiV1Router.use("/qa", qualityAssuranceRouter);
apiV1Router.use("/ai", aiRouter);
apiV1Router.use("/ai/interactions", aiInteractionsRouter);
apiV1Router.use("/presence", presenceRouter);
apiV1Router.use("/progress", progressRouter);
apiV1Router.use("/files", fileRouter);
apiV1Router.use("/exports", exportRouter);

// server/index.ts
function createApp() {
  const app = express();
  app.set("trust proxy", 1);
  app.disable("x-powered-by");
  app.use(securityMiddleware);
  app.use(express.json({ limit: "2mb" }));
  app.use(requestLogger);
  app.get("/api/health", (_req, res) => {
    res.status(200).json({
      status: "ok",
      service: "wismu-api"
    });
  });
  app.use("/api/v1/auth", authIpRateLimit);
  app.use("/api/v1", globalApiRateLimit, apiV1Router);
  app.use("/api", apiNotFoundHandler);
  app.use(errorHandler);
  return app;
}

// server/cloudRun.ts
init_logger();
var SHUTDOWN_GRACE_PERIOD_MS = 1e4;
function startCloudRunServer() {
  const config = loadRuntimeConfig();
  const app = createApp();
  const port = config.port;
  const host = "0.0.0.0";
  const server = app.listen(port, host, () => {
    logger.info("cloud_run_server_started", {
      port,
      host,
      mode: config.nodeEnv,
      databaseConfigured: config.sql.configured,
      databaseHostType: config.sql.hostType,
      storageProvider: config.storage.provider,
      geminiConfigured: config.ai.hasGeminiApiKey,
      corsOriginCount: config.corsAllowedOrigins.length
    });
  });
  server.on("error", (err) => {
    logger.error("cloud_run_server_error", {
      errorName: err.name
    });
    process.exit(1);
  });
  let shuttingDown = false;
  const shutdown = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info("cloud_run_shutdown_started", { signal });
    const forceTimer = setTimeout(() => {
      logger.warn("cloud_run_shutdown_grace_period_elapsed", {
        signal,
        gracePeriodMs: SHUTDOWN_GRACE_PERIOD_MS
      });
      if (typeof server.closeAllConnections === "function") {
        server.closeAllConnections();
      }
      process.exit(1);
    }, SHUTDOWN_GRACE_PERIOD_MS);
    forceTimer.unref();
    server.close(async (closeErr) => {
      if (closeErr) {
        logger.error("cloud_run_http_close_failed", {
          signal,
          errorName: closeErr.name
        });
      } else {
        logger.info("cloud_run_http_closed", { signal });
      }
      let dbCloseFailed = false;
      try {
        await pool.end();
        logger.info("cloud_run_db_pool_closed", { signal });
      } catch (dbErr) {
        dbCloseFailed = true;
        logger.error("cloud_run_db_pool_close_failed", {
          signal,
          errorName: dbErr instanceof Error ? dbErr.name : typeof dbErr
        });
      }
      clearTimeout(forceTimer);
      process.exit(closeErr || dbCloseFailed ? 1 : 0);
    });
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}
try {
  startCloudRunServer();
} catch (err) {
  logger.error("cloud_run_startup_failed", {
    errorName: err instanceof Error ? err.name : typeof err
  });
  process.exit(1);
}
