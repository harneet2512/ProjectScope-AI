import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  insertArtifactSchema, 
  insertSummarySchema,
  insertLiveCheckSchema,
  insertProvenanceSchema,
  insertPrdReviewSchema
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Auth routes
  app.post("/api/auth/magic/start", async (req, res) => {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    // In a real implementation, this would send an email with a magic link
    // For now, we'll just return a mock response
    res.json({ message: "Magic link sent to email", success: true });
  });

  app.post("/api/auth/magic/verify", async (req, res) => {
    const { email, code } = req.body;
    
    if (!email || !code) {
      return res.status(400).json({ error: "Email and code are required" });
    }

    // Mock verification - in production this would verify the actual code
    let user = await storage.getUserByEmail(email);
    
    if (!user) {
      user = await storage.createUser({ email, githubLogin: null });
    }

    await storage.updateUserLastLogin(user.id);
    
    // In production, set httpOnly cookie with JWT
    res.json({ user, token: "mock-jwt-token" });
  });

  // User routes
  app.get("/api/user/me", async (req, res) => {
    // Mock current user - in production this would verify JWT
    const users = await storage.getAllSkills(); // Using this to check if storage works
    const mockUser = {
      id: "user-1",
      email: "demo@example.com",
      githubLogin: "demo-user",
      createdAt: new Date(),
      lastLoginAt: new Date()
    };
    res.json(mockUser);
  });

  // Ingestion routes
  app.post("/api/ingest/github", async (req, res) => {
    try {
      const { repoUrl, userId = "user-1" } = req.body;
      
      if (!repoUrl) {
        return res.status(400).json({ error: "Repository URL is required" });
      }

      // Extract repo info from URL
      const repoMatch = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
      if (!repoMatch) {
        return res.status(400).json({ error: "Invalid GitHub URL" });
      }

      const [, owner, repo] = repoMatch;
      
      const artifact = await storage.createArtifact({
        userId,
        source: "github",
        url: repoUrl,
        title: `${owner}/${repo}`,
        domain: "github.com",
        visibility: "PRIVATE",
        shaOrDigest: `sha-${Date.now()}`,
      });

      // Simulate analysis with mock data
      setTimeout(async () => {
        // Create mock summary
        await storage.createSummary({
          artifactId: artifact.id,
          model: "gpt-4",
          oneLiner: `${repo} - A well-structured project demonstrating modern development practices`,
          skills: ["React", "TypeScript", "Node.js"],
          bullets: [
            "Clean component architecture with proper separation of concerns",
            "Comprehensive test coverage with Jest and React Testing Library",
            "Modern build pipeline with Vite and ESLint configuration"
          ],
          explanations: {
            "React": "Extensive use of functional components and hooks",
            "TypeScript": "Strong typing throughout the codebase",
            "Node.js": "Backend API implementation with Express"
          },
          cacheKey: `summary-${artifact.id}`,
        });

        // Create mock provenance
        await storage.createProvenance({
          artifactId: artifact.id,
          classification: "HAND_BUILT",
          fingerprints: { templateDetected: false, generatedFiles: [] },
          commitProfile: { totalCommits: 45, authorCount: 1, avgCommitSize: 150 },
          styleEntropy: 0.8,
          confidence: 0.9,
          notes: "Progressive commit history with consistent coding patterns suggests hand-built development"
        });
      }, 1000);

      res.json({ artifactId: artifact.id, message: "Repository ingestion started" });
    } catch (error) {
      res.status(500).json({ error: "Failed to ingest repository" });
    }
  });

  app.post("/api/ingest/url", async (req, res) => {
    try {
      const { appUrl, userId = "user-1" } = req.body;
      
      if (!appUrl) {
        return res.status(400).json({ error: "App URL is required" });
      }

      const domain = new URL(appUrl).hostname;
      
      const artifact = await storage.createArtifact({
        userId,
        source: "url",
        url: appUrl,
        title: `Live App - ${domain}`,
        domain,
        visibility: "PRIVATE",
        shaOrDigest: `url-${Date.now()}`,
      });

      // Simulate live check with mock data
      setTimeout(async () => {
        await storage.createLiveCheck({
          artifactId: artifact.id,
          appUrl,
          statusCode: 200,
          sslOk: true,
          ttfbMs: 1200,
          totalBytes: 512000,
          isFullstack: true,
          routes: [
            { path: "/", status: "OK", lastChecked: new Date().toISOString() },
            { path: "/about", status: "OK", lastChecked: new Date().toISOString() },
            { path: "/projects", status: "OK", lastChecked: new Date().toISOString() }
          ],
          apiEndpoints: ["/api/health", "/api/projects"]
        });
      }, 2000);

      res.json({ artifactId: artifact.id, message: "URL analysis started" });
    } catch (error) {
      res.status(500).json({ error: "Failed to analyze URL" });
    }
  });

  app.post("/api/upload", async (req, res) => {
    try {
      const { fileName, fileType, userId = "user-1" } = req.body;
      
      if (!fileName) {
        return res.status(400).json({ error: "File name is required" });
      }

      const artifact = await storage.createArtifact({
        userId,
        source: "upload",
        url: null,
        title: fileName,
        domain: null,
        visibility: "PRIVATE",
        shaOrDigest: `upload-${Date.now()}`,
      });

      res.json({ artifactId: artifact.id, message: "File uploaded successfully" });
    } catch (error) {
      res.status(500).json({ error: "Failed to upload file" });
    }
  });

  // Analysis routes
  app.post("/api/analyze/:artifactId", async (req, res) => {
    const { artifactId } = req.params;
    
    const artifact = await storage.getArtifact(artifactId);
    if (!artifact) {
      return res.status(404).json({ error: "Artifact not found" });
    }

    // Queue analysis job (simulated)
    res.json({ message: "Analysis queued", jobId: `job-${Date.now()}` });
  });

  app.post("/api/ai/summarize/:artifactId", async (req, res) => {
    const { artifactId } = req.params;
    
    const artifact = await storage.getArtifact(artifactId);
    if (!artifact) {
      return res.status(404).json({ error: "Artifact not found" });
    }

    // Simulate AI summary generation
    const summary = await storage.createSummary({
      artifactId,
      model: "gpt-4",
      oneLiner: "A comprehensive project showcasing modern development practices and clean architecture",
      skills: ["React", "TypeScript", "Python", "Docker"],
      bullets: [
        "Clean, maintainable codebase with proper documentation",
        "Comprehensive test coverage and CI/CD pipeline",
        "Modern deployment practices with containerization"
      ],
      explanations: {
        "React": "Demonstrates proficiency in modern React patterns and state management",
        "TypeScript": "Strong typing and interface design throughout the project",
        "Python": "Backend API development with proper error handling",
        "Docker": "Containerized deployment with multi-stage builds"
      },
      cacheKey: `ai-summary-${artifactId}`
    });

    res.json(summary);
  });

  // Portfolio routes
  app.get("/api/portfolio", async (req, res) => {
    const userId = "user-1"; // In production, extract from JWT
    const artifacts = await storage.getUserArtifacts(userId);
    res.json(artifacts);
  });

  app.get("/api/artifact/:id", async (req, res) => {
    const { id } = req.params;
    const artifact = await storage.getArtifactWithDetails(id);
    
    if (!artifact) {
      return res.status(404).json({ error: "Artifact not found" });
    }

    res.json(artifact);
  });

  app.patch("/api/artifact/:id/visibility", async (req, res) => {
    const { id } = req.params;
    const { visibility } = req.body;

    if (!['PRIVATE', 'SKILL_ONLY', 'PUBLIC'].includes(visibility)) {
      return res.status(400).json({ error: "Invalid visibility value" });
    }

    await storage.updateArtifactVisibility(id, visibility);
    res.json({ message: "Visibility updated" });
  });

  app.delete("/api/artifact/:id", async (req, res) => {
    const { id } = req.params;
    await storage.deleteArtifact(id);
    res.json({ message: "Artifact deleted successfully" });
  });

  // Skills routes
  app.get("/api/skills", async (req, res) => {
    const skills = await storage.getAllSkills();
    res.json(skills);
  });

  const httpServer = createServer(app);
  return httpServer;
}
