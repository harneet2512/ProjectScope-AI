interface AIAnalysisInput {
  codeFiles: { path: string; content: string }[];
  webData?: {
    html: string;
    performance: any;
    routes: string[];
    apiEndpoints: string[];
    framework?: string;
    buildTool?: string;
  };
  repoInfo?: {
    name: string;
    description: string;
    language: string;
    stars: number;
    commits: number;
    authors: number;
  };
}

export interface AIAnalysisResult {
  oneLiner: string;
  skills: string[];
  bullets: string[];
  explanations: Record<string, string>;
}

export class AIAnalyzer {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async generateAnalysis(input: AIAnalysisInput): Promise<AIAnalysisResult> {
    try {
      // Build context from real data
      const context = this.buildAnalysisContext(input);
      
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [
            {
              role: 'system',
              content: `You are a technical recruiter analyzing a software project. Generate a concise analysis based ONLY on the provided evidence. Be accurate and professional.

Return JSON in this exact format:
{
  "oneLiner": "Brief project description (max 220 chars)",
  "skills": ["skill1", "skill2", "skill3"],
  "bullets": ["evidence point 1", "evidence point 2", "evidence point 3"],
  "explanations": {
    "skill1": "Why this skill is evident (max 160 chars)",
    "skill2": "Evidence for this skill (max 160 chars)"
  }
}`
            },
            {
              role: 'user',
              content: `Analyze this project:\n\n${context}`
            }
          ],
          temperature: 0.3,
          max_tokens: 1000,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content;

      if (!content) {
        throw new Error('No response from OpenAI');
      }

      // Parse the JSON response
      const analysis = JSON.parse(content);
      
      return {
        oneLiner: analysis.oneLiner || 'Project analysis completed',
        skills: analysis.skills || [],
        bullets: analysis.bullets || [],
        explanations: analysis.explanations || {},
      };
    } catch (error) {
      console.error('AI analysis failed:', error);
      
      // Fallback to rule-based analysis
      return this.fallbackAnalysis(input);
    }
  }

  private buildAnalysisContext(input: AIAnalysisInput): string {
    let context = '';

    if (input.repoInfo) {
      context += `GitHub Repository: ${input.repoInfo.name}\n`;
      context += `Description: ${input.repoInfo.description}\n`;
      context += `Primary Language: ${input.repoInfo.language}\n`;
      context += `Stars: ${input.repoInfo.stars}\n`;
      context += `Commits: ${input.repoInfo.commits} by ${input.repoInfo.authors} authors\n\n`;
    }

    if (input.webData) {
      context += `Live Application Analysis:\n`;
      context += `Framework: ${input.webData.framework || 'Unknown'}\n`;
      context += `Build Tool: ${input.webData.buildTool || 'Unknown'}\n`;
      context += `Routes Found: ${input.webData.routes.join(', ')}\n`;
      context += `API Endpoints: ${input.webData.apiEndpoints.join(', ')}\n\n`;
    }

    context += `Code Files Analyzed:\n`;
    for (const file of input.codeFiles.slice(0, 5)) {
      context += `${file.path} (${file.content.length} chars)\n`;
      // Include first few lines of code for context
      const lines = file.content.split('\n').slice(0, 10);
      context += lines.join('\n').slice(0, 500) + '\n\n';
    }

    return context;
  }

  private fallbackAnalysis(input: AIAnalysisInput): AIAnalysisResult {
    const skills = new Set<string>();
    const bullets: string[] = [];
    
    // Detect skills from file extensions and content
    const allContent = input.codeFiles.map(f => f.content).join('\n');
    
    if (input.codeFiles.some(f => f.path.endsWith('.tsx') || f.path.endsWith('.jsx'))) {
      skills.add('React');
    }
    if (input.codeFiles.some(f => f.path.endsWith('.ts'))) {
      skills.add('TypeScript');
    }
    if (allContent.includes('express') || allContent.includes('app.get')) {
      skills.add('Express.js');
    }
    
    if (input.webData?.framework) {
      skills.add(input.webData.framework);
    }
    
    bullets.push(`Analyzed ${input.codeFiles.length} source files`);
    
    if (input.repoInfo) {
      bullets.push(`${input.repoInfo.commits} commits by ${input.repoInfo.authors} developers`);
      if (input.repoInfo.stars > 0) {
        bullets.push(`${input.repoInfo.stars} GitHub stars`);
      }
    }
    
    const explanations: Record<string, string> = {};
    Array.from(skills).forEach(skill => {
      explanations[skill] = `${skill} detected in codebase`;
    });
    
    return {
      oneLiner: input.repoInfo?.description || 'Software project analysis',
      skills: Array.from(skills),
      bullets,
      explanations,
    };
  }
}