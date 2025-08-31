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
        recursive: true,
      });

      // Filter for source code files
      const sourceFileExtensions = ['.js', '.jsx', '.ts', '.tsx', '.py', '.java', '.cpp', '.c', '.go', '.rs', '.php', '.rb', '.swift', '.kt'];
      const sourceFiles = tree.tree.filter(item => 
        item.type === 'blob' && 
        item.path &&
        sourceFileExtensions.some(ext => item.path!.endsWith(ext)) &&
        (item.size || 0) < 100000 // Skip very large files
      );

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
      };
    } catch (error) {
      throw new Error(`Failed to fetch GitHub repository: ${error}`);
    }
  }
}