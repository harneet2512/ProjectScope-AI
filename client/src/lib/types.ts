export interface SkillNode {
  id: string;
  name: string;
  type: 'skill' | 'artifact';
  category: string;
  confidence?: 'HIGH' | 'MEDIUM' | 'EMERGING';
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface SkillLink {
  source: string | SkillNode;
  target: string | SkillNode;
  confidence: 'HIGH' | 'MEDIUM' | 'EMERGING';
}

export interface RouteInfo {
  path: string;
  status: 'OK' | 'Error' | 'Stub';
  lastChecked: string;
}

export interface ApiEndpoint {
  path: string;
  method: string;
  status: 'Active' | 'Deprecated' | 'Error';
}

export interface ProvenanceFingerprint {
  templateDetected: boolean;
  generatedFiles: string[];
  boilerplateRatio: number;
  styleConsistency: number;
}

export interface CommitProfile {
  totalCommits: number;
  authorCount: number;
  avgCommitSize: number;
  commitFrequency: 'Regular' | 'Sporadic' | 'Bulk';
  messageQuality: number;
}

export interface AnalysisJob {
  id: string;
  artifactId: string;
  type: 'github_ingest' | 'live_check' | 'ai_summary' | 'provenance' | 'prd_review';
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  startedAt: Date;
  completedAt?: Date;
  error?: string;
}

export interface ShareSettings {
  artifactId: string;
  mode: 'skill_only' | 'full_proof';
  selectedSnippets?: string[];
  expiresAt?: Date;
  allowedDomains?: string[];
}

export interface UserPreferences {
  defaultVisibility: 'PRIVATE' | 'SKILL_ONLY' | 'PUBLIC';
  emailNotifications: boolean;
  autoAnalysis: boolean;
  theme: 'light' | 'dark' | 'system';
}

export interface PortfolioStats {
  totalProjects: number;
  liveDeployments: number;
  skillsIdentified: number;
  proofCardsGenerated: number;
  lastActivity: Date;
}

export interface SkillConfidence {
  skillId: string;
  skillName: string;
  confidence: 'HIGH' | 'MEDIUM' | 'EMERGING';
  evidenceCount: number;
  projectsCount: number;
  lastSeen: Date;
}

export interface ProjectMetrics {
  linesOfCode: number;
  languages: { [language: string]: number };
  complexity: 'Low' | 'Medium' | 'High';
  testCoverage?: number;
  dependencies: number;
  lastCommit: Date;
}

export interface SecurityCheck {
  hasSecrets: boolean;
  vulnerabilities: number;
  securityScore: number;
  recommendations: string[];
}

export interface QualityMetrics {
  codeQuality: number;
  documentation: number;
  testing: number;
  cicd: boolean;
  overallScore: number;
}

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface NotificationMessage {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
  actionText?: string;
}

export interface FormErrors {
  [key: string]: string[] | undefined;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  pagination?: PaginationInfo;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: any;
}
