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
  notebooks?: {
    notebooksFound: number;
    notebookCodeLocTotal: number;
    topNotebooks: { path: string; codeLoc: number }[];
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
              content: `You are a critical technical reviewer analyzing a software project. Be HONEST about what the application actually does vs what it claims to do. 

CRITICAL ANALYSIS RULES:
- If there are no working routes beyond the homepage, say "Static landing page"
- If there are no interactive features, don't claim it's a "web application"
- If there are no API endpoints, don't claim it has backend functionality
- If it's just HTML/CSS with minimal JS, don't overstate the technical complexity
- Focus on ACTUAL working features users can interact with

NOTEBOOK ANALYSIS GUIDANCE:
- If notebook metrics are present, add one bullet citing code LOC from code cells and optionally mention the top notebook path(s)
- Never mention markdown cells or outputs
- Never use error tracebacks in analysis
- Focus on the actual code implemented in notebooks

FUNCTIONALITY CHECKLIST:
- Can users sign up/login? 
- Can users navigate to different pages?
- Are there forms that actually submit somewhere?
- Are there interactive features beyond basic links?
- Is there a real backend serving data?

Return JSON in this exact format:
{
  "oneLiner": "Brutally honest description of what this actually is (max 220 chars)",
  "skills": ["only_real_skills_used", "no_theoretical_skills"],
  "bullets": ["actual working feature 1 OR limitation 1", "real technical implementation 2", "honest assessment 3"],
  "explanations": {
    "skill1": "Evidence this skill is actually implemented, not just mentioned (max 160 chars)",
    "skill2": "Concrete proof this technology is actively used in functionality (max 160 chars)"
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
      context += `Commits: ${input.repoInfo.commits} by ${input.repoInfo.authors} authors\n`;
      
      if (input.notebooks && input.notebooks.notebooksFound > 0) {
        context += `\nNotebook Analysis:\n`;
        context += `Jupyter Notebooks Found: ${input.notebooks.notebooksFound}\n`;
        context += `Total Code LOC (code cells only): ${input.notebooks.notebookCodeLocTotal}\n`;
        if (input.notebooks.topNotebooks.length > 0) {
          context += `Top Notebooks by Code LOC:\n`;
          for (const nb of input.notebooks.topNotebooks) {
            context += `  - ${nb.path}: ${nb.codeLoc} LOC\n`;
          }
        }
        context += `Note: Only code cells counted, markdown and outputs ignored.\n`;
      }
      context += '\n';
    }

    if (input.webData) {
      context += `Live Application Analysis:\n`;
      context += `Framework: ${input.webData.framework || 'Unknown'}\n`;
      context += `Build Tool: ${input.webData.buildTool || 'Unknown'}\n`;
      context += `Routes Found: ${input.webData.routes.length > 0 ? input.webData.routes.join(', ') : 'Only homepage found'}\n`;
      context += `API Endpoints: ${input.webData.apiEndpoints.length > 0 ? input.webData.apiEndpoints.join(', ') : 'No API endpoints detected'}\n`;
      
      // Analyze HTML content for functionality
      if (input.webData.html) {
        const htmlAnalysis = this.analyzeHtmlFunctionality(input.webData.html);
        context += `\nWebsite Functionality Analysis:\n${htmlAnalysis}\n`;
        
        // Check if this is a SPA (Single Page Application)
        const isSPA = input.webData.html.includes('<div id="root">') || 
                     input.webData.html.includes('<div id="app">') ||
                     (input.webData.html.includes('<body>') && 
                      input.webData.html.split('\n').filter(line => line.trim() && !line.includes('<script') && !line.includes('<link') && !line.includes('<meta')).length < 5);
        
        if (isSPA) {
          context += `\nCRITICAL LIMITATION: This is a Single Page Application (SPA) - only seeing empty HTML shell with JavaScript bundle. Cannot analyze actual rendered content or functionality. May appear as just a landing page even if it has features.\n`;
        }
        
        // Provide crucial context about detected limitations
        if (input.webData.routes.length <= 1 && input.webData.apiEndpoints.length === 0) {
          context += `\nFUNCTIONALITY ASSESSMENT: Only homepage route detected, no API endpoints found. This suggests either:\n1. Static landing/marketing page with no interactive features\n2. SPA where functionality isn't detectable through static analysis\n3. Early development stage with minimal features implemented\n`;
        }
      }
    }

    context += `\nCode Files Analyzed:\n`;
    for (const file of input.codeFiles.slice(0, 5)) {
      context += `${file.path} (${file.content.length} chars)\n`;
      // Include more substantial code snippets for better analysis
      const lines = file.content.split('\n').slice(0, 15);
      context += lines.join('\n').slice(0, 800) + '\n\n';
    }

    return context;
  }

  private analyzeHtmlFunctionality(html: string): string {
    const analysis: string[] = [];
    
    // Check for interactive elements
    const forms = (html.match(/<form[^>]*>/gi) || []).length;
    const buttons = (html.match(/<button[^>]*>/gi) || []).length;
    const inputs = (html.match(/<input[^>]*>/gi) || []).length;
    const links = (html.match(/<a[^>]*href/gi) || []).length;
    
    if (forms > 0) analysis.push(`${forms} form(s) for user interaction`);
    if (buttons > 0) analysis.push(`${buttons} interactive button(s)`);
    if (inputs > 0) analysis.push(`${inputs} input field(s)`);
    if (links > 0) analysis.push(`${links} navigation link(s)`);
    
    // Look for specific functionality indicators
    if (html.includes('login') || html.includes('signin')) analysis.push('Authentication functionality detected');
    if (html.includes('dashboard') || html.includes('profile')) analysis.push('User dashboard features detected');
    if (html.includes('search') || html.includes('filter')) analysis.push('Search/filter functionality detected');
    if (html.includes('cart') || html.includes('payment')) analysis.push('E-commerce functionality detected');
    if (html.includes('upload') || html.includes('file')) analysis.push('File upload functionality detected');
    
    // Check page structure
    const headings = (html.match(/<h[1-6][^>]*>/gi) || []).length;
    if (headings > 0) analysis.push(`${headings} content section(s)`);
    
    return analysis.length > 0 ? analysis.join(', ') : 'Basic static content, minimal interactivity';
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