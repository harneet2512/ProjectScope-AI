import { Octokit } from '@octokit/rest';

export interface GitHubFile {
  path: string;
  content: string;
  size: number;
}

export interface GitCommitInfo {
  sha: string;
  author: string;
  message: string;
  date: string;
  changedFiles: number;
}

export interface NotebookMetrics {
  path: string;
  codeCells: number;
  mdCells: number;
  codeLoc: number;
}

export interface NotebookAnalysis {
  notebooksFound: number;
  notebookCodeLocTotal: number;
  notebookCodeCellsTotal: number;
  notebookMdCellsTotal: number;
  notebookSummary: NotebookMetrics[];
}

export interface GitHubRepoData {
  files: GitHubFile[];
  commits: GitCommitInfo[];
  repoInfo: {
    name: string;
    owner: string;
    description: string;
    language: string;
    createdAt: string;
    updatedAt: string;
    stars: number;
    forks: number;
  };
  dependencies: Record<string, any>;
  notebooks: NotebookAnalysis;
}

export class GitHubFetcher {
  private octokit: Octokit;

  constructor(token: string) {
    this.octokit = new Octokit({
      auth: token,
    });
  }

  async fetchRepository(owner: string, repo: string): Promise<GitHubRepoData> {
    try {
      // Get repository info
      const { data: repoInfo } = await this.octokit.repos.get({ owner, repo });
      
      // Get repository tree to find all files
      const { data: tree } = await this.octokit.git.getTree({
        owner,
        repo,
        tree_sha: repoInfo.default_branch,
        recursive: "1",
      });

      // Filter for source code files
      const sourceFileExtensions = ['.js', '.jsx', '.ts', '.tsx', '.py', '.java', '.cpp', '.c', '.go', '.rs', '.php', '.rb', '.swift', '.kt'];
      const sourceFiles = tree.tree.filter(item => 
        item.type === 'blob' && 
        item.path &&
        sourceFileExtensions.some(ext => item.path!.endsWith(ext)) &&
        (item.size || 0) < 100000 // Skip very large files
      );

      // Filter for notebook files  
      const notebookFiles = tree.tree.filter(item => 
        item.type === 'blob' && 
        item.path &&
        item.path.endsWith('.ipynb') &&
        (item.size || 0) < 500000 // Skip very large notebooks
      ).slice(0, 50); // Cap at 50 notebooks per repo

      // Fetch content for each source file (limit to 20 files to avoid rate limits)
      const filesToFetch = sourceFiles.slice(0, 20);
      const files: GitHubFile[] = [];

      for (const file of filesToFetch) {
        try {
          if (file.sha) {
            const { data: blob } = await this.octokit.git.getBlob({
              owner,
              repo,
              file_sha: file.sha,
            });
            
            // Decode base64 content
            const content = Buffer.from(blob.content, 'base64').toString('utf-8');
            
            files.push({
              path: file.path!,
              content,
              size: file.size || 0,
            });
          }
        } catch (error) {
          console.warn(`Failed to fetch file ${file.path}:`, error);
        }
      }

      // Parse notebook files with time budget of 20 seconds
      const notebooks = await this.parseNotebooks(owner, repo, notebookFiles);

      // Get commit history
      const { data: commits } = await this.octokit.repos.listCommits({
        owner,
        repo,
        per_page: 100,
      });

      const commitInfo: GitCommitInfo[] = commits.map(commit => ({
        sha: commit.sha,
        author: commit.commit.author?.name || 'Unknown',
        message: commit.commit.message,
        date: commit.commit.author?.date || '',
        changedFiles: 0, // We'd need to fetch each commit individually for this
      }));

      // Try to get package.json for dependencies
      let dependencies = {};
      try {
        const { data: packageJson } = await this.octokit.repos.getContent({
          owner,
          repo,
          path: 'package.json',
        });
        
        if ('content' in packageJson) {
          const content = Buffer.from(packageJson.content, 'base64').toString('utf-8');
          const parsed = JSON.parse(content);
          dependencies = { ...parsed.dependencies, ...parsed.devDependencies };
        }
      } catch (error) {
        console.warn('No package.json found or failed to parse');
      }

      return {
        files,
        commits: commitInfo,
        repoInfo: {
          name: repoInfo.name,
          owner: repoInfo.owner.login,
          description: repoInfo.description || '',
          language: repoInfo.language || '',
          createdAt: repoInfo.created_at,
          updatedAt: repoInfo.updated_at,
          stars: repoInfo.stargazers_count,
          forks: repoInfo.forks_count,
        },
        dependencies,
        notebooks,
      };
    } catch (error) {
      throw new Error(`Failed to fetch GitHub repository: ${error}`);
    }
  }

  private async parseNotebooks(owner: string, repo: string, notebookFiles: any[]): Promise<NotebookAnalysis> {
    const startTime = Date.now();
    const timeoutMs = 20000; // 20 second budget
    
    const notebookSummary: NotebookMetrics[] = [];
    let totalCodeLoc = 0;
    let totalCodeCells = 0;
    let totalMdCells = 0;

    for (const notebookFile of notebookFiles) {
      // Check time budget
      if (Date.now() - startTime > timeoutMs) {
        console.warn(`Notebook parsing timeout reached after ${notebookFiles.indexOf(notebookFile)} files`);
        break;
      }

      try {
        if (!notebookFile.sha || !notebookFile.path) continue;

        // Fetch notebook content
        const { data: blob } = await this.octokit.git.getBlob({
          owner,
          repo,
          file_sha: notebookFile.sha,
        });

        // Decode and parse notebook JSON
        const content = Buffer.from(blob.content, 'base64').toString('utf-8');
        const notebook = JSON.parse(content);

        // Parse notebook cells
        const metrics = this.parseNotebookCells(notebook);
        
        notebookSummary.push({
          path: notebookFile.path,
          codeCells: metrics.codeCells,
          mdCells: metrics.mdCells,
          codeLoc: metrics.codeLoc,
        });

        totalCodeLoc += metrics.codeLoc;
        totalCodeCells += metrics.codeCells;
        totalMdCells += metrics.mdCells;

      } catch (error) {
        console.warn(`Failed to parse notebook ${notebookFile.path}:`, error);
        // Continue with other notebooks on error
      }
    }

    return {
      notebooksFound: notebookSummary.length,
      notebookCodeLocTotal: totalCodeLoc,
      notebookCodeCellsTotal: totalCodeCells,
      notebookMdCellsTotal: totalMdCells,
      notebookSummary,
    };
  }

  private parseNotebookCells(notebook: any): { codeCells: number; mdCells: number; codeLoc: number } {
    let codeCells = 0;
    let mdCells = 0;
    let codeLoc = 0;

    if (!notebook.cells || !Array.isArray(notebook.cells)) {
      return { codeCells, mdCells, codeLoc };
    }

    for (const cell of notebook.cells) {
      if (!cell.cell_type) continue;

      if (cell.cell_type === 'code') {
        codeCells++;
        
        // Count lines of code (ignore outputs, execution_count, tracebacks)
        if (cell.source && Array.isArray(cell.source)) {
          for (const line of cell.source) {
            if (typeof line === 'string' && line.trim().length > 0) {
              codeLoc++;
            }
          }
        }
      } else if (cell.cell_type === 'markdown') {
        mdCells++;
      }
    }

    return { codeCells, mdCells, codeLoc };
  }
}