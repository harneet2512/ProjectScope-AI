import { 
  type User, 
  type InsertUser, 
  type Artifact, 
  type InsertArtifact,
  type Skill, 
  type InsertSkill,
  type Evidence, 
  type InsertEvidence,
  type Summary, 
  type InsertSummary,
  type LiveCheck, 
  type InsertLiveCheck,
  type Provenance, 
  type InsertProvenance,
  type PrdReview, 
  type InsertPrdReview,
  type AgentRun,
  type InsertAgentRun,
  type ArtifactWithDetails
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByGithubLogin(githubLogin: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserLastLogin(id: string): Promise<void>;

  // Artifacts
  getArtifact(id: string): Promise<Artifact | undefined>;
  getArtifactWithDetails(id: string): Promise<ArtifactWithDetails | undefined>;
  getUserArtifacts(userId: string): Promise<ArtifactWithDetails[]>;
  createArtifact(artifact: InsertArtifact): Promise<Artifact>;
  updateArtifact(id: string, updates: Partial<Artifact>): Promise<void>;
  updateArtifactVisibility(id: string, visibility: 'PRIVATE' | 'SKILL_ONLY' | 'PUBLIC'): Promise<void>;
  deleteArtifact(id: string): Promise<void>;
  clearUserArtifacts(userId: string): Promise<void>;

  // Skills
  getSkill(id: string): Promise<Skill | undefined>;
  getSkillByName(name: string): Promise<Skill | undefined>;
  getAllSkills(): Promise<Skill[]>;
  createSkill(skill: InsertSkill): Promise<Skill>;

  // Evidence
  getArtifactEvidence(artifactId: string): Promise<(Evidence & { skill: Skill })[]>;
  createEvidence(evidence: InsertEvidence): Promise<Evidence>;
  updateEvidenceVisibility(id: string, visibility: 'PRIVATE' | 'SKILL_ONLY' | 'PUBLIC'): Promise<void>;

  // Summaries
  getArtifactSummary(artifactId: string): Promise<Summary | undefined>;
  createSummary(summary: InsertSummary): Promise<Summary>;

  // Live Checks
  getArtifactLiveCheck(artifactId: string): Promise<LiveCheck | undefined>;
  createLiveCheck(liveCheck: InsertLiveCheck): Promise<LiveCheck>;

  // Provenance
  getArtifactProvenance(artifactId: string): Promise<Provenance | undefined>;
  createProvenance(provenance: InsertProvenance): Promise<Provenance>;

  // PRD Reviews
  getArtifactPrdReview(artifactId: string): Promise<PrdReview | undefined>;
  createPrdReview(prdReview: InsertPrdReview): Promise<PrdReview>;

  // Agent Runs
  getAgentRun(id: string): Promise<AgentRun | undefined>;
  createAgentRun(agentRun: InsertAgentRun): Promise<AgentRun>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private artifacts: Map<string, Artifact> = new Map();
  private skills: Map<string, Skill> = new Map();
  private evidence: Map<string, Evidence> = new Map();
  private summaries: Map<string, Summary> = new Map();
  private liveChecks: Map<string, LiveCheck> = new Map();
  private provenance: Map<string, Provenance> = new Map();
  private prdReviews: Map<string, PrdReview> = new Map();
  private agentRuns: Map<string, AgentRun> = new Map();

  constructor() {
    // Seed some initial skills
    this.seedInitialSkills();
  }

  private async seedInitialSkills() {
    const initialSkills = [
      { name: "Python", synonyms: ["pandas", "numpy", "scikit-learn", "pytest", "pyproject"], ontologyTag: "programming" },
      { name: "SQL", synonyms: ["postgres", "mysql", "sqlite", "window functions", "cte"], ontologyTag: "database" },
      { name: "React", synonyms: ["next.js", "vite", "jsx", "tsx"], ontologyTag: "frontend" },
      { name: "Docker", synonyms: ["container", "dockerfile", "compose"], ontologyTag: "devops" },
      { name: "CI/CD", synonyms: ["github actions", "workflow", "pipeline", "ci"], ontologyTag: "devops" },
      { name: "Data Pipelines", synonyms: ["airflow", "dbt", "etl", "elt"], ontologyTag: "data" },
      { name: "Experimentation", synonyms: ["a/b test", "ab test", "experimentation", "metric lift"], ontologyTag: "analytics" },
      { name: "Analytics", synonyms: ["pandas-profiling", "exploratory analysis", "cohort"], ontologyTag: "analytics" },
    ];

    for (const skillData of initialSkills) {
      const skill: Skill = {
        id: randomUUID(),
        name: skillData.name,
        synonyms: skillData.synonyms,
        ontologyTag: skillData.ontologyTag,
        createdAt: new Date(),
      };
      this.skills.set(skill.id, skill);
    }
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async getUserByGithubLogin(githubLogin: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.githubLogin === githubLogin);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id, 
      createdAt: new Date(),
      lastLoginAt: null,
      githubLogin: insertUser.githubLogin || null
    };
    this.users.set(id, user);
    return user;
  }

  async updateUserLastLogin(id: string): Promise<void> {
    const user = this.users.get(id);
    if (user) {
      user.lastLoginAt = new Date();
      this.users.set(id, user);
    }
  }

  // Artifacts
  async getArtifact(id: string): Promise<Artifact | undefined> {
    return this.artifacts.get(id);
  }

  async getArtifactWithDetails(id: string): Promise<ArtifactWithDetails | undefined> {
    const artifact = this.artifacts.get(id);
    if (!artifact) return undefined;

    const summary = Array.from(this.summaries.values()).find(s => s.artifactId === id);
    const liveCheck = Array.from(this.liveChecks.values()).find(lc => lc.artifactId === id);
    const provenanceData = Array.from(this.provenance.values()).find(p => p.artifactId === id);
    const prdReview = Array.from(this.prdReviews.values()).find(pr => pr.artifactId === id);
    const evidence = await this.getArtifactEvidence(id);

    return {
      ...artifact,
      summary,
      liveCheck,
      provenance: provenanceData,
      prdReview,
      evidence,
    };
  }

  async getUserArtifacts(userId: string): Promise<ArtifactWithDetails[]> {
    const userArtifacts = Array.from(this.artifacts.values()).filter(a => a.userId === userId);
    const results: ArtifactWithDetails[] = [];

    for (const artifact of userArtifacts) {
      const details = await this.getArtifactWithDetails(artifact.id);
      if (details) results.push(details);
    }

    return results;
  }

  async createArtifact(insertArtifact: InsertArtifact): Promise<Artifact> {
    const id = randomUUID();
    const artifact: Artifact = { 
      ...insertArtifact, 
      id, 
      createdAt: new Date(),
      visibility: insertArtifact.visibility || 'PRIVATE',
      notebooksFound: insertArtifact.notebooksFound || 0,
      notebookSummary: insertArtifact.notebookSummary || [],
      notebookCodeLocTotal: insertArtifact.notebookCodeLocTotal || 0,
      notebookMdCellsTotal: insertArtifact.notebookMdCellsTotal || 0,
      notebookCodeCellsTotal: insertArtifact.notebookCodeCellsTotal || 0,
    };
    this.artifacts.set(id, artifact);
    return artifact;
  }

  async updateArtifact(id: string, updates: Partial<Artifact>): Promise<void> {
    const artifact = this.artifacts.get(id);
    if (artifact) {
      const updatedArtifact = { ...artifact, ...updates };
      this.artifacts.set(id, updatedArtifact);
    }
  }

  async updateArtifactVisibility(id: string, visibility: 'PRIVATE' | 'SKILL_ONLY' | 'PUBLIC'): Promise<void> {
    const artifact = this.artifacts.get(id);
    if (artifact) {
      artifact.visibility = visibility;
      this.artifacts.set(id, artifact);
    }
  }

  async deleteArtifact(id: string): Promise<void> {
    this.artifacts.delete(id);
    // Also delete related data
    Array.from(this.evidence.entries()).forEach(([evidenceId, evidence]) => {
      if (evidence.artifactId === id) this.evidence.delete(evidenceId);
    });
    Array.from(this.summaries.entries()).forEach(([summaryId, summary]) => {
      if (summary.artifactId === id) this.summaries.delete(summaryId);
    });
    Array.from(this.liveChecks.entries()).forEach(([checkId, check]) => {
      if (check.artifactId === id) this.liveChecks.delete(checkId);
    });
    Array.from(this.provenance.entries()).forEach(([provenanceId, prov]) => {
      if (prov.artifactId === id) this.provenance.delete(provenanceId);
    });
    Array.from(this.prdReviews.entries()).forEach(([reviewId, review]) => {
      if (review.artifactId === id) this.prdReviews.delete(reviewId);
    });
  }

  async clearUserArtifacts(userId: string): Promise<void> {
    // Get all artifacts for this user
    const userArtifacts = Array.from(this.artifacts.values()).filter(artifact => artifact.userId === userId);
    
    // Delete each artifact and its related data
    for (const artifact of userArtifacts) {
      await this.deleteArtifact(artifact.id);
    }
  }

  // Skills
  async getSkill(id: string): Promise<Skill | undefined> {
    return this.skills.get(id);
  }

  async getSkillByName(name: string): Promise<Skill | undefined> {
    return Array.from(this.skills.values()).find(skill => skill.name.toLowerCase() === name.toLowerCase());
  }

  async getAllSkills(): Promise<Skill[]> {
    return Array.from(this.skills.values());
  }

  async createSkill(insertSkill: InsertSkill): Promise<Skill> {
    const id = randomUUID();
    const skill: Skill = { 
      ...insertSkill, 
      id, 
      createdAt: new Date(),
      synonyms: insertSkill.synonyms || null,
      ontologyTag: insertSkill.ontologyTag || null
    };
    this.skills.set(id, skill);
    return skill;
  }

  // Evidence
  async getArtifactEvidence(artifactId: string): Promise<(Evidence & { skill: Skill })[]> {
    const artifactEvidence = Array.from(this.evidence.values()).filter(e => e.artifactId === artifactId);
    const results: (Evidence & { skill: Skill })[] = [];

    for (const ev of artifactEvidence) {
      const skill = this.skills.get(ev.skillId);
      if (skill) {
        results.push({ ...ev, skill });
      }
    }

    return results;
  }

  async createEvidence(insertEvidence: InsertEvidence): Promise<Evidence> {
    const id = randomUUID();
    const evidence: Evidence = { 
      ...insertEvidence, 
      id, 
      createdAt: new Date(),
      visibility: insertEvidence.visibility || 'PRIVATE',
      signals: insertEvidence.signals || null,
      snippetId: insertEvidence.snippetId || null
    };
    this.evidence.set(id, evidence);
    return evidence;
  }

  async updateEvidenceVisibility(id: string, visibility: 'PRIVATE' | 'SKILL_ONLY' | 'PUBLIC'): Promise<void> {
    const evidence = this.evidence.get(id);
    if (evidence) {
      evidence.visibility = visibility;
      this.evidence.set(id, evidence);
    }
  }

  // Summaries
  async getArtifactSummary(artifactId: string): Promise<Summary | undefined> {
    return Array.from(this.summaries.values()).find(s => s.artifactId === artifactId);
  }

  async createSummary(insertSummary: InsertSummary): Promise<Summary> {
    const id = randomUUID();
    const summary: Summary = { 
      ...insertSummary, 
      id, 
      createdAt: new Date(),
      skills: insertSummary.skills || null,
      bullets: insertSummary.bullets || null,
      explanations: insertSummary.explanations || null,
      cacheKey: insertSummary.cacheKey || null
    };
    this.summaries.set(id, summary);
    return summary;
  }

  // Live Checks
  async getArtifactLiveCheck(artifactId: string): Promise<LiveCheck | undefined> {
    return Array.from(this.liveChecks.values()).find(lc => lc.artifactId === artifactId);
  }

  async createLiveCheck(insertLiveCheck: InsertLiveCheck): Promise<LiveCheck> {
    const id = randomUUID();
    const liveCheck: LiveCheck = { 
      ...insertLiveCheck, 
      id, 
      checkedAt: new Date(),
      statusCode: insertLiveCheck.statusCode || null,
      sslOk: insertLiveCheck.sslOk || null,
      ttfbMs: insertLiveCheck.ttfbMs || null,
      totalBytes: insertLiveCheck.totalBytes || null,
      isFullstack: insertLiveCheck.isFullstack || null,
      routes: insertLiveCheck.routes || null,
      apiEndpoints: insertLiveCheck.apiEndpoints || null
    };
    this.liveChecks.set(id, liveCheck);
    return liveCheck;
  }

  // Provenance
  async getArtifactProvenance(artifactId: string): Promise<Provenance | undefined> {
    return Array.from(this.provenance.values()).find(p => p.artifactId === artifactId);
  }

  async createProvenance(insertProvenance: InsertProvenance): Promise<Provenance> {
    const id = randomUUID();
    const provenance: Provenance = { 
      ...insertProvenance, 
      id, 
      createdAt: new Date(),
      fingerprints: insertProvenance.fingerprints || null,
      commitProfile: insertProvenance.commitProfile || null,
      styleEntropy: insertProvenance.styleEntropy || null,
      confidence: insertProvenance.confidence || null,
      notes: insertProvenance.notes || null
    };
    this.provenance.set(id, provenance);
    return provenance;
  }

  // PRD Reviews
  async getArtifactPrdReview(artifactId: string): Promise<PrdReview | undefined> {
    return Array.from(this.prdReviews.values()).find(pr => pr.artifactId === artifactId);
  }

  async createPrdReview(insertPrdReview: InsertPrdReview): Promise<PrdReview> {
    const id = randomUUID();
    const prdReview: PrdReview = { 
      ...insertPrdReview, 
      id, 
      createdAt: new Date(),
      problem: insertPrdReview.problem || null,
      userJourney: insertPrdReview.userJourney || null,
      scope: insertPrdReview.scope || null,
      metrics: insertPrdReview.metrics || null,
      risks: insertPrdReview.risks || null,
      nextSteps: insertPrdReview.nextSteps || null,
      strengths: insertPrdReview.strengths || null
    };
    this.prdReviews.set(id, prdReview);
    return prdReview;
  }

  // Agent Runs
  async getAgentRun(id: string): Promise<AgentRun | undefined> {
    return this.agentRuns.get(id);
  }

  async createAgentRun(insertAgentRun: InsertAgentRun): Promise<AgentRun> {
    const id = randomUUID();
    const agentRun: AgentRun = { 
      ...insertAgentRun, 
      id, 
      createdAt: new Date(),
      completedAt: null
    };
    this.agentRuns.set(id, agentRun);
    return agentRun;
  }
}

export const storage = new MemStorage();
