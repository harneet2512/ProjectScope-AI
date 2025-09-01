import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, real, boolean, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const sourceEnum = pgEnum('source', ['github', 'upload', 'kaggle', 'url']);
export const visibilityEnum = pgEnum('visibility', ['PRIVATE', 'SKILL_ONLY', 'PUBLIC']);
export const confidenceEnum = pgEnum('confidence', ['HIGH', 'MEDIUM', 'EMERGING']);
export const classificationEnum = pgEnum('classification', ['HAND_BUILT', 'AI_SEEDED_CUSTOMIZED', 'VIBECODED', 'GENERATED']);

// Tables
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  githubLogin: text("github_login"),
  createdAt: timestamp("created_at").defaultNow(),
  lastLoginAt: timestamp("last_login_at"),
});

export const artifacts = pgTable("artifacts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  source: sourceEnum("source").notNull(),
  url: text("url"),
  title: text("title").notNull(),
  domain: text("domain"),
  visibility: visibilityEnum("visibility").notNull().default('PRIVATE'),
  shaOrDigest: text("sha_or_digest"),
  // Notebook analysis fields
  notebooksFound: integer("notebooks_found").default(0),
  notebookSummary: jsonb("notebook_summary").$type<Array<{
    path: string;
    codeCells: number;
    mdCells: number;
    codeLoc: number;
  }>>().default(sql`'[]'::jsonb`),
  notebookCodeLocTotal: integer("notebook_code_loc_total").default(0),
  notebookMdCellsTotal: integer("notebook_md_cells_total").default(0),
  notebookCodeCellsTotal: integer("notebook_code_cells_total").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const skills = pgTable("skills", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  synonyms: jsonb("synonyms").$type<string[]>(),
  ontologyTag: text("ontology_tag"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const evidence = pgTable("evidence", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  artifactId: varchar("artifact_id").notNull().references(() => artifacts.id),
  skillId: varchar("skill_id").notNull().references(() => skills.id),
  confidence: confidenceEnum("confidence").notNull(),
  signals: jsonb("signals").$type<Record<string, any>>(),
  snippetId: varchar("snippet_id"),
  visibility: visibilityEnum("visibility").notNull().default('PRIVATE'),
  createdAt: timestamp("created_at").defaultNow(),
});

export const snippets = pgTable("snippets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  artifactId: varchar("artifact_id").notNull().references(() => artifacts.id),
  path: text("path").notNull(),
  startLine: integer("start_line"),
  endLine: integer("end_line"),
  textHash: text("text_hash"),
  storageUrl: text("storage_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const summaries = pgTable("summaries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  artifactId: varchar("artifact_id").notNull().references(() => artifacts.id),
  model: text("model").notNull(),
  oneLiner: text("one_liner").notNull(),
  skills: jsonb("skills").$type<string[]>(),
  bullets: jsonb("bullets").$type<string[]>(),
  explanations: jsonb("explanations").$type<Record<string, string>>(),
  cacheKey: text("cache_key"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const liveChecks = pgTable("live_checks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  artifactId: varchar("artifact_id").notNull().references(() => artifacts.id),
  appUrl: text("app_url").notNull(),
  statusCode: integer("status_code"),
  sslOk: boolean("ssl_ok"),
  ttfbMs: integer("ttfb_ms"),
  totalBytes: integer("total_bytes"),
  isFullstack: boolean("is_fullstack"),
  routes: jsonb("routes").$type<Array<{path: string; status: string; lastChecked: string}>>(),
  apiEndpoints: jsonb("api_endpoints").$type<string[]>(),
  checkedAt: timestamp("checked_at").defaultNow(),
});

export const provenance = pgTable("provenance", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  artifactId: varchar("artifact_id").notNull().references(() => artifacts.id),
  classification: classificationEnum("classification").notNull(),
  fingerprints: jsonb("fingerprints").$type<{
    templateDetected?: boolean;
    generatedFiles?: string[];
    aiToolSignatures?: {
      lovable?: { detected: boolean; confidence: number; patterns: string[] };
      cursor?: { detected: boolean; confidence: number; patterns: string[] };
      claude?: { detected: boolean; confidence: number; patterns: string[] };
      copilot?: { detected: boolean; confidence: number; patterns: string[] };
      v0?: { detected: boolean; confidence: number; patterns: string[] };
      windsurf?: { detected: boolean; confidence: number; patterns: string[] };
    };
    suspiciousPatterns?: string[];
  }>(),
  commitProfile: jsonb("commit_profile").$type<{totalCommits: number; authorCount: number; avgCommitSize: number}>(),
  styleEntropy: real("style_entropy"),
  confidence: real("confidence"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const prdReviews = pgTable("prd_reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  artifactId: varchar("artifact_id").notNull().references(() => artifacts.id),
  problem: text("problem"),
  userJourney: text("user_journey"),
  scope: text("scope"),
  metrics: text("metrics"),
  risks: text("risks"),
  nextSteps: text("next_steps"),
  strengths: text("strengths"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const agentRuns = pgTable("agent_runs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  artifactId: varchar("artifact_id").references(() => artifacts.id),
  input: jsonb("input").$type<Record<string, any>>().notNull(),
  plan: jsonb("plan").$type<Record<string, any>>(),
  toolTrace: jsonb("tool_trace").$type<Array<Record<string, any>>>().default(sql`'[]'::jsonb`),
  status: text("status").notNull().default('queued'),
  report: jsonb("report").$type<Record<string, any>>(),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  lastLoginAt: true,
});

export const insertArtifactSchema = createInsertSchema(artifacts).omit({
  id: true,
  createdAt: true,
});

export const insertSkillSchema = createInsertSchema(skills).omit({
  id: true,
  createdAt: true,
});

export const insertEvidenceSchema = createInsertSchema(evidence).omit({
  id: true,
  createdAt: true,
});

export const insertSummarySchema = createInsertSchema(summaries).omit({
  id: true,
  createdAt: true,
});

export const insertLiveCheckSchema = createInsertSchema(liveChecks).omit({
  id: true,
  checkedAt: true,
});

export const insertProvenanceSchema = createInsertSchema(provenance).omit({
  id: true,
  createdAt: true,
});

export const insertPrdReviewSchema = createInsertSchema(prdReviews).omit({
  id: true,
  createdAt: true,
});

export const insertAgentRunSchema = createInsertSchema(agentRuns).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Artifact = typeof artifacts.$inferSelect;
export type InsertArtifact = z.infer<typeof insertArtifactSchema>;

export type Skill = typeof skills.$inferSelect;
export type InsertSkill = z.infer<typeof insertSkillSchema>;

export type Evidence = typeof evidence.$inferSelect;
export type InsertEvidence = z.infer<typeof insertEvidenceSchema>;

export type Summary = typeof summaries.$inferSelect;
export type InsertSummary = z.infer<typeof insertSummarySchema>;

export type LiveCheck = typeof liveChecks.$inferSelect;
export type InsertLiveCheck = z.infer<typeof insertLiveCheckSchema>;

export type Provenance = typeof provenance.$inferSelect;
export type InsertProvenance = z.infer<typeof insertProvenanceSchema>;

export type PrdReview = typeof prdReviews.$inferSelect;
export type InsertPrdReview = z.infer<typeof insertPrdReviewSchema>;

export type AgentRun = typeof agentRuns.$inferSelect;
export type InsertAgentRun = z.infer<typeof insertAgentRunSchema>;

// Extended types for frontend
export type ArtifactWithDetails = Artifact & {
  summary?: Summary;
  liveCheck?: LiveCheck;
  provenance?: Provenance;
  prdReview?: PrdReview;
  evidence?: (Evidence & { skill: Skill })[];
};
